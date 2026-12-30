import assert from 'node:assert/strict'
import {buyParkPass,leavePark} from './travel-pass.mjs'
import {avatarRoster} from '../src/render/people/avatar-roster.ts'

export async function checkNewActivities(page,width){
  // Watching ends by itself after 14 seconds. On a slow software GPU the
  // preceding screenshot may span that deadline, so the first press either
  // stops watching or opens the classroom directly.
  const menu=page.locator('#nurseryMenu[open]')
  await page.locator('#use').filter({hasText:/구경 마치기|복슬이 유치원/}).click()
  await page.waitForSelector('#nurseryMenu[open], #use:has-text("복슬이 유치원")')
  if(!await menu.count())await page.click('#use:has-text("복슬이 유치원")')
  await menu.locator('[data-pet-id=boksul][data-enrolled=true]').click()
  assert.equal(await menu.locator('[data-pet-id=boksul][data-enrolled=false] span').innerText(),'맡기기')
  await menu.locator('[data-close]').click()
  await page.waitForSelector('#nurseryMenu',{state:'hidden'})
  assert.match(await page.innerText('#switch'),/윤꾸익/)
  if(await page.innerText('#zoom')==='가까이 보기')await page.click('#zoom')
  console.log('avatar')
  await page.click('#satchel')
  await page.click('#openAvatars')
  assert.deepEqual(await page.locator('#avatarPicker [data-avatar]').allTextContents(),avatarRoster(0).map(c=>c.name))
  await page.click('#avatarPicker [data-avatar=hyerin]')
  await page.screenshot({path:'screen-avatars-'+width+'.jpg'})
  await page.click('#avatarPicker [data-choose-avatar]')
  await page.click('#satchel')
  assert.match(await page.innerText('#openAvatars'),/혜린/)
  await page.click('[data-view=pets]')
  await page.click('[data-pet=boksul]')
  assert.ok(await page.isEnabled('[data-pet-skill=boksul]'),'picked up Boksul must be able to perform')
  await page.click('[data-pet=dragon]')
  const fire=page.locator('#fishBook [data-pet-skill=dragon]')
  assert.equal(await fire.locator('span').innerText(),'불 뿜기 보여 줘!')
  assert.equal(await page.getAttribute('#game','data-trick'),null)
  // The peak lasts only a few rendered frames on SwiftShader. Start sampling
  // before the click so dialog teardown cannot consume the observation window.
  await Promise.all([
   page.waitForFunction(()=>document.querySelector('#game[data-trick="fire"]')!==null,
    undefined,{polling:'raf',timeout:60000}),
   fire.click()
  ])
  await page.screenshot({path:'screen-skill-'+width+'.jpg'})
  await page.waitForSelector('#fishBook',{state:'hidden'})
  console.log('garage')
  await page.click('#openIsleMap')
  await page.screenshot({path:'screen-village-'+width+'.jpg'})
  await page.click('#isleScale')
  await page.click('#isleMap [data-walk=garage]')
  await page.waitForSelector('#use:has-text("탈것 구매점 들어가기")',{timeout:90000})
  await page.waitForTimeout(1650)
  await page.screenshot({path:'screen-garage-'+width+'.jpg'})
  await page.click('#use')
  await page.waitForSelector('#game.shop-open')
  await page.keyboard.down('ArrowLeft');await page.keyboard.down('ArrowUp')
  try{await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('자전거 보기'),undefined,{timeout:60000})}finally{await page.keyboard.up('ArrowLeft');await page.keyboard.up('ArrowUp')}
  await page.screenshot({path:'screen-garage-inside-'+width+'.jpg'})
  await page.click('#use')
  await page.click('#garage [data-vehicle=bike]')
  assert.equal(await page.locator('#game.shop-open').count(),0,'riding off leaves the garage')
  await page.waitForSelector('#garage',{state:'hidden'})
}
// The park by train and ferry, and two rides. Starts at home as 윤꾸익.
export async function checkOutings(page,width){
  console.log('park',width)
  await page.click('#play')
  await page.click('[data-play-page=outings]');await page.click('#visitPark')
  await page.waitForSelector('#funfair[data-mode=walk]',{timeout:120000}) // by train, then the ferry
  await buyParkPass(page)
  await page.screenshot({path:'screen-park-'+width+'.jpg'})
  await page.click('[data-park-go="0"]')
  await page.waitForSelector('#parkCard[open]',{timeout:90000})
  await page.click('#parkCard [data-build=wheel]')
  await page.waitForSelector('#parkCard [data-board=wheel]',{timeout:60000})
  await page.click('#parkCard [data-board=wheel]')
  await page.waitForSelector('#funfair[data-mode=ride]')
  await page.waitForTimeout(900)
  await page.screenshot({path:'screen-park-wheel-'+width+'.jpg'})
  await page.click('#funfair .act')
  await page.click('[data-park-go="4"]')
  await page.waitForSelector('#parkCard [data-race]',{timeout:80000})
  await page.click('#parkCard [data-race]')
  await page.waitForSelector('#funfair[data-mode=race]')
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(650)
  await page.keyboard.press('Space')
  await page.waitForTimeout(300)
  await page.keyboard.up('ArrowUp')
  await page.screenshot({path:'screen-bumper-'+width+'.jpg'})
  await page.click('#funfair .return')
  await page.getByRole('button',{name:'그만두기',exact:true}).click()
  await leavePark(page)
  await page.waitForSelector('#funfair',{state:'hidden',timeout:85000})
  await page.locator('#place:visible').filter({hasText:'꾸익 섬'}).waitFor({timeout:120000}) // once the train is home
}
// The big fir on foot, before the furniture shop.
export async function checkFir(page,width){
  await page.click('#openIsleMap')
  await page.click('[data-walk=fir]')
  await page.waitForSelector('#firBack:visible',{timeout:100000})
  await page.waitForTimeout(1600)
  await page.screenshot({path:'screen-fir-'+width+'.jpg'})
  await page.click('#firBack')
}
