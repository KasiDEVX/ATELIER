import {supabase,isSupabaseConfigured} from './supabase'
export type ProtectedScore={xp:number;level:number;creditedQuestIds:string[];bonusAchievementIds:string[]}
export type ScoreEntry={rank:number;displayName:string;xp:number;level:number;isYou:boolean}
export type ScoreAward=ProtectedScore&{earnedXp:number;earnedAchievementIds:string[]}
export class ScoreError extends Error{constructor(public status?:number){super('Protected score request failed')}}
export function scoreErrorMessage(e:unknown){
 const code=e instanceof ScoreError?e.status:undefined
 return code===413?'Your source is longer than 24,000 characters. Keep your solution within the supported check size.':code===400?'Your solution has not passed server validation. Recheck it and retry.':code===409?'Finish the earlier quests before collecting this XP.':code===429?'Too many requests. Wait a moment and retry.':code===401?'Sign in again to collect XP.':'XP service unavailable. Your answers are saved; try again shortly.'
}
const obj=(x:unknown):Record<string,unknown>=>{if(!x||typeof x!=='object'||Array.isArray(x))throw new ScoreError();return x as Record<string,unknown>}
const int=(x:unknown)=>{if(typeof x!=='number'||!Number.isSafeInteger(x)||x<0)throw new ScoreError();return x}
function numbers(v:Record<string,unknown>){const xp=int(v.xp),level=int(v.level);if(level!==Math.floor(xp/250)+1)throw new ScoreError();return {xp,level}}
function ids(value:unknown):string[]{
 if(!Array.isArray(value)||value.length>1000||value.some(i=>typeof i!=='string'||!/^[a-z0-9-]{1,64}$/.test(i))||new Set(value).size!==value.length)throw new ScoreError()
 return value as string[]
}
function score(v:unknown):ProtectedScore{
 const x=obj(v)
 return {...numbers(x),creditedQuestIds:ids(x.creditedQuestIds),bonusAchievementIds:ids(x.bonusAchievementIds)}
}
async function invoke<T>(token:string,body:object,parse:(data:unknown)=>T):Promise<T>{
 if(!isSupabaseConfigured||!token)throw new ScoreError(401)
 try{
  const {data,error}=await supabase.functions.invoke('score-progress',{body,headers:{Authorization:'Bearer '+token},timeout:15000})
  if(error){const status=(error as {context?:{status?:unknown}}).context?.status;throw new ScoreError(typeof status==='number'?status:undefined)}
  return parse(data)
 }catch(e){if(e instanceof ScoreError)throw e;throw new ScoreError()}
}
export const scoreClient={
 status:(token:string)=>invoke(token,{action:'status'},score),
 complete:(token:string,questId:string,source?:{code:string;language:string})=>source&&source.code.length>24000?Promise.reject(new ScoreError(413)):invoke(token,{action:'complete',questId,...source},data=>({...score(data),earnedXp:int(obj(data).earnedXp),earnedAchievementIds:ids(obj(data).earnedAchievementIds)})),
 leaderboard:(token:string)=>invoke(token,{action:'leaderboard'},data=>{
  const entries=obj(data).entries
  if(!Array.isArray(entries)||entries.length>50)throw new ScoreError()
  return entries.map((entry):ScoreEntry=>{
   const x=obj(entry)
   const rank=int(x.rank)
   if(rank<1||typeof x.displayName!=='string'||(x.displayName.trim().length===0||x.displayName.length>96||/[\u0000-\u001f\u007f-\u009f<>@\u202a-\u202e\u2066-\u2069]/.test(x.displayName)||x.displayName.includes('://'))||typeof x.isYou!=='boolean')throw new ScoreError()
   return {rank,displayName:x.displayName,...numbers(x),isYou:x.isYou}
  })
 })
}
