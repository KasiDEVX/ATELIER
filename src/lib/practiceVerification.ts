import { materializeAptitudeObjective } from '../data/aptitudeVariants'
import type { Quest } from '../data/learningPath'
import type { VerifiedPath, VerifiedPracticeAnswer } from './verifiedProgressClient'

export async function questionFingerprint(description:string,kind:string,choices?:string[]):Promise<string>{
  const bytes=new TextEncoder().encode(JSON.stringify([description,kind,choices??[]]))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(b=>b.toString(16).padStart(2,'0')).join('')
}

// Exactly the questions actually displayed to the learner. The server rejects
// stale variants by fingerprint, independently checks the answer, and owns XP.
export async function practiceResponses(quest:Quest,path:VerifiedPath,variantIndices:number[],answers:Record<string,string>):Promise<VerifiedPracticeAnswer[]>{
  if(variantIndices.length!==quest.objectives.length)throw new Error('Missing question variants')
  return Promise.all(quest.objectives.map(async(original,i)=>{
    const variant=path==='aptitude'?variantIndices[i]:0
    const q=materializeAptitudeObjective(original,variant)
    const config=q.answer,value=answers[original.id]
    if(!config||typeof value!=='string'||value.length>1024)throw new Error('Missing answer')
    const description=(path==='aptitude'?'':quest.description+'\n\n')+q.description
    return {variant,fingerprint:await questionFingerprint(description,config.kind,config.kind==='choice'?config.choices:undefined),answer:value}
  }))
}
