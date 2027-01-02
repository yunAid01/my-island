import assert from 'node:assert/strict'
import {checkNewActivities} from './island-fun-check.mjs'
// A visit on one screen size: letters between the two homes, the nursery, avatar
// and garage. Starts as 박꾸익. The park and the furniture shop are their own part.
export async function checkVillageTour(page,width){
 console.log('mailboxes',width)
 await page.click('#openPost')
 await page.click('#mailDirections [data-to=partner]')
 // Twenty seconds on foot, but a slow machine that also meets the train needs longer.
 await page.waitForSelector('#postOffice textarea',{timeout:150000})
 await page.fill('#postOffice textarea','오늘은 유치원에서 같이 놀자!')
 await page.screenshot({path:'screen-stationery-'+width+'.jpg'})
 await page.click('#postOffice .save')
 await page.waitForSelector('#postOffice',{state:'hidden'})
 await page.click('#switch')
 await page.click('#openPost')
 await page.click('#mailDirections [data-to=mine]')
 await page.waitForSelector('#postOffice .envelope',{timeout:150000})
 await page.click('#postOffice .envelope')
 assert.equal(await page.innerText('#postOffice .words'),'오늘은 유치원에서 같이 놀자!')
 await page.click('#postOffice .closePost')
 console.log('nursery',width)
 await page.click('#openIsleMap')
 await page.click('#isleMap [data-walk=nursery]')
 await page.waitForSelector('#use:has-text("복슬이 유치원")',{timeout:90000})
 await page.click('#use')
 await page.click('#nurseryMenu [data-pet-id=boksul]')
 await page.waitForSelector('#nurseryMenu [data-pet-id=boksul][data-enrolled=true]')
 await page.screenshot({path:'screen-nursery-'+width+'.jpg'})
 await page.click('#nurseryMenu [data-watch='+ (width===390?'sled':'ball') +']')
 await page.waitForSelector('#use:has-text("구경 마치기")')
 await page.waitForTimeout(850)
 await page.screenshot({path:'screen-yard-play-'+width+'.jpg'})
 await checkNewActivities(page,width)
}
export async function checkFurnitureShop(page,width){
 console.log('furniture',width)
 await page.click('#play')
 await page.click('[data-play-page=outings]');await page.click('#visitFurniture')
 await page.waitForSelector('#game.shop-open',{timeout:90000})
 await page.keyboard.down('ArrowUp')
 try{await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('또각'),undefined,{timeout:60000})}finally{await page.keyboard.up('ArrowUp')}
 await page.click('#use')
 const store=page.locator('#highStreet[open]')
 await store.waitFor({timeout:90000})
 const shelf=store.getByRole('combobox')
 assert.equal(await shelf.locator('option').count(),81)
 for(const index of [0,8,11,15,18,20,21,28,31,36,37,52,66,80]){
  await shelf.selectOption(String(index))
  assert.equal(await shelf.inputValue(),String(index))
  await store.getByRole('button',{name:'돌려 보기'}).click()
  if(index===8||index===15||index===20||index===28)
   await page.screenshot({path:'screen-furniture-'+index+'-'+width+'.jpg'})
 }
 await store.getByRole('button',{name:'마을 소품'}).click()
 assert.ok(await shelf.locator('option').count()>0)
 await store.getByRole('button',{name:'닫기'}).click()
 await page.click('#shopExit')
}
