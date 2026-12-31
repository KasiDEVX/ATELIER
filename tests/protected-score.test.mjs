import assert from 'node:assert/strict'
import {PGlite} from '@electric-sql/pglite'
import {readFile} from 'node:fs/promises'
import {validateFrontend,scoreCatalog,scoreAchievementRules} from '../supabase/functions/score-progress/validator.generated.js'
const db=new PGlite()
const A='11111111-0000-4000-8000-000000000001',B='11111111-0000-4000-8000-000000000002',C='11111111-0000-4000-8000-000000000003'
const call=async(prefix,name,...args)=>(await db.query('select public.atelier_'+prefix+'_'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as r',args)).rows[0].r
const score=(name,...args)=>call('score',name,...args)
const v=(name,...args)=>call('verified',name,...args)
const migrations=['20261227152900_user_progress_baseline.sql','20261227153200_verified_progress.sql','20261227153201_verified_catalog.sql','20261231041200_unified_practice_verification.sql','20261231051200_legacy_quest_credit.sql']
try{
 await db.exec("create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,email_confirmed_at timestamptz,is_anonymous boolean default false);")
 for(const id of [A,B,C])await db.query("insert into auth.users values($1,'2026-12-01',false)",[id])
 for(const f of migrations)await db.exec(await readFile('supabase/migrations/'+f,'utf8'))
 const historical={xp:5255,level:22,completedQuests:['html-01','apt-01'],completedBossQuests:[],unlockedAchievements:['ach-prog-001','ach-html-001']}
 await db.query('insert into public.user_progress(user_id,progress) values($1,$2)',[A,JSON.stringify(historical)])
 await db.exec(await readFile('supabase/migrations/20261231053000_protected_quest_xp.sql','utf8'))
 // Simulate ordinary owner writes, including a new user and a forged XP/level.
 await db.exec("grant insert,update,select on public.user_progress to authenticated;create policy synthetic_owner on public.user_progress for all to authenticated using(true) with check(true);set role authenticated")
 await db.query("update public.user_progress set progress=progress||'{\"xp\":999999,\"level\":999999}'::jsonb where user_id=$1",[A])
 assert.equal((await db.query("select progress->>'xp' xp from public.user_progress where user_id=$1",[A])).rows[0].xp,'5255')
 await db.query("insert into public.user_progress(user_id,progress) values($1,'{\"xp\":999999,\"level\":999999}')",[B])
 assert.equal((await db.query("select progress->>'xp' xp from public.user_progress where user_id=$1",[B])).rows[0].xp,'0')
 await assert.rejects(score('finish',B,'html-01',true))
 await assert.rejects(db.query('select * from public.atelier_score_accounts'))
 await assert.rejects(db.query("insert into public.atelier_score_quests values($1,'html-01',100,false,now())",[B]))
 await assert.rejects(db.query("insert into public.atelier_score_achievements values($1,'ach-prog-001',99999,false,now())",[B]))
 await db.exec('reset role;set role service_role')
 let a=await score('status',A);assert.equal(a.xp,5255);assert.equal(a.level,22);assert.equal(a.creditedQuestIds.length,2)
 assert.equal((await score('finish',A,'html-01',true)).earnedXp,0)
 assert.equal((await score('finish',B,'html-02',true)).status,409)
 assert.equal((await score('finish',B,'html-01',false)).status,400)
 assert.equal((await score('finish',B,'c-01',false)).status,400)
 // Frontend static check: actual positive and negative source, no execution.
 const good='<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Observing bees</title></head><body><h1>Early spring</h1><p>The first mason bee visited our balcony today.</p><img src="spring.png" alt="A blue bee resting on cherry blossoms"></body></html>'
 assert.equal(await validateFrontend('html-01',good,'html'),true)
 assert.equal(await validateFrontend('html-01',good.replace(' alt="A blue bee resting on cherry blossoms"',''),'html'),false)
 assert.equal(await validateFrontend('c-01',good,'html'),false)
 assert.equal(await validateFrontend('html-01','x'.repeat(24001),'html'),false)
 const award=await score('finish',B,'html-01',true)
 assert.equal(award.xp,200) // 100 quest + 50 first quest + 50 HTML badge
 assert.equal(award.earnedXp,200)
 assert.deepEqual(award.earnedAchievementIds,['ach-html-001','ach-prog-001'])
 assert.equal((await score('finish',B,'html-01',true)).earnedXp,0)
 const old=await score('finish',A,'html-02',true)
 assert.equal(old.xp,5405) // old earned badges and already-qualified level bonuses frozen.
 // Correct C answer receipt is required; server-approved completion grants its true catalog reward exactly once.
 await db.exec('reset role')
 const rev=(await db.query("select revision from public.atelier_verified_catalog where quest_id='c-01'")).rows[0].revision
 await db.exec('set role service_role')
 const question='10000000-0000-4000-8000-000000000009'
 const passed=await v('practice_submit',B,'c','c-01',rev,JSON.stringify([{id:question,description:'Output',kind:'text'}]),JSON.stringify({[question]:{kind:'text',expected:'2 1'}}),JSON.stringify({[question]:'2 1'}))
 assert(passed.passed)
 const races=await Promise.all([score('finish',B,'c-01',false),score('finish',B,'c-01',false)])
 assert.equal(races.reduce((sum,r)=>sum+r.earnedXp,0),50)
 assert(races.every(r=>r.xp===250&&r.level===2))
 assert.equal((await score('status',C)).xp,0)
 const board=await score('leaderboard',B)
 assert.equal(board.entries.length,2)
 assert.equal(board.entries[0].xp,5405);assert.equal(board.entries[1].xp,250)
 assert.equal(board.entries[1].isYou,true)
 assert(board.entries.every(r=>Object.keys(r).sort().join(',')==='displayName,isYou,level,rank,xp'))
 await db.exec('reset role;set role authenticated')
 await db.query("update public.user_progress set progress=progress||'{\"xp\":999999,\"level\":999}'::jsonb where user_id=$1",[B])
 assert.equal((await db.query("select progress->>'xp' xp from public.user_progress where user_id=$1",[B])).rows[0].xp,'250')
  await db.exec('reset role')
 await db.exec(await readFile('supabase/migrations/20261231055100_score_profile_names.sql','utf8'))
 await db.exec('set role authenticated')
 await db.query("update public.user_progress set progress=progress||$1::jsonb where user_id=$2",[JSON.stringify({displayName:'Kasi Test',playerTag:'KASI-123',xp:777777}),A])
 await db.query("update public.user_progress set progress=progress||$1::jsonb where user_id=$2",[JSON.stringify({displayName:'private@example.test',playerTag:'BETA-123'}),B])
 await assert.rejects(score('leaderboard',A))
 await db.exec('reset role;set role service_role')
 let names=await score('leaderboard',B)
 assert.equal(names.entries[0].displayName,'Kasi Test')
 assert.equal(names.entries[0].xp,5405)
 assert.equal(names.entries[1].displayName,'BETA-123')
 assert.equal(names.entries[1].xp,250)
 assert(names.entries.every(r=>Object.keys(r).sort().join(',')==='displayName,isYou,level,rank,xp'))
 await db.exec('reset role;set role authenticated')
 await db.query("update public.user_progress set progress=progress||$1::jsonb where user_id=$2",[JSON.stringify({displayName:'<script>alert(1)</script>',playerTag:''}),B])
 await db.exec('reset role;set role service_role')
 names=await score('leaderboard',A)
 assert.match(names.entries[1].displayName,/^Learner [0-9a-f]{8}$/)
 console.log('PASS safe chosen profile names, email and markup fallback, live profile rename without score changes.')
 console.log('PASS protected score: '+scoreCatalog.length+' quests; '+scoreAchievementRules.length+' server-validated bonus rules; legacy balance frozen, fake cloud XP denied, server static source validator, exact-once quest and achievement award, prerequisite enforcement, pseudonymous board, owner isolation.')
}finally{await db.close()}
