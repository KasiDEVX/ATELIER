import { build } from 'esbuild'
import { createRequire } from 'node:module'
const source = `
import { strict as assert } from 'node:assert'
import { progressService as service } from './src/services/progressService'
import { syncService } from './src/services/syncService'
import { storageService } from './src/services/storageService'
import { userProgress } from './src/data/userProgress'
let failures = 0
const check = async (name, fn) => { try { await fn(); console.log('PASS: '+name) } catch(e) { failures++; console.error('FAIL: '+name+': '+e.message) } }
const deferred = () => { let resolve; const promise = new Promise(r => {resolve=r}); return {promise,resolve} }
const base = (name) => structuredClone({...userProgress,profileCompleted:true,displayName:name,chosenPath:'frontend',activeQuest:'html-01'})
const realHydrate = syncService.hydrate
const realQueue = syncService.queuePush
const realSave = storageService.saveProgress
async function run() {
  await check('direct completion cannot award an unsubmitted frontend quest', async()=>{
    syncService.hydrate=async()=>base('Fixture')
    storageService.saveProgress=()=>{}
    syncService.queuePush=()=>{}
    await service.hydrateFromCloud('fixture')
    const before=service.getProgress().xp
    assert.equal(service.completeQuest('html-01').xp,before,'Unvalidated quest awarded XP')
  })
  await check('late hydration cannot replace another account snapshot',async()=>{
    const a=deferred(), b=deferred()
    syncService.hydrate=(id)=>id==='synthetic-a'?a.promise:b.promise
    const first=service.hydrateFromCloud('synthetic-a')
    const second=service.hydrateFromCloud('synthetic-b')
    b.resolve(base('Account B')); await second
    a.resolve(base('Account A')); await first
    assert.equal(service.getProgress().displayName,'Account B','Stale account A data replaced account B')
  })
  syncService.hydrate=realHydrate; storageService.saveProgress=realSave; syncService.queuePush=realQueue
  await check('a queued snapshot cannot be written under a new account',async()=>{
    globalThis.__securityWrites=[]
    syncService.startSync('synthetic-a')
    syncService.queuePush(base('Account A'))
    syncService.startSync('synthetic-b')
    await new Promise(r=>setTimeout(r,2200))
    syncService.stopSync()
    assert.ok(!globalThis.__securityWrites.some(row=>row.user_id==='synthetic-b' && row.progress.displayName==='Account A'),'Cross-account queued write')
  })
  await check('unowned legacy localStorage is not migrated into a new account',async()=>{
    const store=new Map([['atelier_user_progress',JSON.stringify(base('Former anonymous learner'))]])
    globalThis.window={localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}}
    assert.equal(storageService.loadProgress('synthetic-new'),null,'Untagged legacy data transferred to new account')
    assert.ok(store.has('atelier_user_progress'),'Original data should remain recoverable')
    delete globalThis.window
  })
  if(failures) process.exitCode=1
}
run().catch(error=>{console.error(error);process.exitCode=1})
`
const bundle=await build({stdin:{contents:source,resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false,define:{'import.meta.env':'{}'},plugins:[{name:'synthetic-supabase',setup(b){b.onResolve({filter:/\/lib\/supabase$/},()=>({path:'fake',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:`export const isSupabaseConfigured=true;export const supabase={from:()=>({upsert:async(row)=>{globalThis.__securityWrites.push(row);return {error:null}}})}`}))}}]})
const module={exports:{}}
new Function('require','module','exports',bundle.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports)
