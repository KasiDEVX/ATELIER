// Local compiled site, same headers as Vercel, no live accounts or requests.
import {strict as assert} from 'node:assert'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {chromium} from 'playwright'
const config=JSON.parse(await readFile('vercel.json','utf8'))
const headers=Object.fromEntries(config.headers[0].headers.map(({key,value})=>[key,value]))
const root=path.resolve('test-results/security-after')
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'}
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost')
    let file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname))
    if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
    const body=await readFile(file)
    res.writeHead(200,{...headers,'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(body)
  }catch{res.writeHead(404,headers).end()}
})
let browser,parent
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port
 parent=createServer((req,res)=>res.writeHead(200,{'content-type':'text/html'}).end('<iframe src="'+origin+'"></iframe>'))
 await new Promise(r=>parent.listen(0,'127.0.0.1',r))
 browser=await chromium.launch({channel:'chromium'})
 const page=await browser.newPage()
 await page.route('**/*',route=>{const u=new URL(route.request().url());return u.hostname==='127.0.0.1'?route.continue():route.abort()})
 const response=await page.goto(origin)
 assert.ok(response.headers()['content-security-policy'].includes("frame-ancestors 'none'"))
 await page.getByRole('heading',{name:'Welcome to Atelier',exact:true}).waitFor({timeout:15000})
 await page.evaluate(()=>{
  window.securityViolations=[];document.addEventListener('securitypolicyviolation',e=>window.securityViolations.push(e.violatedDirective))
  const script=document.createElement('script');script.textContent='window.securityCanaryExecuted=true';document.head.append(script)
 })
 await page.waitForFunction(()=>window.securityViolations.some(v=>v.startsWith('script-src')))
 assert.equal(await page.evaluate(()=>window.securityCanaryExecuted),undefined)
 const framePage=await browser.newPage(); await framePage.goto('http://127.0.0.1:'+parent.address().port)
 const framed=framePage.frameLocator('iframe').getByRole('heading',{name:'Welcome to Atelier',exact:true})
 await assert.rejects(framed.waitFor({timeout:3000}))
 console.log('PASS compiled login under Vercel CSP; inline script canary blocked; cross-origin iframe cannot render application')
}finally{await browser?.close();await new Promise(r=>server.close(r));if(parent)await new Promise(r=>parent.close(r))}
