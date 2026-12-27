import { build } from 'esbuild'
import { createRequire } from 'node:module'

const bundle = await build({
  stdin: { contents: `
    import { applyMissions, missionDay } from './src/lib/dailyMissions'
    import { strict as assert } from 'node:assert'
    import { progressService as service } from './src/services/progressService'
    import { syncService } from './src/services/syncService'
    import { storageService, safelyInitializeProgressFields } from './src/services/storageService'
    import { userProgress } from './src/data/userProgress'
    import { getPathSections } from './src/data/learningPath'
    const legacy = { ...userProgress, chosenPath: 'Frontend Development', activeQuest: 'html-02', xp: 500, level: 3, completedQuests: ['html-01'], unlockedAchievements: ['legacy-earned'] }
    let stored = safelyInitializeProgressFields(legacy)
    const originalHydrate = syncService.hydrate
    const originalSave = storageService.saveProgress
    const originalPush = syncService.queuePush
    syncService.hydrate = async () => structuredClone(stored)
    storageService.saveProgress = (_id, progress) => { stored = structuredClone(progress) }
    syncService.queuePush = () => {}
    async function test() {
      const initial = await service.hydrateFromCloud('fixture')
      assert.equal(initial.activeQuest, 'html-02')
      assert.equal(initial.xp, 500)
      assert.deepEqual(initial.unlockedAchievements, ['legacy-earned'])
      for (const path of ['c','cpp','aptitude'] as const) {
        const quests = getPathSections(path).flatMap(s => s.quests)
        assert.ok(quests.length > 0)
        const switched = service.switchPath(path)
        assert.equal(switched.activeQuest, quests[0].id)
        assert.equal(service.getQuestState(quests[1], switched), 'locked')
        const xp = switched.xp
        assert.equal(service.completeQuest(quests[0].id).xp, xp)
        await service.submitQuest(quests[1].id, { answers: {} })
        assert.equal(service.getSubmission(quests[1].id), null)
        await service.submitQuest(quests[0].id, { answers: Object.fromEntries(quests[0].objectives.map(o => [o.id, '__incorrect__'])) })
        assert.equal(service.completeSubmittedQuest(quests[0].id).xp, xp)
        for (const q of quests) {
          const before = service.getProgress().xp
          const answers = Object.fromEntries(q.objectives.map(o => [o.id, o.answer!.expected]))
          await service.submitQuest(q.id, { answers })
          const completed = service.completeSubmittedQuest(q.id)
          assert.ok(completed.xp >= before + q.xpReward)
          assert.ok(completed.completedQuests.includes(q.id) || completed.completedBossQuests.includes(q.id))
          if (q.id === 'apt-05') {
            assert.ok(completed.unlockedAchievements.includes('ach-apt-001'))
            assert.ok(!completed.unlockedAchievements.includes('ach-apt-002'))
          }
          const replay = service.completeSubmittedQuest(q.id)
          assert.equal(replay.xp, completed.xp)
          await service.submitQuest(q.id, { answers })
          assert.equal(service.completeSubmittedQuest(q.id).xp, completed.xp)
          await service.hydrateFromCloud('fixture')
          assert.equal(service.getProgress().xp, completed.xp)
          const frontend = service.switchPath('frontend')
          assert.equal(frontend.activeQuest, 'html-02')
          service.switchPath(path)
        }
        assert.equal(service.getProgress().activeQuest, '')
      }
      assert.ok(service.getProgress().unlockedAchievements.includes('legacy-earned'))
      const fresh = service.switchPath('frontend')
      assert.equal(fresh.activeQuest, 'html-02')
      const frontendQuests = getPathSections('frontend').flatMap(s => s.quests)
      const final = frontendQuests.at(-1)!
      service.saveProgress({
        ...fresh,
        completedQuests: frontendQuests.slice(0,-1).filter(q => !q.isBossQuest).map(q => q.id),
        completedBossQuests: frontendQuests.slice(0,-1).filter(q => q.isBossQuest).map(q => q.id)
      })
      assert.equal(service.getProgress().activeQuest, final.id)
      assert.equal(service.completeQuest(final.id).activeQuest, final.id) // no unvalidated completion
      service.saveProgress({...service.getProgress(), submissions:{...service.getProgress().submissions,[final.id]:{
        submissionMethod:'code',status:'submitted',validationResult:{questId:final.id,status:'passed',overallVerdict:'pass',
          objectiveResults:final.objectives.map(o=>({objectiveId:o.id,verdict:'pass'}))}
      }}})
      assert.equal(service.completeSubmittedQuest(final.id).activeQuest, '')
      assert.equal(service.getActiveQuestForPath('c', service.getProgress()), getPathSections('c')[0].quests[0].id)
      // A returning learner finished the earlier five-quest aptitude foundation.
      // Old completion records stay credited even when the question catalog expands.
      const aptitude = getPathSections('aptitude').flatMap(s => s.quests)
      const oldIds = ['apt-01','apt-02','apt-03','apt-04','apt-05']
      assert.ok(oldIds.every(id => aptitude.some(q => q.id === id)))
      assert.ok(aptitude.length > oldIds.length)
      assert.equal(aptitude[1].id, 'apt-09')
      stored = safelyInitializeProgressFields({
        ...userProgress, chosenPath: 'Interview Aptitude', activeQuest: '',
        xp: 2300, level: 10, unlockedAchievements: ['ach-apt-001','legacy-earned'],
        completedQuests: oldIds.slice(0,4), completedBossQuests: ['apt-05'], unlockedQuestlines: ['HTML','Aptitude'],
        submissions: Object.fromEntries(aptitude.filter(q => oldIds.includes(q.id)).map(q => [q.id, {
          submissionMethod: 'answers', status: 'completed', completedAt: '2026-01-01T00:00:00Z',
          validationResult: { questId: q.id, status: 'passed', overallVerdict: 'pass', attemptNumber: 1,
            objectiveResults: q.objectives.slice(0,3).map(o => ({ objectiveId: o.id, verdict: 'pass' })) }
        }]))
      })
      const migrated = await service.hydrateFromCloud('fixture')
      assert.equal(migrated.activeQuest, 'apt-09')
      assert.equal(migrated.xp, 2300)
      assert.deepEqual(migrated.unlockedAchievements, ['ach-apt-001','legacy-earned'])
      for (const q of aptitude.filter(q => oldIds.includes(q.id))) {
        assert.equal(service.getQuestState(q, migrated), 'done')
        assert.equal(service.getCompletedObjectivesCount(q, migrated), 3)
        const answers = Object.fromEntries(q.objectives.map(o => [o.id, o.answer!.expected]))
        await service.submitQuest(q.id, { answers })
        assert.equal(service.completeSubmittedQuest(q.id).xp, 2300)
      }
      assert.equal(service.switchPath('frontend').activeQuest, 'html-01')
      assert.equal(service.switchPath('aptitude').activeQuest, 'apt-09')
      for (const q of aptitude.filter(q => !oldIds.includes(q.id))) {
        const before = service.getProgress().xp
        assert.equal(service.getProgress().activeQuest, q.id)
        const first = q.objectives[0]
        await service.submitQuest(q.id, { answers: { [first.id]: first.answer!.expected } })
        assert.equal(service.completeSubmittedQuest(q.id).xp, before)
        const answers = Object.fromEntries(q.objectives.map(o => [o.id, o.answer!.expected]))
        await service.submitQuest(q.id, { answers })
        const finished = service.completeSubmittedQuest(q.id)
        assert.ok(finished.xp >= before + q.xpReward)
        assert.equal(service.completeSubmittedQuest(q.id).xp, finished.xp)
        await service.hydrateFromCloud('fixture')
        assert.equal(service.getProgress().xp, finished.xp)
      }
      assert.equal(service.getProgress().activeQuest, '')
      assert.equal(service.getActiveQuestForPath('cpp', service.getProgress()), getPathSections('cpp')[0].quests[0].id)
      assert.ok(service.getProgress().unlockedAchievements.includes('ach-apt-001'))
      assert.ok(service.getProgress().unlockedAchievements.includes('ach-apt-002'))
      // Daily payouts are based on fresh state transitions, not historical activity.
      const date = '2026-12-17'
      const base = {...userProgress, profileCompleted:true, chosenPath:'c', activeQuest:'c-01'}
      const submission = {status:'submitted',submissionMethod:'answers',validationResult:{overallVerdict:'pass'}} as const
      const checked = applyMissions(base,{...base,submissions:{'c-01':submission as any}},date)
      assert.equal(checked.xp,5)
      const repeat = applyMissions(checked,{...checked,submissions:{'c-01':{...submission} as any}},date)
      assert.equal(repeat.xp,5)
      const focused = applyMissions(repeat,{...repeat,stats:{...repeat.stats,totalStudyMinutes:5}},date)
      assert.equal(focused.xp,15)
      const finishedDay = applyMissions(focused,{...focused,activeQuest:'c-02',completedQuests:['c-01'],xp:65},date)
      assert.equal(finishedDay.xp,80)
      assert.equal(finishedDay.stats.weeklyXP,80)
      assert.equal(finishedDay.stats.weeklyQuestCount,1)
      assert.equal(applyMissions(finishedDay,finishedDay,date).xp,80)
      const tomorrow = '2026-12-18'
      assert.deepEqual(missionDay(finishedDay,tomorrow),{date:tomorrow,check:0,finish:0,focus:0})
      assert.equal(applyMissions(finishedDay,finishedDay,tomorrow).xp,80)
      assert.equal(applyMissions(finishedDay,{...finishedDay,stats:{...finishedDay.stats,totalStudyMinutes:10}},tomorrow).xp,90)
      console.log('PASS: daily rewards, repeat protection, weekly counters and local midnight rollover')
      console.log('PASS: legacy hydration, all three tracks, no skipping, failure, replay, refresh, resume, terminal isolation, legacy aptitude expansion and mastery')
    }
    test().finally(() => {
      syncService.hydrate = originalHydrate
      storageService.saveProgress = originalSave
      syncService.queuePush = originalPush
    }).catch(error => { console.error(error); process.exitCode = 1 })
  `, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, platform: 'node', format: 'cjs', write: false,
  define: { 'import.meta.env': '{}' },
})
const module = { exports: {} }
new Function('require','module','exports', bundle.outputFiles[0].text)(createRequire(import.meta.url), module, module.exports)