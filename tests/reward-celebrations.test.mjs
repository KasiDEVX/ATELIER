import { build } from 'esbuild'
import { createRequire } from 'node:module'

const bundle = await build({
  stdin: { contents: `
    import { strict as assert } from 'node:assert'
    import { progressService as service } from './src/services/progressService'
    import { syncService } from './src/services/syncService'
    import { storageService } from './src/services/storageService'
    import { userProgress as initial } from './src/data/userProgress'
    import { getPathSections } from './src/data/learningPath'
    import { createRewardReceipt, subscribeToRewards } from './src/lib/rewardEvents'
    import { getRank } from './src/lib/rank'
    const quest = getPathSections('c').flatMap(s => s.quests)[0]
    const base = {...structuredClone(initial), profileCompleted:true, chosenPath:'c', activeQuest:quest.id, xp:990, level:4}
    let stored = structuredClone(base)
    syncService.hydrate = async () => structuredClone(stored)
    storageService.saveProgress = (_id, progress) => { stored = structuredClone(progress) }
    syncService.queuePush = () => {}
    const receipts: NonNullable<ReturnType<typeof createRewardReceipt>>[] = []
    const alienReceipts: typeof receipts = []
    const off = subscribeToRewards('fixture', x => receipts.push(x))
    const offOther = subscribeToRewards('other-user', x => alienReceipts.push(x))
    async function test() {
      assert.deepEqual([1,4,5,9,10,19,20,29,30,49,50,80].map(getRank),
        ['Novice','Novice','Apprentice','Apprentice','Journeyman','Journeyman','Expert','Expert','Master','Master','Grandmaster','Grandmaster'])
      await service.hydrateFromCloud('fixture')
      assert.equal(receipts.length,0)
      // Wrong answer cannot emit a quest, rank, badge or daily-check reward.
      await service.submitQuest(quest.id,{answers: Object.fromEntries(quest.objectives.map(o => [o.id,'__wrong__']))})
      service.completeSubmittedQuest(quest.id)
      assert.equal(receipts.length,0)
      const answers = Object.fromEntries(quest.objectives.map(o => [o.id,o.answer!.expected]))
      await service.submitQuest(quest.id,{answers})
      const check = receipts.at(-1)!
      assert.equal(check.xp,5)
      assert.equal(check.quest,undefined)
      assert.deepEqual(check.missions.map(m => m.id),['check'])
      const before = service.getProgress()
      const after = service.completeSubmittedQuest(quest.id)
      const reward = receipts.at(-1)!
      assert.equal(receipts.length,2)
      assert.equal(reward.quest?.id,quest.id)
      assert.equal(reward.xp,after.xp-before.xp)
      assert.ok(reward.xp >= quest.xpReward)
      assert.ok(reward.awards.some(a => a.achievement.id === 'ach-prog-001'))
      assert.deepEqual(reward.rankUp,{from:'Novice',to:'Apprentice'})
      assert.deepEqual(reward.levelUp,{from:4,to:after.level})
      assert.deepEqual(reward.missions.map(m => m.id),['finish'])
      assert.equal(reward.chapter,undefined)
      assert.equal(alienReceipts.length,0)
      service.completeSubmittedQuest(quest.id)
      service.switchPath('cpp')
      await service.hydrateFromCloud('fixture')
      assert.equal(receipts.length,2,'no duplicate from replay, navigation or hydration')
      // Manual XP changes and hydrated/unknown rewards are not local reward actions.
      const current = service.getProgress()
      assert.equal(createRewardReceipt(current,{...current,xp:current.xp+250,level:current.level+1}),null)
      assert.equal(createRewardReceipt(after,after,quest.id),null)
      const chapter = getPathSections('c')[0]
      const preceding = chapter.quests.slice(0,-1).map(q => q.id)
      const last = chapter.quests.at(-1)!
      const pre = {...base, completedQuests:preceding, activeQuest:last.id, unlockedAchievements:['ach-prog-001']}
      const post = {...pre,xp:pre.xp+last.xpReward,completedQuests:last.isBossQuest?preceding:[...preceding,last.id],
        completedBossQuests:last.isBossQuest?[last.id]:[]}
      assert.equal(createRewardReceipt(pre,post,last.id)?.chapter,chapter.category)
      assert.equal(createRewardReceipt(post,{...post,xp:post.xp+10},last.id),null)
      off()
      service.saveProgress({...current,stats:{...current.stats,totalStudyMinutes:current.stats.totalStudyMinutes+5}})
      assert.equal(receipts.length,2,'unmounted consumer receives no further receipt')
      assert.equal(alienReceipts.length,0)
      offOther()
      console.log('PASS reward receipts: real awards only, account isolation, rank thresholds, chapter badge and no hydrate/replay duplicates')
    }
    test().catch(error => { console.error(error); process.exitCode = 1 })
  `, resolveDir: process.cwd(), loader:'ts' },
  bundle:true, platform:'node', format:'cjs', write:false,
  define:{'import.meta.env':'{}'}
})
const module = { exports: {} }
new Function('require','module','exports',bundle.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports)
