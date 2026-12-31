import { createVerifiedHandler, type VerifiedAction } from './handler.ts'
import { materializeAttempt, type CatalogQuest } from './catalog.ts'
import { materializePractice } from './practice.ts'
import { GENERATED_CATALOG } from './catalog.generated.ts'
const project=Deno.env.get('SUPABASE_URL')??''
const publicKey=Deno.env.get('SUPABASE_ANON_KEY')??''
const serviceRole=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??''
const allowedOrigins=new Set(['https://atelierforge.vercel.app','http://localhost:5173','http://127.0.0.1:5173',...(Deno.env.get('VERIFIED_ALLOWED_ORIGINS')??Deno.env.get('MENTOR_ALLOWED_ORIGINS')??'').split(',').map(s=>s.trim()).filter(Boolean)])
const catalog = new Map<string,CatalogQuest>(GENERATED_CATALOG.map(q=>[q.questId,q]))
async function authenticate(token:string){
  if(!project||!publicKey)throw new Error('Auth config')
  const response=await fetch(new URL('/auth/v1/user',project),{headers:{apikey:publicKey,Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)})
  if(response.status===401||response.status===403)return null
  if(!response.ok)throw new Error('Auth unavailable')
  const user=await response.json()
  return typeof user.id==='string'&&/^[0-9a-f-]{36}$/i.test(user.id)&&user.role==='authenticated'&&!user.is_anonymous&&user.email_confirmed_at?user.id:null
}
async function rpc(name:'status'|'start'|'submit'|'leaderboard'|'practice_submit',parameters:Record<string,unknown>):Promise<unknown>{
  if(!project||!serviceRole)throw new Error('Server config')
  const response=await fetch(new URL('/rest/v1/rpc/atelier_verified_'+name,project),{
    method:'POST',headers:{apikey:serviceRole,Authorization:'Bearer '+serviceRole,'Content-Type':'application/json'},
    body:JSON.stringify(parameters),signal:AbortSignal.timeout(8000)
  })
  if(!response.ok)throw new Error('Verified store unavailable')
  return response.json()
}
async function dispatch(userId:string,action:VerifiedAction):Promise<unknown>{
  if(action.action==='status'||action.action==='leaderboard')return rpc(action.action,{p_user_id:userId})
  if(action.action==='submit')return rpc('submit',{p_user_id:userId,p_attempt_id:action.attemptId,p_answers:action.answers})
  if(action.action==='practice'){
    const quest=catalog.get(action.questId)
    if(!quest||quest.path!==action.path)return {status:409,error:'Verified quest unavailable.'}
    const attempt=await materializePractice(quest,action.answers)
    if(!attempt)return {status:400,error:'The question catalog changed. Refresh and retry.'}
    return rpc('practice_submit',{p_user_id:userId,p_path:quest.path,p_quest_id:quest.questId,p_revision:quest.revision,p_questions:attempt.questions,p_expected:attempt.expected,p_answers:attempt.answers})
  }
  let id=action.questId
  if(!id){
    const result=await rpc('status',{p_user_id:userId}) as {status?:number;nextQuestByPath?:Record<string,string|null>}
    if(result.status)return result
    id=result.nextQuestByPath?.[action.path]??undefined
  }
  if(!id)return {status:409,error:'No verified quest remains.'}
  const quest=catalog.get(id)
  if(!quest||quest.path!==action.path)return {status:409,error:'Verified quest unavailable.'}
  const attempt=materializeAttempt(quest)
  return rpc('start',{p_user_id:userId,p_path:quest.path,p_quest_id:quest.questId,p_revision:quest.revision,p_questions:attempt.questions,p_expected:attempt.expected})
}
Deno.serve(createVerifiedHandler({authenticate,dispatch,allowedOrigins}))
