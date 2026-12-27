export const WEEKLY_LIMIT = 15
type History = { role: 'user' | 'model'; text: string }
export type MentorInput = { message: string; context: string; history: History[] }
type Quota = { allowed: boolean; remaining: number; retryAfter?: number }
export type MentorDeps = {
  authenticate(token: string): Promise<string | null>
  consumeQuota(userId: string): Promise<Quota>
  generate(input: MentorInput): Promise<string>
  allowedOrigins: ReadonlySet<string>
}
class InputError extends Error {constructor(public status:number,message:string){super(message)}}
async function parseInput(req:Request): Promise<MentorInput> {
  if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new InputError(415,'Expected JSON.')
  const declared=req.headers.get('content-length')
  if(declared&&(!/^\d+$/.test(declared)||Number(declared)>16384))throw new InputError(413,'Request too large.')
  if(!req.body)throw new InputError(400,'Missing request.')
  const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
  let text='',bytes=0
  try {
    while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength
      if(bytes>16384){await reader.cancel();throw new InputError(413,'Request too large.')}
      text+=decoder.decode(value,{stream:true})
    }
    text+=decoder.decode()
  }catch(e){if(e instanceof InputError)throw e;throw new InputError(400,'Invalid body.')}
  finally{reader.releaseLock()}
  let raw:unknown
  try{raw=JSON.parse(text)}catch{throw new InputError(400,'Invalid JSON.')}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new InputError(400,'Invalid request.')
  const v=raw as Record<string,unknown>
  if(Object.keys(v).some(k=>!['message','context','history'].includes(k))||
      typeof v.message!=='string'||!v.message.trim()||v.message.length>1500||
      (v.context!==undefined&&(typeof v.context!=='string'||v.context.length>4000))||
      (v.history!==undefined&&(!Array.isArray(v.history)||v.history.length>6)))throw new InputError(400,'Invalid message or context.')
  const history:History[]=[]
  for(const h of (v.history??[]) as unknown[]){
    if(!h||typeof h!=='object'||Array.isArray(h))throw new InputError(400,'Invalid history.')
    const row=h as Record<string,unknown>
    if(Object.keys(row).some(k=>!['role','text'].includes(k))||(row.role!=='user'&&row.role!=='model')||
      typeof row.text!=='string'||!row.text.trim()||row.text.length>1500)throw new InputError(400,'Invalid history.')
    history.push({role:row.role,text:row.text})
  }
  return {message:v.message.trim(),context:(v.context as string|undefined)??'',history}
}

export function createMentorHandler(deps:MentorDeps){
  return async(req:Request):Promise<Response>=>{
    const origin=req.headers.get('origin')
    const headers=new Headers({'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'})
    if(origin&&deps.allowedOrigins.has(origin)){
      headers.set('Access-Control-Allow-Origin',origin)
      headers.set('Access-Control-Allow-Headers','authorization, apikey, content-type, x-client-info')
      headers.set('Access-Control-Allow-Methods','POST, OPTIONS')
    }
    const json=(status:number,payload:object)=>new Response(JSON.stringify(payload),{status,headers})
    if(origin&&!deps.allowedOrigins.has(origin))return json(403,{error:'Origin not allowed.'})
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
    if(req.method!=='POST'){headers.set('Allow','POST, OPTIONS');return json(405,{error:'Method not allowed.'})}
    const token=/^Bearer ([^\s]{1,8192})$/i.exec(req.headers.get('authorization')??'')?.[1]
    if(!token)return json(401,{error:'Sign in to use the mentor.'})
    let userId:string|null
    try{userId=await deps.authenticate(token)}catch{return json(503,{error:'Mentor authentication unavailable.'})}
    if(!userId)return json(401,{error:'Sign in to use the mentor.'})
    let input:MentorInput
    try{input=await parseInput(req)}catch(e){return e instanceof InputError?json(e.status,{error:e.message}):json(400,{error:'Invalid request.'})}
    let quota:Quota
    try{quota=await deps.consumeQuota(userId)}catch{return json(503,{error:'Mentor quota unavailable.'})}
    if(typeof quota.allowed!=='boolean'||!Number.isInteger(quota.remaining)||quota.remaining<0||quota.remaining>WEEKLY_LIMIT)return json(503,{error:'Mentor quota unavailable.'})
    if(!quota.allowed){
      if(quota.retryAfter&&Number.isFinite(quota.retryAfter))headers.set('Retry-After',String(Math.max(1,Math.ceil(quota.retryAfter))))
      return json(429,{error:quota.remaining===0?'Weekly credits exhausted.':'Please wait before asking another question.',remaining:quota.remaining,limit:WEEKLY_LIMIT})
    }
    try{
      const text=await deps.generate(input)
      if(typeof text!=='string'||!text.trim())throw new Error('No reply')
      return json(200,{text:text.slice(0,6000),remaining:quota.remaining,limit:WEEKLY_LIMIT})
    }catch{return json(502,{error:'Mentor temporarily unavailable.',remaining:quota.remaining,limit:WEEKLY_LIMIT})}
  }
}
