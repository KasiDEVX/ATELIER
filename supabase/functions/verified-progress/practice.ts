import type { CatalogQuest } from './catalog.ts'
export type PracticeAnswer={variant:number;fingerprint:string;answer:string}
type PublicQuestion={id:string;description:string;kind:'choice'|'number'|'text';choices?:string[]}
export async function practiceFingerprint(description:string,kind:string,choices?:string[]):Promise<string>{
  const bytes=new TextEncoder().encode(JSON.stringify([description,kind,choices??[]]))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(b=>b.toString(16).padStart(2,'0')).join('')
}
export async function materializePractice(quest:CatalogQuest,responses:PracticeAnswer[]){
  if(responses.length!==quest.objectives.length)return null
  const questions:PublicQuestion[]=[],expected:Record<string,{kind:string;expected:string}>={},answers:Record<string,string>={}
  for(let i=0;i<responses.length;i++){
    const response=responses[i],variant=quest.objectives[i].variants[response.variant]
    if(!variant||await practiceFingerprint(variant.description,variant.kind,variant.kind==='choice'?variant.choices:undefined)!==response.fingerprint)return null
    const id=crypto.randomUUID()
    questions.push({id,description:variant.description,kind:variant.kind,...(variant.kind==='choice'?{choices:variant.choices}:{})})
    expected[id]={kind:variant.kind,expected:variant.expected}
    answers[id]=response.answer
  }
  return {questions,expected,answers}
}
