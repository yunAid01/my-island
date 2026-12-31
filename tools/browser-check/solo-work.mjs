import assert from 'node:assert/strict'

export async function soloWork(page,width){
  console.log('tools',width)
  await page.click('#tools')
  await page.waitForSelector('#studio[open]')
  await page.screenshot({path:'screen-tools-'+width+'.jpg'})
  await page.click('[data-job="tab3"]')
  try{
   await page.click('[data-job="bait0"]')
  }catch(error){
   console.error('mile shop failure',width,await page.evaluate(()=>({walking:document.querySelector('#game')?.classList.contains('walking'),
    note:document.querySelector('#note')?.textContent,studio:document.querySelector('#studio')?.open})).catch(()=>null))
   await page.screenshot({path:'screen-mile-shop-failure-'+width+'.jpg'}).catch(()=>{})
   throw error
  }
  console.log('mile shop reached and purchased bait',width)
  await page.click('[data-job="axe0"]')
  assert.equal(await page.isDisabled('[data-job="axe0"]'),true)
  await page.click('[data-job="tab0"]')
  // The page opens on one's own half; bed 0 is in the other one.
  await page.click('[data-job="area1"]')
  await page.click('[data-job="cell0"]')
  await page.click('[data-job="dig0"]')
  await page.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'))
  await page.keyboard.press('KeyT')
  await page.click('[data-job="tab0"]')
  await page.waitForSelector('[data-job="plant0"]')
  await page.click('[data-job=seed3]')
  assert.match(await page.innerText('[data-job="plant0"]'),/벼 심기/)
  await page.click('[data-job=seed0]')
  if(width===1280){
   const finish=async(selector,options={})=>{
    await page.locator(selector).click()
    await page.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),undefined,options)
    await page.keyboard.press('KeyT')
    await page.waitForSelector('#studio[open]')
   }
   console.log('planting',width)
   await finish('[data-job="plant0"]')
   await page.click('[data-job="tab3"]')
   await page.click('[data-job="can0"]')
   await page.click('[data-job="tab0"]')
   await finish('[data-job="water0"]')
   for(let n=0;n<4;n++){
    await page.click('[data-job="tab1"]')
    await finish('[data-job="away-chop"]')
   }
   await page.click('[data-job="tab2"]')
   // This route includes a 137m walk, railway crossing and 6.4s construction.
   // Depending on train phase, it legitimately exceeds the default 30s.
   const level=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')).levels[0])
   await finish('[data-job="upgrade0"]',{timeout:60000})
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')).levels[0]),level+1,'house upgrade completed and saved')
   await page.click('[data-job="tab2"]')
   await page.waitForSelector('[data-job="visit0"]')
   await page.click('[data-job="bench"]')
   assert.ok(await page.isDisabled('[data-job="craft-axe"]'))
   await page.screenshot({path:'screen-workbench.jpg'})
   await page.keyboard.press('Escape')
   await page.waitForSelector('#use:visible')
   await page.keyboard.press('Space')
   await page.waitForSelector('#game.indoors')
   await page.screenshot({path:'screen-home.jpg'})
   for(const kind of ['cookie','tea']){
    await page.click('#roomSnack')
    await page.click('#snackTray [data-snack='+kind+']')
    await page.waitForTimeout(1350)
    await page.screenshot({path:'screen-snack-'+kind+'.jpg'})
    await page.waitForSelector('#roomSnack:visible')
   }
   await page.click('#openRoomDecor')
   await page.click('#roomDecor [data-part=bedside]')
   assert.equal(await page.locator('#roomDecor').evaluate(el=>getComputedStyle(el,'::backdrop').backdropFilter),'none','preserve the furniture preview')
   await page.click('#roomDecor [data-choice="1"]')
   await page.click('#saveRoomDecor')
   await page.click('#openRoomDecor')
   await page.click('#roomDecor [data-part=bedside]')
   assert.equal(await page.getAttribute('#roomDecor [data-choice="1"]','aria-pressed'),'true')
   await page.screenshot({path:'screen-room-editor.jpg'})
   await page.keyboard.press('Escape')
   await page.waitForSelector('#roomDecor',{state:'hidden'})
   assert.ok(await page.isVisible('#openRoomDecor'))
  }
  await page.keyboard.press('Escape')
  console.log('bag',width)
}
