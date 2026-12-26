// Optional actual local browser proof. No real login or remote request.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {randomBytes} from 'node:crypto'
import {chromium} from 'playwright'
import {syntheticRegistry} from './admission.mjs'
import {memoryRateLimit} from './rate-limit.mjs'
import {startDemo} from './demo-server.mjs'
const {records,passwords}=await syntheticRegistry()
const {server,url}=await startDemo({records,limiter:memoryRateLimit({accountMax:30,clientMax:60})})
const out='.local-only/account-admission'
await mkdir(out,{recursive:true})
let browser
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']})
 for(const [label,viewport] of [['pc',{width:1280,height:800}],['mobile',{width:390,height:844}]]){
  const page=await browser.newPage({viewport}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url);await page.locator('#worlds .world').last().waitFor()
  assert.equal(await page.locator('#worlds .world').count(),4)
  await page.screenshot({path:out+'/'+label+'-world.png'})
  for(const world of ['DKRC 월드','장호원 월드','힐링 월드','복슬 월드']){
   await page.getByRole('button',{name:world,exact:true}).click()
   assert.equal(await page.locator('#account').inputValue(),'')
   assert.equal(await page.locator('#password').inputValue(),'')
   for(const name of ['지원','예진','태영','범진','서연','효선','혜린','경민','진주'])assert.ok(!(await page.locator('body').innerText()).includes(name))
   await page.getByRole('button',{name:'‹ 월드 다시 고르기'}).click()
  }
  await page.getByRole('button',{name:'DKRC 월드',exact:true}).click()
  assert.equal(await page.locator('#password').inputValue(),'')
  await page.screenshot({path:out+'/'+label+'-password.png'})
  await page.locator('#account').fill('서연')
  await page.locator('#password').fill(randomBytes(24).toString('base64url'))
  await page.getByRole('button',{name:'입장 확인',exact:true}).click()
  await page.getByText('이름·월드 또는 암호를 다시 확인해 주세요.').waitFor()
  assert.equal(await page.locator('#password').inputValue(),'')
  await page.locator('#password').fill(passwords.get('seoyeon'))
  await page.getByRole('button',{name:'입장 확인',exact:true}).click()
  await page.getByText(/실제 5인 동기화는 준비 중/).waitFor()
  await page.screenshot({path:out+'/'+label+'-confirmed.png'})
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('PASS desktop/mobile four private world choices, password clearing, wrong and valid fifth-member synthetic admission, no saved credentials or tokens')
}finally{
 await browser?.close();await new Promise(resolve=>server.close(resolve))
}
