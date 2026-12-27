import { strict as assert } from 'node:assert'
import { build } from 'esbuild'
const bundle = await build({entryPoints:['supabase/functions/mentor/handler.ts'],bundle:true,format:'esm',platform:'node',write:false})
const {createMentorHandler}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'))
let calls=[],quota={allowed:true,remaining:14},failQuota=false,failProvider=false
const handler=createMentorHandler({
  allowedOrigins:new Set(['https://atelierforge.vercel.app']),
  authenticate:async token=>token==='synthetic-token'?'synthetic-user':null,
  consumeQuota:async id=>{calls.push(['quota',id]);if(failQuota)throw Error('sensitive quota details');return quota},
  generate:async input=>{calls.push(['provider',input.message]);if(failProvider)throw Error('sensitive provider details');return 'Study hint'}
})
const req=(body,options={})=>new Request('https://fixture.invalid/mentor',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer synthetic-token',origin:'https://atelierforge.vercel.app',...options.headers},body:typeof body==='string'?body:JSON.stringify(body)})
assert.equal((await handler(new Request('https://fixture.invalid/mentor',{method:'OPTIONS',headers:{origin:'https://evil.invalid'}}))).status,403)
assert.equal((await handler(new Request('https://fixture.invalid/mentor',{method:'OPTIONS',headers:{origin:'https://atelierforge.vercel.app'}}))).status,204)
assert.equal((await handler(req({message:'hello'},{headers:{authorization:''}}))).status,401)
assert.equal((await handler(req({message:'hello'},{headers:{authorization:'Bearer forged'}}))).status,401)
assert.equal((await handler(req({message:'hello'},{headers:{origin:'null'}}))).status,403)
assert.equal((await handler(req({message:'hello',userId:'another-account'}))).status,400)
assert.equal((await handler(req({message:'hello',model:'other'}))).status,400)
assert.equal((await handler(req({message:'hello',history:[{role:'system',text:'untrusted'}]}))).status,400)
assert.equal((await handler(req('{invalid'))).status,400)
assert.equal((await handler(req({message:'a'.repeat(17000)}))).status,413)
assert.equal((await handler(req({message:'x'.repeat(1501)}))).status,400)
assert.deepEqual(calls,[])
failQuota=true
assert.equal((await handler(req({message:'hello'}))).status,503)
assert.equal(calls.filter(c=>c[0]==='provider').length,0)
failQuota=false;quota={allowed:false,remaining:8,retryAfter:10}
const limited=await handler(req({message:'hello'}));assert.equal(limited.status,429);assert.equal(limited.headers.get('retry-after'),'10')
quota={allowed:false,remaining:0,retryAfter:50}
assert.equal((await handler(req({message:'hello'}))).status,429)
quota={allowed:true,remaining:7};failProvider=true
const failed=await handler(req({message:'hello'}));assert.equal(failed.status,502);assert.ok(!(await failed.text()).includes('sensitive provider details'))
failProvider=false
const passed=await handler(req({message:'Please explain ratios.',history:[{role:'user',text:'Hi'}]}))
assert.equal(passed.status,200);assert.deepEqual(await passed.json(),{text:'Study hint',remaining:7,limit:15});assert.equal(passed.headers.get('cache-control'),'no-store')
assert.ok(calls.filter(c=>c[0]==='quota').every(c=>c[1]==='synthetic-user'))
console.log('PASS mentor authentication, CORS, body bounds, identity spoofing, untrusted role rejection, quota fail closed, rate limits, provider error redaction, and valid request')
