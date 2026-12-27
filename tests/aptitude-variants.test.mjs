import { build } from 'esbuild'
import { createRequire } from 'node:module'
const source = String.raw`
import {strict as assert} from 'node:assert'
import {aptitudeQuests} from './src/data/aptitudeQuests'
import {
  APTITUDE_VARIANT_COUNT, aptitudeFingerprint, decodeAptitudeAnswer, encodeAptitudeAnswer,
  getAptitudeStudyAid, getAptitudeVariant, learnerAptitudeVariant, materializeAptitudeObjective,
  nextAptitudeVariant, restoreAptitudeVariant,
} from './src/data/aptitudeVariants'
import {validateAnswers,validateObjectiveAnswer} from './src/services/validators/answerValidator'
import {progressService as service} from './src/services/progressService'
import {syncService} from './src/services/syncService'
import {storageService, safelyInitializeProgressFields} from './src/services/storageService'
import {userProgress} from './src/data/userProgress'

// Solve each generated stem independently of its answer-generator implementation.
const digits = (text: string) => (text.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => Number(x.replace(/,/g,'')))
function numberChoice(choice: string) {
  const ns = digits(choice)
  return ns.length === 2 && (choice.includes('/') || choice.includes(':')) ? ns[0]/ns[1] : ns[0]
}
function gcd(a:number,b:number):number { return b===0?a:gcd(b,a%b) }
function solve(id: string, description: string, choices: string[]) {
  const [a,b,c,d,e] = digits(description)
  switch (id) {
    case 'apt-01-o1': return a*(1-b/100)
    case 'apt-01-o2': return c*b/(a+b)
    case 'apt-01-o3': return 100*(b-a)/a
    case 'apt-01-o4': return a*(1+b/100)
    case 'apt-01-o5': return 4*a-b-c-d
    case 'apt-02-o1': return 1/(1/a+1/b)
    case 'apt-02-o2': return a/b
    case 'apt-02-o3': return (3*a+2*b)/5
    case 'apt-02-o4': return (a+c)/(a/b+c/d)
    case 'apt-02-o5': return 1/(1/a-1/b)
    case 'apt-03-o1': return 2*d+1
    case 'apt-03-o4': return e+(e-d)+a // first numeric token is the common difference increment
    case 'apt-05-o1': return 100*(b-a)/a
    case 'apt-05-o2': return a/(a+b)
    case 'apt-05-o4': return a*b*c/100
    case 'apt-05-o5': {
      const matches = choices.map(numberChoice).filter(v => v%a===0 && v%b===0)
      assert.equal(matches.length,1,id)
      return matches[0]
    }
    case 'apt-06-o1': return (a+b+c+d)/4
    case 'apt-06-o2': return 100*(b-a)/a
    case 'apt-06-o3': return 100*c/a
    case 'apt-06-o4': return a-b-c-d
    case 'apt-06-o5': return 100*(d/c-b/a)
    case 'apt-07-o1': return (c*a/(a+b))/(c*b/(a+b)+d)
    case 'apt-07-o2': return a*(1+b/100)*(1-c/100)
    case 'apt-07-o5': return (a+c)*b/a
    case 'apt-08-o1': return a*(1-b/100)*(1-c/100)
    case 'apt-08-o2': return (1-c*(1/a+1/b))*b
    case 'apt-08-o3': return a/(a+b)*(a-1)/(a+b-1)
    case "apt-01-o6": return 100*b/a
    case "apt-01-o7": return c*(b-a)/(a+b)
    case "apt-01-o8": return a/(1-b/100)
    case "apt-01-o9": return 100*b/a
    case "apt-01-o10": return (a+b+c)/3
    case "apt-09-o1": return a/b
    case "apt-09-o2": return a%b
    case "apt-09-o3": return gcd(a,b)
    case "apt-09-o4": return a*b/gcd(a,b)
    case "apt-09-o5": return Math.floor(a/b)
    case "apt-09-o6": return Math.floor(a/10)%10*10
    case "apt-09-o7": return a/3
    case "apt-09-o8": return Math.sqrt(a)
    case "apt-09-o9": return a*a%b
    case "apt-09-o10": return Math.floor(b/c)-Math.floor((a-1)/c)
    case "apt-10-o1": return a*c/b
    case "apt-10-o2": return a*b
    case "apt-10-o3": return a+b*c
    case "apt-10-o4": return a*a-b*b
    case "apt-10-o5": return Math.round((a/b+c/d)*10000)/100
    case "apt-10-o6": return a-b-c
    case "apt-10-o7": return a**3
    case "apt-10-o8": return a-b
    case "apt-10-o9": return b*c/a
    case "apt-10-o10": return a/b
    case "apt-11-o1": return a*b/100
    case "apt-11-o2": return 100*b/a
    case "apt-11-o3": return Math.round(10000*(a-b)/a)/100
    case "apt-11-o4": return a*b/(b+c)
    case "apt-11-o5": return b*c/a
    case "apt-11-o6": return b*c/a
    case "apt-11-o7": return a*b/c
    case "apt-11-o8": return 100*(a-b)/b
    case "apt-11-o9": return b-a
    case "apt-11-o10": return a*(1+b/100)*(1-c/100)
    case "apt-12-o1": return (a+b+c)/3
    case "apt-12-o2": return 3*a-b-c
    case "apt-12-o3": return (5*a-b)/4
    case "apt-12-o4": return (4*a+b)/5
    case "apt-12-o5": return (a*b+c*d)/(a+c)
    case "apt-12-o6": return b-a
    case "apt-12-o7": return a+2*b
    case "apt-12-o8": return b*c/(a+b)
    case "apt-12-o9": return a-b
    case "apt-12-o10": return a+(c-b)/5
    case "apt-02-o6": return a*b
    case "apt-02-o7": return a/(b+c)
    case "apt-02-o8": return a+b
    case "apt-02-o9": return a*b
    case "apt-02-o10": return Math.round(10000*b/a)/100
    case "apt-13-o1": return 100*(b-a)/a
    case "apt-13-o2": return 100*(a-b)/a
    case "apt-13-o3": return 100*a/(100+b)
    case "apt-13-o4": return a*(1+b/100)*(1-c/100)
    case "apt-13-o5": return a/(1-b/100)
    case "apt-13-o6": return a*b*c/100
    case "apt-13-o7": return 100*b/(a*c)
    case "apt-13-o8": return a*(1+b/100)**c
    case "apt-13-o9": return a*((1+c/100)**b-1-b*c/100)
    case "apt-13-o10": return Math.ceil(a/(c-b))
    case "apt-14-o1": return 1/(1/a+1/b)
    case "apt-14-o2": return 100*(a/b-1)
    case "apt-14-o3": return c-a*b
    case "apt-14-o4": return a*b/c
    case "apt-14-o5": return 1/(1/a-1/b)
    case "apt-14-o6": return c-a*b
    case "apt-14-o7": return 1/(1/a-1/b)
    case "apt-14-o8": return a*b*c
    case "apt-14-o9": return 100*(b-a)/a
    case "apt-14-o10": return (1-c*(1/a+1/b))*b
    case "apt-15-o1": return a/b
    case "apt-15-o2": return a/b
    case "apt-15-o3": return a/3.6
    case "apt-15-o4": return (a+b)*c
    case "apt-15-o5": return c/(b-a)
    case "apt-15-o6": return a/b
    case "apt-15-o7": return (a+b)/(c+d)
    case "apt-15-o8": return a-b
    case "apt-15-o9": return (a-b)/2
    case "apt-15-o10": return 2*b*c/(b+c)
    case "apt-06-o6": return 100*(b+d)/(a+c)
    case "apt-06-o7": return [a,b,c].sort((x,y)=>x-y)[1]
    case "apt-06-o8": return a*b-c*d
    case "apt-06-o9": return Math.round(10000*b/(a+b))/100
    case "apt-06-o10": return 100*(b-a)/a
    case "apt-16-o1": return a*b/100
    case "apt-16-o2": return a*b/(a+c)
    case "apt-16-o3": return (a*b+c*d)/(a+c)
    case "apt-16-o4": return (a*b+c*d)/(a+c)
    case "apt-16-o5": return c*(d-a)/(b-d)
    case "apt-16-o6": return a*b/100+c
    case "apt-16-o7": return b*(a-c)/a
    case "apt-16-o8": return a*(1-b/a)**2
    case "apt-16-o9": return a*b/(a-c)
    case "apt-16-o10": return a*b/c-a
    case "apt-17-o1": return (c-b)/a
    case "apt-17-o2": return (a+b)/2
    case "apt-17-o3": return a*(c-b)
    case "apt-17-o4": return Math.sqrt(a)
    case "apt-17-o5": return a*b
    case "apt-17-o6": return a+(c-1)*b
    case "apt-17-o7": return c*(2*a+(c-1)*b)/2
    case "apt-17-o8": return a*b**(c-1)
    case "apt-17-o9": return Math.floor((c-b)/a)
    case "apt-17-o10": return a*c+b
    case "apt-18-o1": return 100*a/b
    case "apt-18-o2": return 100*(a-b)/a
    case "apt-18-o3": return a*b/100
    case "apt-18-o4": return 100-(100-a)*(100-b)/100
    case "apt-18-o5": return a+b
    case "apt-18-o6": return a*(a-1)
    case "apt-18-o7": return a*(a-1)/2
    case "apt-18-o8": return a*b*c
    case "apt-18-o9": return a*(a-1)*(a-2)/6
    case "apt-18-o10": return a*(100-b)/100+b*(100-a)/100
    case "apt-19-o1": return a*b
    case "apt-19-o2": return 2*(a+b)
    case "apt-19-o3": return 2*a*a
    case "apt-19-o4": return a*b/2
    case "apt-19-o5": return Math.sqrt(a*a+b*b)
    case "apt-19-o6": return a/b*c*c
    case "apt-19-o7": return a/b*c*c*d
    case "apt-19-o8": return a*b*c
    case "apt-19-o9": return 6*a*a
    case "apt-19-o10": return b*c/a
    case "apt-20-o1": return a*b
    case "apt-20-o2": return (b-a)/c
    case "apt-20-o3": return a+b*c
    case "apt-20-o4": return a*c+.5*b*c*c
    case "apt-20-o5": return a*b
    case "apt-20-o6": return .5*a*b*b
    case "apt-20-o7": return a/b
    case "apt-20-o8": return a/b
    case "apt-20-o9": return a*b
    case "apt-20-o10": return a*b
    case "apt-21-o1": return a-b
    case "apt-21-o2": return 100*(b-a)/a
    case "apt-21-o3": return a*b+c*d
    case "apt-21-o4": return 100*(b+d)/(a+c)
    case "apt-21-o5": return 100*b/a
    case "apt-21-o6": return [a,b,c,d,e].sort((x,y)=>x-y)[2]
    case "apt-21-o7": return Math.max(a,b,c,d)-Math.min(a,b,c,d)
    case "apt-21-o8": return 360*b/a
    case "apt-21-o9": return a+b-c-d
    case "apt-21-o10": return 100*(a-b-c)/a
    case "apt-07-o6": return a/(b+c)
    case "apt-07-o7": return a*(1-b/a)*(1-c/a)
    case "apt-07-o8": return (a-b)/2
    case "apt-05-o6": return a*(1+b/100)*(1-c/100)*(1-d/100)
    case "apt-05-o7": return (1-c*(1/a+1/b))*a
    case "apt-05-o8": return (a*b+c*d)/(a+c)
    case "apt-05-o9": return (a+b)*(a+b-1)/2-a*(a-1)/2
    case "apt-08-o6": return c/((1+a/100)*(1-b/100))
    case "apt-08-o7": return (a+b)*(a+b-1)*(a+b-2)/6-a*(a-1)*(a-2)/6
    case "apt-08-o8": return Math.round((1-c/a)/(1/a+1/b)*100)/100
    default: throw new Error('Add an independent solver for '+id)
  }
}
function comparable(id: string, choice: string) {
  if (id==='apt-06-o5') {
    if(choice.includes('unchanged')) return 0
    return (choice.includes('decreased')?-1:1)*digits(choice)[0]
  }
  return numberChoice(choice)
}
const close = (a:number,b:number) => Math.abs(a-b)<1e-7
let variants = 0, dynamic = 0
assert.equal(aptitudeQuests.length,24)
assert.equal(new Set(aptitudeQuests.map(q=>q.id)).size,24)
assert.equal(new Set(aptitudeQuests.flatMap(q=>q.objectives.map(o=>o.id))).size,240)
const registered = new Set(["apt-01-o6","apt-01-o7","apt-01-o8","apt-01-o9","apt-01-o10","apt-09-o1","apt-09-o2","apt-09-o3","apt-09-o4","apt-09-o5","apt-09-o6","apt-09-o7","apt-09-o8","apt-09-o9","apt-09-o10","apt-10-o1","apt-10-o2","apt-10-o3","apt-10-o4","apt-10-o5","apt-10-o6","apt-10-o7","apt-10-o8","apt-10-o9","apt-10-o10","apt-11-o1","apt-11-o2","apt-11-o3","apt-11-o4","apt-11-o5","apt-11-o6","apt-11-o7","apt-11-o8","apt-11-o9","apt-11-o10","apt-12-o1","apt-12-o2","apt-12-o3","apt-12-o4","apt-12-o5","apt-12-o6","apt-12-o7","apt-12-o8","apt-12-o9","apt-12-o10","apt-02-o6","apt-02-o7","apt-02-o8","apt-02-o9","apt-02-o10","apt-13-o1","apt-13-o2","apt-13-o3","apt-13-o4","apt-13-o5","apt-13-o6","apt-13-o7","apt-13-o8","apt-13-o9","apt-13-o10","apt-14-o1","apt-14-o2","apt-14-o3","apt-14-o4","apt-14-o5","apt-14-o6","apt-14-o7","apt-14-o8","apt-14-o9","apt-14-o10","apt-15-o1","apt-15-o2","apt-15-o3","apt-15-o4","apt-15-o5","apt-15-o6","apt-15-o7","apt-15-o8","apt-15-o9","apt-15-o10","apt-06-o6","apt-06-o7","apt-06-o8","apt-06-o9","apt-06-o10","apt-16-o1","apt-16-o2","apt-16-o3","apt-16-o4","apt-16-o5","apt-16-o6","apt-16-o7","apt-16-o8","apt-16-o9","apt-16-o10","apt-17-o1","apt-17-o2","apt-17-o3","apt-17-o4","apt-17-o5","apt-17-o6","apt-17-o7","apt-17-o8","apt-17-o9","apt-17-o10","apt-18-o1","apt-18-o2","apt-18-o3","apt-18-o4","apt-18-o5","apt-18-o6","apt-18-o7","apt-18-o8","apt-18-o9","apt-18-o10","apt-19-o1","apt-19-o2","apt-19-o3","apt-19-o4","apt-19-o5","apt-19-o6","apt-19-o7","apt-19-o8","apt-19-o9","apt-19-o10","apt-20-o1","apt-20-o2","apt-20-o3","apt-20-o4","apt-20-o5","apt-20-o6","apt-20-o7","apt-20-o8","apt-20-o9","apt-20-o10","apt-21-o1","apt-21-o2","apt-21-o3","apt-21-o4","apt-21-o5","apt-21-o6","apt-21-o7","apt-21-o8","apt-21-o9","apt-21-o10","apt-07-o6","apt-07-o7","apt-07-o8","apt-05-o6","apt-05-o7","apt-05-o8","apt-05-o9","apt-08-o6","apt-08-o7","apt-08-o8","apt-01-o1","apt-01-o2","apt-01-o3","apt-01-o4","apt-01-o5","apt-02-o1","apt-02-o2","apt-02-o3","apt-02-o4","apt-02-o5","apt-03-o1","apt-03-o4","apt-05-o1","apt-05-o2","apt-05-o4","apt-05-o5","apt-06-o1","apt-06-o2","apt-06-o3","apt-06-o4","apt-06-o5","apt-07-o1","apt-07-o2","apt-07-o5","apt-08-o1","apt-08-o2","apt-08-o3"])
const addedNumeric = new Set(["apt-01-o6","apt-01-o7","apt-01-o8","apt-01-o9","apt-01-o10","apt-09-o1","apt-09-o2","apt-09-o3","apt-09-o4","apt-09-o5","apt-09-o6","apt-09-o7","apt-09-o8","apt-09-o9","apt-09-o10","apt-10-o1","apt-10-o2","apt-10-o3","apt-10-o4","apt-10-o5","apt-10-o6","apt-10-o7","apt-10-o8","apt-10-o9","apt-10-o10","apt-11-o1","apt-11-o2","apt-11-o3","apt-11-o4","apt-11-o5","apt-11-o6","apt-11-o7","apt-11-o8","apt-11-o9","apt-11-o10","apt-12-o1","apt-12-o2","apt-12-o3","apt-12-o4","apt-12-o5","apt-12-o6","apt-12-o7","apt-12-o8","apt-12-o9","apt-12-o10","apt-02-o6","apt-02-o7","apt-02-o8","apt-02-o9","apt-02-o10","apt-13-o1","apt-13-o2","apt-13-o3","apt-13-o4","apt-13-o5","apt-13-o6","apt-13-o7","apt-13-o8","apt-13-o9","apt-13-o10","apt-14-o1","apt-14-o2","apt-14-o3","apt-14-o4","apt-14-o5","apt-14-o6","apt-14-o7","apt-14-o8","apt-14-o9","apt-14-o10","apt-15-o1","apt-15-o2","apt-15-o3","apt-15-o4","apt-15-o5","apt-15-o6","apt-15-o7","apt-15-o8","apt-15-o9","apt-15-o10","apt-06-o6","apt-06-o7","apt-06-o8","apt-06-o9","apt-06-o10","apt-16-o1","apt-16-o2","apt-16-o3","apt-16-o4","apt-16-o5","apt-16-o6","apt-16-o7","apt-16-o8","apt-16-o9","apt-16-o10","apt-17-o1","apt-17-o2","apt-17-o3","apt-17-o4","apt-17-o5","apt-17-o6","apt-17-o7","apt-17-o8","apt-17-o9","apt-17-o10","apt-18-o1","apt-18-o2","apt-18-o3","apt-18-o4","apt-18-o5","apt-18-o6","apt-18-o7","apt-18-o8","apt-18-o9","apt-18-o10","apt-19-o1","apt-19-o2","apt-19-o3","apt-19-o4","apt-19-o5","apt-19-o6","apt-19-o7","apt-19-o8","apt-19-o9","apt-19-o10","apt-20-o1","apt-20-o2","apt-20-o3","apt-20-o4","apt-20-o5","apt-20-o6","apt-20-o7","apt-20-o8","apt-20-o9","apt-20-o10","apt-21-o1","apt-21-o2","apt-21-o3","apt-21-o4","apt-21-o5","apt-21-o6","apt-21-o7","apt-21-o8","apt-21-o9","apt-21-o10","apt-07-o6","apt-07-o7","apt-07-o8","apt-05-o6","apt-05-o7","apt-05-o8","apt-05-o9","apt-08-o6","apt-08-o7","apt-08-o8"])
const levels = ["Novice","Apprentice","Journeyman","Boss"]
assert.deepEqual(aptitudeQuests.map(q=>levels.indexOf(q.difficulty)),aptitudeQuests.map(q=>levels.indexOf(q.difficulty)).sort((a,b)=>a-b))
for (const q of aptitudeQuests) {
  assert.equal(q.objectives.length,10)
  const encoded:Record<string,string> = {}
  for (const o of q.objectives) {
    assert.equal(o.answer!.choices?.length,4)
    assert.equal(new Set(o.answer!.choices).size,4)
    assert.ok(o.answer!.choices!.includes(o.answer!.expected))
    assert.ok(o.hint?.explanation && o.answer!.explanation)
    const aid = getAptitudeStudyAid(o)
    assert.equal(Boolean(aid),registered.has(o.id),o.id+" registry status")
    if(!aid) {
      assert.equal(materializeAptitudeObjective(o,1),o)
      assert.equal(learnerAptitudeVariant(o,'learner-a'),0)
      assert.equal(nextAptitudeVariant(o,0),0)
      encoded[o.id]=o.answer!.expected
      continue
    }
    dynamic++
    assert.ok(aid.formula && aid.shortcut && aid.example && aid.concept)
    const stems=new Set<string>()
    const distinctAnswers=new Set<string>()
    let exampleStem: string | undefined
    if(addedNumeric.has(o.id)) {
      const canonicalSolved=solve(o.id,o.description,o.answer!.choices!)
      assert.ok(close(comparable(o.id,o.answer!.expected),canonicalSolved),o.id+' canonical answer')
      assert.equal(o.answer!.choices!.filter(x=>close(comparable(o.id,x),canonicalSolved)).length,1)
      const parts=aid.example.split(' '+aid.formula+'. Calculation: ')
      assert.equal(parts.length,2,o.id+' worked example structure')
      exampleStem=parts[0].replace(/^Example: /,'')
      assert.notEqual(exampleStem,o.description)
      const exampleAnswer=parts[1].slice(parts[1].lastIndexOf(' = ')+3).replace(/\.$/,'')
      assert.ok(close(comparable(o.id,exampleAnswer),solve(o.id,exampleStem,[])),o.id+' worked example')
    }
    const seeds = new Set(Array.from({length:32},(_,i)=>learnerAptitudeVariant(o,'learner-'+i)))
    assert.ok(seeds.size>1,o.id)
    assert.equal(learnerAptitudeVariant(o,'learner-a'),learnerAptitudeVariant(o,'learner-a'))
    for(let i=1;i<=APTITUDE_VARIANT_COUNT;i++) {
      variants++
      const v=materializeAptitudeObjective(o,i), a=v.answer!
      assert.equal(v.id,o.id)
      assert.notEqual(v.description,o.description)
      stems.add(v.description)
      distinctAnswers.add(a.expected)
      if(exampleStem) assert.notEqual(exampleStem,v.description,o.id+" example repeats live stem")
      assert.ok(a.explanation)
      assert.equal(a.choices?.length,4)
      assert.equal(new Set(a.choices).size,4)
      const solved=solve(o.id,v.description,a.choices!)
      assert.ok(close(comparable(o.id,a.expected),solved),o.id+' variant '+i+' expected '+solved+' got '+a.expected)
      assert.equal(a.choices!.filter(x=>close(comparable(o.id,x),solved)).length,1, o.id+' variant '+i+' ambiguous')
      assert.ok(validateObjectiveAnswer(v,a.expected).passed)
      assert.ok(a.choices!.filter(x=>x!==a.expected).every(x=>!validateObjectiveAnswer(v,x).passed))
      const variant=getAptitudeVariant(o,i)!
      assert.equal(restoreAptitudeVariant(o,JSON.parse(JSON.stringify(variant))),i)
      assert.equal(restoreAptitudeVariant(o,{...variant,signature:'stale'}),0)
      assert.notEqual(nextAptitudeVariant(o,i,()=>0),i)
      assert.notEqual(nextAptitudeVariant(o,i,()=>.99999),i)
      const wire=encodeAptitudeAnswer(o,i,a.expected)
      assert.ok(!wire.includes('learner-'))
      const decoded=decodeAptitudeAnswer(o,wire)
      assert.equal(decoded.choice,a.expected)
      assert.deepEqual(decoded.variant,variant)
      assert.equal(decoded.objective.description,v.description)
      assert.ok(decodeAptitudeAnswer(o,wire.replace('"'+o.id+'"','"other-id"')).malformed)
      if (o.answer!.expected!==a.expected) {
        const legacyWrong=decodeAptitudeAnswer(o,encodeAptitudeAnswer(o,i,o.answer!.expected))
        assert.equal(validateObjectiveAnswer(legacyWrong.objective,legacyWrong.choice as string).passed,false)
      }
    }
    if(addedNumeric.has(o.id)) assert.ok(distinctAnswers.size>=4,o.id+" insufficient answer diversity")
    assert.equal(stems.size,APTITUDE_VARIANT_COUNT,o.id+' duplicate prompt')
    assert.equal(getAptitudeStudyAid({...o,description:o.description+' Changed.'}),undefined)
    assert.notEqual(aptitudeFingerprint(o),aptitudeFingerprint({...o,description:o.description+' changed'}))
    assert.equal(getAptitudeVariant(o,APTITUDE_VARIANT_COUNT+1),undefined)
    assert.equal(getAptitudeVariant(o,Infinity),undefined)
    assert.equal(getAptitudeVariant(o,'1'),undefined)
    assert.ok(decodeAptitudeAnswer(o,'@atelier:apt:[1,"'+o.id+'","'+aptitudeFingerprint(o)+'",999999999,"x"]').malformed)
    assert.ok(decodeAptitudeAnswer(o,'@atelier:apt:not-json').malformed)
    const i=learnerAptitudeVariant(o,'test-learner')
    encoded[o.id]=encodeAptitudeAnswer(o,i,materializeAptitudeObjective(o,i).answer!.expected)
  }
  assert.equal(validateAnswers(q,encoded).overallVerdict,'pass')
  const legacy=Object.fromEntries(q.objectives.map(o=>[o.id,o.answer!.expected]))
  assert.equal(validateAnswers(q,legacy).overallVerdict,'pass')
  assert.equal(validateAnswers(q,{...encoded,extra:'x'}).overallVerdict,'fail')
  const first=q.objectives[0]
  assert.equal(validateAnswers(q,{...encoded,[first.id]:'@atelier:apt:[]'}).overallVerdict,'fail')
}
// Mixed generated variant submissions through the real progression service.
let saved=safelyInitializeProgressFields({...userProgress,chosenPath:'aptitude',activeQuest:aptitudeQuests[0].id})
syncService.hydrate=async()=>structuredClone(saved)
syncService.queuePush=()=>{}
storageService.saveProgress=(_id,progress)=>{saved=structuredClone(progress)}
async function progression() {
await service.hydrateFromCloud('synthetic-aptitude')
const quest=aptitudeQuests[0]
const before=service.getProgress().xp
const answers=Object.fromEntries(quest.objectives.map(o=>{
  const index=learnerAptitudeVariant(o,'synthetic-aptitude')
  const question=materializeAptitudeObjective(o,index)
  return [o.id,encodeAptitudeAnswer(o,index,question.answer!.expected)]
}))
const o=quest.objectives[0], idx=learnerAptitudeVariant(o,'synthetic-aptitude')
const v=materializeAptitudeObjective(o,idx)
const wrong=v.answer!.choices!.find(x=>x!==v.answer!.expected)!
await service.submitQuest(quest.id,{answers:{...answers,[o.id]:encodeAptitudeAnswer(o,idx,wrong)}})
assert.equal(service.completeSubmittedQuest(quest.id).xp,before)
await service.submitQuest(quest.id,{answers})
assert.equal(service.getSubmission(quest.id)?.validationResult?.overallVerdict,'pass')
assert.equal(service.getSubmission(quest.id)?.validationResult?.objectiveResults[0].answerVariant?.index,idx)
await service.hydrateFromCloud('synthetic-aptitude')
assert.equal(service.getSubmission(quest.id)?.validationResult?.objectiveResults[0].answerVariant?.index,idx)
const completed=service.completeSubmittedQuest(quest.id)
assert.ok(completed.xp>=before+quest.xpReward)
assert.equal(service.completeSubmittedQuest(quest.id).xp,completed.xp)
await service.hydrateFromCloud('synthetic-aptitude')
assert.equal(service.completeSubmittedQuest(quest.id).xp,completed.xp)
assert.equal(dynamic,registered.size)
console.log('Verified '+variants+' generated questions across '+dynamic+' templates, exact answers/distractors, learner seeds, retry, malformed/stale metadata, legacy answers and XP once.')
}
progression().catch(error=>{console.error(error);process.exitCode=1})
`
const bundle=await build({stdin:{contents:source,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node',define:{'import.meta.env':'{}'}})
const module={exports:{}}
new Function('require','module','exports',bundle.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports)
