import type { PracticeAnswer } from './practice.ts'
export type Path = 'aptitude'|'c'|'cpp'
export type VerifiedAction =
  | {action:'status'} | {action:'leaderboard'}
  | {action:'start';path:Path;questId?:string}
  | {action:'submit';attemptId:string;answers:Record<string,string>}
  | {action:'practice';path:Path;questId:string;answers:PracticeAnswer[]}
export type VerifiedDeps = {
  authenticate(token:string):Promise<string|null>
  dispatch(userId:string,action:VerifiedAction):Promise<unknown>
  allowedOrigins:ReadonlySet<string>
}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const validPath=(x:unknown):x is Path=>x==='aptitude'||x==='c'||x==='cpp'
const questId=(x:unknown,path?:Path):x is string=>typeof x==='string'&&/^(?:apt-[0-9]{2}|(?:c|cpp)-(?:[0-9]{2}|boss))$/.test(x)&&(!path||x.startsWith((path==='aptitude'?'apt':path)+'-'))
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
const exact=(r:Record<string,unknown>,allowed:string[])=>Object.keys(r).every(k=>allowed.includes(k))
const nonnegative=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0
class InputError extends Error{constructor(public status:number,message:string){super(message)}}
async function readAction(req:Request):Promise<VerifiedAction>{
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')??''))throw new InputError(415,'Expected JSON.')
  const declared=req.headers.get('content-length')
  if(declared&&(!/^\d+$/.test(declared)||Number(declared)>16384))throw new InputError(413,'Request too large.')
  if(!req.body)throw new InputError(400,'Missing request.')
  const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
  let text='',bytes=0
  try{
    while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength
      if(bytes>16384){await reader.cancel();throw new InputError(413,'Request too large.')}
      text+=decoder.decode(value,{stream:true})
    }
    text+=decoder.decode()
  }catch(e){if(e instanceof InputError)throw e;throw new InputError(400,'Invalid request body.')}
  finally{reader.releaseLock()}
  let data:unknown
  try{data=JSON.parse(text)}catch{throw new InputError(400,'Invalid JSON.')}
  if(!obj(data))throw new InputError(400,'Invalid request.')
  if((data.action==='status'||data.action==='leaderboard')&&exact(data,['action']))return {action:data.action}
  if(data.action==='start'&&exact(data,['action','path','questId'])&&validPath(data.path)&&
      (data.questId===undefined||questId(data.questId,data.path)))
    return {action:'start',path:data.path,...(typeof data.questId==='string'?{questId:data.questId}:{})}
  if(data.action==='submit'&&exact(data,['action','attemptId','answers'])&&typeof data.attemptId==='string'&&uuid.test(data.attemptId)&&obj(data.answers)){
    const entries=Object.entries(data.answers)
    if(entries.length>=1&&entries.length<=10&&entries.every(([k,v])=>uuid.test(k)&&typeof v==='string'&&v.length<=1024))
      return {action:'submit',attemptId:data.attemptId,answers:Object.fromEntries(entries) as Record<string,string>}
  }
  if(data.action==='practice'&&exact(data,['action','path','questId','answers'])&&validPath(data.path)&&questId(data.questId,data.path)&&Array.isArray(data.answers)&&data.answers.length>=1&&data.answers.length<=10&&data.answers.every(a=>obj(a)&&exact(a,['variant','fingerprint','answer'])&&nonnegative(a.variant)&&a.variant<=12&&typeof a.fingerprint==='string'&&/^[a-f0-9]{64}$/.test(a.fingerprint)&&typeof a.answer==='string'&&a.answer.length<=1024))
    return {action:'practice',path:data.path,questId:data.questId,answers:data.answers as PracticeAnswer[]}
  throw new InputError(400,'Invalid verified request.')
}
function snapshot(x:Record<string,unknown>){
  if(!nonnegative(x.verifiedXp)||!Array.isArray(x.completedQuestIds)||x.completedQuestIds.length>1000||
      !x.completedQuestIds.every(v=>questId(v))||!obj(x.nextQuestByPath))throw new Error('Invalid status')
  const legacy=x.legacyQuestIds??[]
  if(!nonnegative(x.legacyXp??0)||!Array.isArray(legacy)||legacy.length>1000||!legacy.every(v=>questId(v))||new Set(legacy).size!==legacy.length||legacy.some(v=>(x.completedQuestIds as unknown[]).includes(v)))throw new Error('Invalid historical credit')
  const next=x.nextQuestByPath
  for(const p of ['aptitude','c','cpp'] as Path[])if(next[p]!==null&&!questId(next[p],p))throw new Error('Invalid status')
  return {verifiedXp:x.verifiedXp,...(x.legacyXp!==undefined?{legacyXp:x.legacyXp,legacyQuestIds:legacy}:{}),completedQuestIds:x.completedQuestIds,nextQuestByPath:{aptitude:next.aptitude,c:next.c,cpp:next.cpp}}
}
function publicResult(action:VerifiedAction,x:unknown):Record<string,unknown>{
  if(!obj(x))throw new Error('Invalid result')
  if(action.action==='status')return snapshot(x)
  if(action.action==='submit'||action.action==='practice'){
    if(typeof x.passed!=='boolean'||!nonnegative(x.earnedXp)||x.earnedXp>1000||(!x.passed&&x.earnedXp!==0))throw new Error('Invalid result')
    return {...snapshot(x),passed:x.passed,earnedXp:x.earnedXp}
  }
  if(action.action==='start'){
    if(typeof x.attemptId!=='string'||!uuid.test(x.attemptId)||!questId(x.questId,action.path)||
       typeof x.title!=='string'||!x.title||x.title.length>160||typeof x.expiresAt!=='string'||!Number.isFinite(Date.parse(x.expiresAt))||
       !Array.isArray(x.questions)||x.questions.length<1||x.questions.length>10)throw new Error('Invalid attempt')
    const ids=new Set()
    const questions=x.questions.map(q=>{
      if(!obj(q)||typeof q.id!=='string'||!uuid.test(q.id)||ids.has(q.id)||typeof q.description!=='string'||
        !q.description||q.description.length>10000||!['choice','text','number'].includes(String(q.kind)))throw new Error('Invalid question')
      ids.add(q.id)
      const basic={id:q.id,description:q.description,kind:q.kind}
      if(q.kind!=='choice')return basic
      if(!Array.isArray(q.choices)||q.choices.length<2||q.choices.length>12||
          q.choices.some(c=>typeof c!=='string'||c.length>1024)||new Set(q.choices).size!==q.choices.length)throw new Error('Invalid choices')
      return {...basic,choices:q.choices}
    })
    return {attemptId:x.attemptId,questId:x.questId,title:x.title,expiresAt:x.expiresAt,questions}
  }
  if(!Array.isArray(x.entries)||x.entries.length>50)throw new Error('Invalid leaderboard')
  return {entries:x.entries.map(e=>{
    if(!obj(e)||!nonnegative(e.rank)||e.rank<1||typeof e.displayName!=='string'||!/^Learner [0-9a-f]{8}$/.test(e.displayName)||
      !nonnegative(e.verifiedXp)||!nonnegative(e.legacyXp??0)||!nonnegative(e.completedCount))throw new Error('Invalid leaderboard')
    return {rank:e.rank,displayName:e.displayName,verifiedXp:e.verifiedXp,...(e.legacyXp!==undefined?{legacyXp:e.legacyXp}:{}),completedCount:e.completedCount}
  })}
}
const errors:Record<number,string>={400:'Answer every question exactly once.',404:'Verified attempt not found.',409:'Only the next verified quest can be started.',410:'Verified attempt expired. Start a new one.',429:'Too many verified requests. Try again later.',503:'Verified progress temporarily unavailable.'}
export function createVerifiedHandler(deps:VerifiedDeps){
  return async(req:Request):Promise<Response>=>{
    const origin=req.headers.get('origin')
    const headers=new Headers({'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'})
    if(origin&&deps.allowedOrigins.has(origin)){
      headers.set('Access-Control-Allow-Origin',origin)
      headers.set('Access-Control-Allow-Headers','authorization, apikey, content-type, x-client-info')
      headers.set('Access-Control-Allow-Methods','POST, OPTIONS')
    }
    const json=(status:number,value:object)=>new Response(JSON.stringify(value),{status,headers})
    if(origin&&!deps.allowedOrigins.has(origin))return json(403,{error:'Origin not allowed.'})
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
    if(req.method!=='POST'){headers.set('Allow','POST, OPTIONS');return json(405,{error:'Method not allowed.'})}
    const token=/^Bearer ([^\s]{1,8192})$/i.exec(req.headers.get('authorization')??'')?.[1]
    if(!token)return json(401,{error:'Sign in to use verified progress.'})
    let userId:string|null
    try{userId=await deps.authenticate(token)}catch{return json(503,{error:'Authentication unavailable.'})}
    if(!userId||!uuid.test(userId))return json(401,{error:'Sign in to use verified progress.'})
    let action:VerifiedAction
    try{action=await readAction(req)}catch(e){return e instanceof InputError?json(e.status,{error:e.message}):json(400,{error:'Invalid request.'})}
    try{
      const result=await deps.dispatch(userId,action)
      if(obj(result)&&typeof result.status==='number'&&Object.hasOwn(errors,result.status)){
        return json(result.status,{error:errors[result.status]})
      }
      return json(200,publicResult(action,result))
    }catch{return json(503,{error:'Verified progress temporarily unavailable.'})}
  }
}
