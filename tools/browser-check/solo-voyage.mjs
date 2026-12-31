import assert from 'node:assert/strict'
import {payFare} from '../travel-pass.mjs'

export async function soloVoyage(page,width){
  await page.click('#satchel')
  await page.getByRole('button',{name:/도감 ·/}).click()
  assert.equal(await page.locator('#fishBook article').count(),482)
  await page.screenshot({path:'screen-fish-book-'+width+'.jpg'})
  await page.fill('#fishSearch','102')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),1)
  await page.click('#fishBook article:not([hidden]) [data-study]')
  await page.waitForSelector('.studySheet')
  await page.waitForTimeout(450)
  await page.screenshot({path:'screen-study-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  assert.equal(await page.inputValue('#fishSearch'),'102')
  await page.press('#fishSearch','Escape')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),482)
  await page.selectOption('#fishFilter','home')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),66)
  await page.selectOption('#fishPeriod','rare')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),13)
  await page.keyboard.press('Escape')
  const fishingStart=Date.now()
  await page.click('#fish')
  // The house-to-pond walk crosses the island and railway. Keep the exact
  // arrival assertion, with a bounded deadline for slow software renderers.
  try{
   await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#fish').textContent==='낚싯대 던지기',{},{timeout:60000})
  }catch(error){
   console.error('fishing route failure',width,Date.now()-fishingStart,await page.evaluate(()=>({walking:document.querySelector('#game')?.classList.contains('walking'),label:document.querySelector('#fish')?.textContent,note:document.querySelector('#note')?.textContent})).catch(()=>null))
   throw error
  }
  console.log('fishing route reached',width,Date.now()-fishingStart,'ms')
  await page.keyboard.press('KeyF')
  await page.waitForSelector('#hookHint')
  await page.keyboard.press('Escape')
  await page.click('#mapBtn')
  await page.click('[data-id="ice"]')
  assert.equal(await page.getAttribute('[data-id="lava"]','class'),'rival')
  await page.screenshot({path:'screen-map-'+width+'.jpg'})
  await page.click('#fold')
  await page.press('#openAtlas','Enter')
  await page.screenshot({path:'screen-home-'+width+'.jpg'})
  for(const name of ['용암섬','하늘섬','얼음섬','아마존섬','심해섬','사막섬','다람쥐섬']){
    console.log('review',width,name)
    await page.press('#next','Enter')
    assert.equal(await page.innerText('#region'),name)
    if(width===1280) await page.screenshot({path:'screen-'+name+'.jpg'})
    else if(name==='하늘섬'){
     await page.screenshot({path:'screen-sky-mobile.jpg'})
     break
    }
  }
  assert.equal(await page.isVisible('#shuffle'),false)
  await page.press('#magnify','Enter')
  if(width===390){
   await page.click('#solo');await payFare(page)
   await page.waitForFunction(()=>document.querySelector('#route').textContent.includes('구름 사이로'),{},{timeout:110000})
   await page.screenshot({path:'screen-sky-passage.jpg'})
   await page.waitForFunction(()=>document.querySelector('#openAtlas').textContent==='본섬 복귀',{},{timeout:60000})
   assert.equal(await page.innerText('#place'),'하늘섬')
   assert.equal(await page.isVisible('#switch'),false)
   await page.keyboard.press('KeyQ')
   assert.match(await page.innerText('#switch'),/박꾸익/)
   await page.screenshot({path:'screen-sky-arrival.jpg'})
   await page.press('#openAtlas','Enter');await payFare(page)
   await page.waitForFunction(()=>document.querySelector('#openAtlas').textContent==='섬 둘러보기',{},{timeout:60000})
   assert.equal(await page.innerText('#place'),'꾸익 섬')
   assert.equal(await page.isVisible('#switch'),true)
  }else await page.press('#back','Enter')
  assert.match(await page.innerText('#switch'),/박꾸익/)
}
