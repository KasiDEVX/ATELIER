import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'

const validatorSource=`
import {getQuestById,getQuestPathId,getPathSections} from './src/data/learningPath'
import {achievements} from './src/data/achievements'
import {calculateRewards} from './src/lib/achievementEngine'
import {validationService} from './src/services/validationService'
export const scoreCatalog = (['frontend','c','cpp','aptitude']).flatMap(path => getPathSections(path).flatMap(section=>section.quests).map((q,i)=>({id:q.id,path,position:i+1,xp:q.xpReward})))
const all=['frontend','c','cpp','aptitude'].flatMap(path=>getPathSections(path).flatMap(section=>section.quests.map(q=>({id:q.id,difficulty:q.difficulty,isBoss:!!q.isBossQuest||q.id.includes('boss'),category:section.category,path}))))
const ids=filter=>all.filter(filter).map(q=>q.id)
const front=ids(q=>q.path==='frontend')
const bosses=ids(q=>q.isBoss)
const frontBosses=ids(q=>q.path==='frontend'&&q.isBoss)
export const scoreAchievementRules=achievements.flatMap(a=>{
 if(a.isUnique)return []
 const t=a.trigger,event=t.event
 let kind='quests',questIds=[],threshold=0,maxLevel=null,days=null
 if(event==='quest_completed'){
  questIds=t.questIds?.length?t.questIds:ids(q=>!q.isBoss&&(!t.category||q.category===t.category))
  threshold=t.questIds?.length||t.threshold||0
 }else if(event==='boss_completed'||event==='boss_quest_completed'){
  questIds=t.questIds??[];threshold=questIds.length
 }else if(event==='all_quests_completed'){questIds=front;threshold=questIds.length}
 else if(event==='category_completed'&&t.requiredCategories?.length){questIds=ids(q=>q.path==='frontend'&&!q.isBoss&&t.requiredCategories.includes(q.category));threshold=questIds.length}
 else if(event==='difficulty_quests_completed'){questIds=ids(q=>q.path==='frontend'&&q.difficulty===t.difficulty);threshold=questIds.length}
 else if(event==='all_bosses_defeated'||event==='all_bosses_defeated_under_level'){
  questIds=t.questIds??frontBosses;threshold=questIds.length;maxLevel=event==='all_bosses_defeated_under_level'?t.maxLevel??null:null
 }else if(event==='consecutive_boss_victories'){
  questIds=t.questIds?.length?t.questIds:bosses;threshold=t.questIds?.length||t.threshold||0
  if(t.questIds?.length&&t.threshold){kind='window';days=t.threshold}
 }else if(event==='level_reached'||event==='xp_earned'){
  kind=event==='level_reached'?'level':'xp';threshold=t.threshold??0
 }else return []
 if(threshold<=0||((kind==='quests'||kind==='window')&&(!questIds.length||threshold>questIds.length)))return []
 return [{id:a.id,kind,questIds,threshold,maxLevel,days,xp:calculateRewards(a).xpReward}]
})
export async function validateFrontend(questId,source,language) {
 const quest=getQuestById(questId)
 if(!quest||getQuestPathId(questId)!=='frontend'||typeof source!=='string'||!source.trim()||source.length>24000||!['html','css','javascript','react','jsx'].includes(language))return false
 const ext=language==='javascript'?'js':language==='react'?'jsx':language
 const result=await validationService.validateQuest(questId,quest.objectives,{questId,category:language,submissionUrl:'code-submission',attemptNumber:1,sourceContent:{['index.'+ext]:source}})
 const found=new Set(result.objectiveResults.filter(r=>r.verdict==='pass').map(r=>r.objectiveId))
 return result.overallVerdict==='pass'&&found.size===quest.objectives.length&&quest.objectives.every(o=>found.has(o.id))
}
`
const bundle=await build({stdin:{contents:validatorSource,resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'neutral',target:'es2022',format:'esm',minify:true,write:false})
const code=bundle.outputFiles[0].text
const {scoreCatalog,scoreAchievementRules}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const ids=new Set()
for(const q of scoreCatalog){
 if(ids.has(q.id)||!/^[-a-z0-9]+$/.test(q.id)||!Number.isInteger(q.xp)||q.xp<1||q.xp>10000)throw Error('Invalid score catalog '+q.id)
 ids.add(q.id)
}
const values=scoreCatalog.map(q=>"('"+q.id+"','"+q.path+"',"+q.position+","+q.xp+")").join(',\n')
const metadata='insert into public.atelier_score_catalog(quest_id,path,position,xp) values\n'+values+';'
const achievementValues=scoreAchievementRules.map(a=>{
 if(!/^[-a-z0-9]+$/.test(a.id)||a.questIds.some(id=>!ids.has(id))||!Number.isInteger(a.xp)||a.xp<=0||a.xp>100000)throw Error('Invalid achievement '+a.id)
 const array=a.questIds.length?"array["+a.questIds.map(id=>"'"+id+"'").join(',')+"]::text[]":"'{}'::text[]"
 return "('"+a.id+"','"+a.kind+"',"+array+","+a.threshold+","+(a.maxLevel??'null')+","+(a.days??'null')+","+a.xp+")"
}).join(',\n')
const achievementMetadata='insert into public.atelier_score_achievement_catalog(achievement_id,kind,quest_ids,threshold,max_level,window_days,xp) values\n'+achievementValues+';'
const migrationPrefix='supabase/migrations/20261231053000_protected_quest_xp.sql'
const file='supabase/functions/score-progress/validator.generated.js'
const uiFile='src/data/scoreBonuses.generated.ts'
const uiSource='// Generated by scripts/generate-score-catalog.mjs. Public bonus eligibility only.\nexport const scoreBonusAchievementIds = new Set<string>('+JSON.stringify(scoreAchievementRules.map(a=>a.id))+')\n'
if(process.argv.includes('--check')){
 if((await readFile(file,'utf8')).replaceAll('\r\n','\n')!==code)throw Error('Stale score validator bundle')
 if((await readFile(uiFile,'utf8')).replaceAll('\r\n','\n')!==uiSource)throw Error('Stale public bonus eligibility')
 const sql=(await readFile(migrationPrefix,'utf8')).replaceAll('\r\n','\n')
 if(!sql.includes(metadata)||!sql.includes(achievementMetadata))throw Error('Stale score catalog metadata')
}else if(process.argv.includes('--metadata')) console.log(metadata)
else if(process.argv.includes('--achievements')) console.log(achievementMetadata)
else{await mkdir(resolve(file,'..'),{recursive:true});await writeFile(file,code);await writeFile(uiFile,uiSource)}
console.log('Protected-score catalog: '+ids.size+' quests; '+scoreAchievementRules.length+' server-bonus achievements.')
