export type ScoreDeps={
 authenticate(token:string):Promise<string|null>
 rpc(name:'status'|'leaderboard'|'begin'|'finish',parameters:Record<string,unknown>):Promise<unknown>
 validateFrontend(id:string,code:string,language:string):Promise<boolean>
 allowedOrigins:ReadonlySet<string>
}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const integer=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const codeLanguages=['html','css','javascript','react','jsx']
const MAX_BODY=110000
class RequestError extends Error{constructor(public status:number){super('Invalid score request')}}
async function input(req:Request){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')??''))throw new RequestError(415)
 const declared=req.headers.get('content-length')
 if(declared&&(!/^\d+$/.test(declared)||Number(declared)>MAX_BODY))throw new RequestError(413)
 if(!req.body)throw new RequestError(400)
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
 let bytes=0,text=''
 try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX_BODY){await reader.cancel();throw new RequestError(413)}text+=decoder.decode(value,{stream:true})}text+=decoder.decode()}
 catch(e){if(e instanceof RequestError)throw e;throw new RequestError(400)}
 finally{reader.releaseLock()}
 let v:unknown;try{v=JSON.parse(text)}catch{throw new RequestError(400)}
 if(!object(v))throw new RequestError(400)
 if((v.action==='status'||v.action==='leaderboard')&&Object.keys(v).length===1)return v
 if(v.action==='complete'&&Object.keys(v).every(k=>['action','questId','code','language'].includes(k))&&typeof v.questId==='string'&&/^[a-z0-9-]{1,64}$/.test(v.questId)){
   if(v.code===undefined&&v.language===undefined)return v
   if(typeof v.code==='string'&&v.code.trim()&&v.code.length<=24000&&typeof v.language==='string'&&codeLanguages.includes(v.language))return v
 }
 throw new RequestError(400)
}
function status(v:Record<string,unknown>){
 if(!integer(v.xp)||!integer(v.level)||v.level!==Math.floor(v.xp/250)+1)throw Error('Invalid score')
 return {xp:v.xp,level:v.level}
}
function ownScore(v:Record<string,unknown>){
 const ids=v.creditedQuestIds,bonus=v.bonusAchievementIds
 if(!Array.isArray(ids)||ids.length>1000||ids.some(id=>typeof id!=='string'||!/^[a-z0-9-]{1,64}$/.test(id))||new Set(ids).size!==ids.length)throw Error('Invalid credited quests')
 if(!Array.isArray(bonus)||bonus.length>1000||bonus.some(id=>typeof id!=='string'||!/^[a-z0-9-]{1,64}$/.test(id))||new Set(bonus).size!==bonus.length)throw Error('Invalid achievements')
 return {...status(v),creditedQuestIds:ids,bonusAchievementIds:bonus}
}
function rpcError(v:unknown){
 if(!object(v))throw Error('Invalid RPC response')
 if(integer(v.status)&&[400,404,409,429,503].includes(v.status))throw new RequestError(v.status)
 return v
}
export function createScoreHandler(deps:ScoreDeps){
 return async(req:Request)=>{
  const origin=req.headers.get('origin'),headers=new Headers({'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'})
  if(origin&&deps.allowedOrigins.has(origin)){headers.set('Access-Control-Allow-Origin',origin);headers.set('Access-Control-Allow-Headers','authorization, apikey, content-type, x-client-info');headers.set('Access-Control-Allow-Methods','POST, OPTIONS')}
  const json=(code:number,data:object)=>new Response(JSON.stringify(data),{status:code,headers})
  if(origin&&!deps.allowedOrigins.has(origin))return json(403,{error:'Origin not allowed.'})
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(req.method!=='POST')return json(405,{error:'Method not allowed.'})
  const token=/^Bearer ([^\s]{1,8192})$/i.exec(req.headers.get('authorization')??'')?.[1]
  if(!token)return json(401,{error:'Sign in required.'})
  let user:string|null
  try{user=await deps.authenticate(token)}catch{return json(503,{error:'Authentication unavailable.'})}
  if(!user||!uuid.test(user))return json(401,{error:'Sign in required.'})
  try{
   const v=await input(req),p={p_user_id:user}
   if(v.action==='status')return json(200,ownScore(rpcError(await deps.rpc('status',p))))
   if(v.action==='leaderboard'){
    const data=rpcError(await deps.rpc('leaderboard',p))
    if(!Array.isArray(data.entries)||data.entries.length>50)throw Error('Invalid ranking')
    return json(200,{entries:data.entries.map(row=>{
     if(!object(row)||!integer(row.rank)||row.rank<1||typeof row.displayName!=='string'||(row.displayName.trim().length===0||row.displayName.length>96||/[\u0000-\u001f\u007f-\u009f<>@\u202a-\u202e\u2066-\u2069]/.test(row.displayName)||row.displayName.includes('://'))||typeof row.isYou!=='boolean')throw Error('Invalid ranking')
     return {rank:row.rank,displayName:row.displayName,...status(row),isYou:row.isYou}
    })})
   }
   const questId=String(v.questId),parameters={...p,p_quest_id:questId}
   const gate=rpcError(await deps.rpc('begin',parameters))
   if(gate.already===true)return json(200,{...ownScore(gate),earnedXp:0,earnedAchievementIds:[]})
   if(gate.already!==false||!['frontend','aptitude','c','cpp'].includes(String(gate.path)))throw Error('Invalid gate')
   let passed=false
   if(gate.path==='frontend'){
     if(typeof v.code!=='string'||typeof v.language!=='string')throw new RequestError(400)
     passed=await deps.validateFrontend(questId,v.code,v.language)
     if(!passed)throw new RequestError(400)
   }else if(v.code!==undefined||v.language!==undefined)throw new RequestError(400)
   const result=rpcError(await deps.rpc('finish',{...parameters,p_frontend_pass:passed}))
   if(!integer(result.earnedXp)||result.earnedXp>1000000||!Array.isArray(result.earnedAchievementIds)||result.earnedAchievementIds.length>1000||result.earnedAchievementIds.some(id=>typeof id!=='string'||!/^[a-z0-9-]{1,64}$/.test(id)))throw Error('Invalid award')
   return json(200,{...ownScore(result),earnedXp:result.earnedXp,earnedAchievementIds:result.earnedAchievementIds})
  }catch(e){const code=e instanceof RequestError?e.status:503;return json(code,{error:code===400?'Quest has not passed server validation.':code===409?'Finish the earlier quests first.':code===429?'Too many requests. Try again shortly.':'Score service could not accept the request.'})}
 }
}
