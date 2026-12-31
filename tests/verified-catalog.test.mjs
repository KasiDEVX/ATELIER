// Verify the actual released catalog against the embedded DB, not a synthetic bank.
import {strict as assert} from 'node:assert'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const packagePath=process.env.ATELIER_PGLITE_MODULE??resolve('test-results/security-db/node_modules/@electric-sql/pglite/dist/index.js')
const {PGlite}=await import(pathToFileURL(packagePath).href)
const bundle=await build({stdin:{contents:`export { GENERATED_CATALOG } from './supabase/functions/verified-progress/catalog.generated.ts'
export {materializeAttempt} from './supabase/functions/verified-progress/catalog.ts'`,resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'esm',write:false})
const {GENERATED_CATALOG,materializeAttempt}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'))
const db=new PGlite()
const user='10000000-1000-4000-8000-100000000011'
const call=async(name,...args)=>(await db.query('select public.atelier_verified_'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as result',args)).rows[0].result
try{
 await db.exec(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role BYPASSRLS;
 CREATE SCHEMA auth;CREATE TABLE auth.users(id uuid PRIMARY KEY);INSERT INTO auth.users VALUES ('${user}');`)
 await db.exec(await readFile('supabase/migrations/20261227153200_verified_progress.sql','utf8'))
 await db.exec(await readFile('supabase/migrations/20261227153201_verified_catalog.sql','utf8'))
 let total=0,questions=0,variantCount=0
 const ids=[]
 for(const q of GENERATED_CATALOG){
   const {questions:publicQuestions,expected}=materializeAttempt(q)
   assert(!JSON.stringify(publicQuestions).includes('"expected":'))
   assert.equal(publicQuestions.length,q.objectives.length)
   variantCount+=q.objectives.reduce((n,o)=>n+o.variants.length,0)
   for(const item of publicQuestions){
     assert.equal(item.kind,expected[item.id].kind)
     if(item.kind==='choice') assert(item.choices.includes(expected[item.id].expected))
   }
   // The simulated minute rollover permits the complete curriculum in one test.
   await db.query("update public.atelier_verified_users set minute_start=date_trunc('minute',clock_timestamp())-interval '1 minute' where user_id=$1",[user])
   const a=await call('start',user,q.path,q.questId,q.revision,JSON.stringify(publicQuestions),JSON.stringify(expected))
   assert.equal(a.questId,q.questId,JSON.stringify(a))
   const answers=Object.fromEntries(Object.entries(expected).map(([id,value])=>[id,value.expected]))
   const result=await call('submit',user,a.attemptId,JSON.stringify(answers))
   assert.equal(result.passed,true,JSON.stringify(result))
   assert.equal(result.earnedXp,q.xp)
   total+=q.xp;questions+=q.objectives.length;ids.push(q.questId)
   assert.equal(result.verifiedXp,total)
 }
 const end=await call('status',user)
 assert.deepEqual(end.nextQuestByPath,{aptitude:null,c:null,cpp:null})
 assert.equal(end.verifiedXp,total);assert.equal(end.completedQuestIds.length,ids.length)
 assert.deepEqual(new Set(end.completedQuestIds),new Set(ids))
 console.log(`PASS actual verified release: ${ids.length} quests, ${questions} objectives, ${variantCount} total question variants; end-to-end ${total} server XP.`)
}finally{await db.close()}
