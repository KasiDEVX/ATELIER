import assert from 'node:assert/strict'
export const fakeScoreApi='http://127.0.0.1:65439'
export function useFakeScoreEnvironment(){process.env.VITE_SUPABASE_URL=fakeScoreApi;process.env.VITE_SUPABASE_ANON_KEY='synthetic-public-key'}
const paths={aptitude:['apt-01','apt-09','apt-10'],c:['c-01','c-02','c-03','c-04','c-05','c-boss'],cpp:['cpp-01','cpp-02','cpp-03','cpp-04','cpp-05','cpp-boss']}
const questXp=id=>id==='apt-01'?40:id.endsWith('boss')?175:50
export function makeFakeScoreService(){
 const accounts=new Map()
 const get=id=>{if(!accounts.has(id))accounts.set(id,{xp:0,credited:new Set(),proof:new Set(),bonus:new Set()});return accounts.get(id)}
 const seed=(id,xp,ids=[],bonus=[])=>accounts.set(id,{xp,credited:new Set(ids),proof:new Set(ids),bonus:new Set(bonus)})
 async function handle(route,id){
  const req=route.request(),url=new URL(req.url())
  if(url.origin!==fakeScoreApi)return route.abort()
  const s=get(id),headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type,x-client-info,prefer,accept,accept-profile,content-profile','access-control-allow-methods':'GET,POST,OPTIONS','content-type':'application/json'}
  const response=(json,status=200)=>route.fulfill({status,headers,json})
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
  if(url.pathname.startsWith('/rest/v1/'))return req.method()==='GET'?response({code:'PGRST116'},406):response({})
  const body=req.postDataJSON()
  if(url.pathname==='/functions/v1/verified-progress'){
   const status=()=>({verifiedXp:[...s.proof].reduce((n,q)=>n+questXp(q),0),completedQuestIds:[...s.proof],nextQuestByPath:Object.fromEntries(Object.entries(paths).map(([p,ids])=>[p,ids.find(x=>!s.proof.has(x))??null]))})
   if(body.action==='status')return response(status())
   assert.equal(body.action,'practice');s.proof.add(body.questId);return response({...status(),passed:true,earnedXp:questXp(body.questId)})
  }
  if(url.pathname==='/functions/v1/score-progress'){
   const status=()=>({xp:s.xp,level:Math.floor(s.xp/250)+1,creditedQuestIds:[...s.credited],bonusAchievementIds:[...s.bonus]})
   if(body.action==='status')return response(status())
   assert.equal(body.action,'complete')
   if(!s.proof.has(body.questId))return response({},400)
   if(s.credited.has(body.questId))return response({...status(),earnedXp:0,earnedAchievementIds:[]})
   let earn=questXp(body.questId),newBonus=[]
   if(!s.bonus.has('ach-prog-001')){s.bonus.add('ach-prog-001');newBonus.push('ach-prog-001');earn+=50}
   if(Math.floor((s.xp+questXp(body.questId))/250)+1>=5&&!s.bonus.has('ach-prog-006')){s.bonus.add('ach-prog-006');newBonus.push('ach-prog-006');earn+=150}
   s.credited.add(body.questId);s.xp+=earn
   return response({...status(),earnedXp:earn,earnedAchievementIds:newBonus})
  }
  return response({},404)
 }
 return {handle,seed}
}
