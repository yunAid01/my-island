import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import game from '../api/game.js'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
process.env.ISLAND_PASS=randomUUID()
const server=createServer(async(req,res)=>{
 if(req.url==='/api/game'){
  let body=''
  for await(const part of req)body+=part
  req.body=body
  res.status=n=>{res.statusCode=n;return res}
  return game(req,res)
 }
 res.setHeader('Content-Type','text/html')
 res.end(await readFile('dist/index.html'))
}).listen(4173,'127.0.0.1')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('console',m=>console.log(m.text().slice(0,200)))
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto('http://127.0.0.1:4173/')
  await page.fill('#pass',process.env.ISLAND_PASS)
  await page.click('form button')
  await page.waitForSelector('#game',{timeout:60000})
  await page.click('#switch')
  assert.match(await page.innerText('#switch'),/박꾸익/)
  await page.click('#zoom')
  await page.click('#wave')
  await page.screenshot({path:'screen-'+width+'.jpg'})
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close();server.close()}
