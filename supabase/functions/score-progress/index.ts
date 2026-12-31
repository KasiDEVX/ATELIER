import {createScoreHandler} from './handler.ts'
import {validateFrontend} from './validator.generated.js'
const project=Deno.env.get('SUPABASE_URL')??'',publicKey=Deno.env.get('SUPABASE_ANON_KEY')??'',serviceRole=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??''
const allowedOrigins=new Set(['https://atelierforge.vercel.app','http://localhost:5173','http://127.0.0.1:5173',...(Deno.env.get('VERIFIED_ALLOWED_ORIGINS')??'').split(',').map(s=>s.trim()).filter(Boolean)])
async function authenticate(token:string){
 if(!project||!publicKey)throw Error('Auth config')
 const r=await fetch(new URL('/auth/v1/user',project),{headers:{apikey:publicKey,Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)})
 if(r.status===401||r.status===403)return null
 if(!r.ok)throw Error('Auth unavailable')
 const u=await r.json()
 return typeof u.id==='string'&&u.role==='authenticated'&&!u.is_anonymous&&u.email_confirmed_at?u.id:null
}
async function rpc(name:'status'|'leaderboard'|'begin'|'finish',parameters:Record<string,unknown>){
 if(!project||!serviceRole)throw Error('Store config')
 const r=await fetch(new URL('/rest/v1/rpc/atelier_score_'+name,project),{method:'POST',headers:{apikey:serviceRole,Authorization:'Bearer '+serviceRole,'Content-Type':'application/json'},body:JSON.stringify(parameters),signal:AbortSignal.timeout(8000)})
 if(!r.ok)throw Error('Score store unavailable')
 return r.json()
}
Deno.serve(createScoreHandler({authenticate,rpc,validateFrontend,allowedOrigins}))
