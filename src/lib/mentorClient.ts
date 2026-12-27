import { supabase,isSupabaseConfigured } from './supabase'
type History={role:'user'|'model';text:string}
export type MentorReply={text:string;remaining:number;limit:number}
export class MentorRequestError extends Error {constructor(message:string,public remaining?:number,public limit=15){super(message)}}
export async function askMentor(message:string,context='',history:History[]=[]):Promise<MentorReply>{
  if(!isSupabaseConfigured)throw new MentorRequestError('Mentor unavailable. You can still use the lessons.')
  if(!message.trim()||message.length>1500)throw new MentorRequestError('Enter a question up to 1,500 characters.')
  const {data,error}=await supabase.functions.invoke('mentor',{body:{message:message.trim(),context:context.slice(0,4000),history:history.slice(-6).map(h=>({role:h.role,text:h.text.slice(0,1500)}))}})
  if(error){
    const response=(error as {context?:Response}).context
    if(response instanceof Response){
      let remaining:number|undefined
      try{const body=await response.json();if(Number.isInteger(body.remaining)&&body.remaining>=0&&body.remaining<=15)remaining=body.remaining}catch{/* no upstream error disclosure */}
      if(response.status===429)throw new MentorRequestError(remaining===0?'Weekly mentor credits exhausted.':'Please wait before asking another question.',remaining)
      if(response.status===401)throw new MentorRequestError('Sign in again to use the mentor.')
      throw new MentorRequestError('Mentor temporarily unavailable. Please try again later.',remaining)
    }
    throw new MentorRequestError('Mentor temporarily unavailable. Please try again later.')
  }
  if(typeof data?.text!=='string'||!Number.isInteger(data.remaining)||data.remaining<0||data.remaining>15||data.limit!==15)throw new MentorRequestError('Mentor returned an invalid response.')
  return data as MentorReply
}
