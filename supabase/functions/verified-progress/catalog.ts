import type { Path } from './handler.ts'

type Choice={description:string;kind:'choice';choices:string[];expected:string}
type Typed={description:string;kind:'text'|'number';expected:string}
type Variant=Choice|Typed
export type CatalogQuest={questId:string;path:Path;position:number;title:string;xp:number;revision:string;objectives:{variants:Variant[]}[]}
function randBelow(limit:number):number{
  if(!Number.isInteger(limit)||limit<1||limit>65536)throw new Error('Invalid random range')
  const threshold=Math.floor(0x100000000/limit)*limit
  let value:number
  do{value=crypto.getRandomValues(new Uint32Array(1))[0]}while(value>=threshold)
  return value%limit
}
function shuffled<T>(values:T[]):T[]{
  const result=[...values]
  for(let i=result.length-1;i>0;i--){const j=randBelow(i+1);[result[i],result[j]]=[result[j],result[i]]}
  return result
}
export function materializeAttempt(quest:CatalogQuest){
  const expected:Record<string,{kind:string;expected:string}>={}
  const questions=quest.objectives.map(objective=>{
    if(!objective.variants.length)throw new Error('Missing catalog question')
    const variant=objective.variants[randBelow(objective.variants.length)]
    const id=crypto.randomUUID()
    expected[id]={kind:variant.kind,expected:variant.expected}
    const question={id,description:variant.description,kind:variant.kind}
    return variant.kind==='choice'?{...question,choices:shuffled(variant.choices)}:question
  })
  return {questions,expected}
}
