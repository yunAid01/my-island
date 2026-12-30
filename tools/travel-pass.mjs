import {lineOpen} from '../src/world/travel/station-lines.ts'
// Shared steps for browser checks: buy tickets the way a player does.
export const payFare=page=>page.click('#fareTalk [data-fare-pay]',{timeout:60000})
export const pickLine=(page,id)=>page.click(`#stationChoice [data-line=${id}]`,{timeout:60000})
/** Opens the doors of 언덕항구 and waits for the hall inside. */
export async function enterHall(page){
 await page.click('#use:has-text("언덕항구 들어가기")',{timeout:150000});await page.waitForSelector('#game.shop-open[data-shop=harbour]',{timeout:60000})
}
// Walks up the hall with the keys, stepping aside past the benches, until the
// button offers `text`.
async function walkTo(page,text,side){
 const there=()=>page.locator('#use:visible').filter({hasText:text}).count()
 await page.keyboard.down('ArrowUp')
 try{for(let i=0;i<120&&!await there();i++){await page.waitForTimeout(260);if(i>4&&!await there())await page.keyboard.press(side,{delay:90})}}finally{await page.keyboard.up('ArrowUp')}
 await page.waitForSelector(`#use:has-text("${text}")`,{timeout:5000})
}
/** Through the gate of 꾸버랜드 ('park') or of the round trip ('lap'). */
export async function boardShip(page,id){
 await enterHall(page);await walkTo(page,id==='park'?'꾸버랜드 가는 배':'한 바퀴 배',id==='park'?'ArrowLeft':'ArrowRight');await page.click('#use')
}
/** Asks at the counter, which opens the list of every line. */
export async function openBoard(page){
 await enterHall(page);await walkTo(page,'배편 물어보기','ArrowLeft');await page.click('#use');await page.waitForSelector('#stationChoice[open]')
}
export async function buyParkPass(page){
 await page.click('#funfair .act')
 // A second visitor lands beside the guide, who points the way to the window.
 await page.waitForSelector('#parkCard :is([data-gate-walk],[data-gate-pay])',{timeout:60000})
 if(await page.locator('#parkCard [data-gate-walk]').count())await page.click('#parkCard [data-gate-walk]')
 await page.click('#parkCard [data-gate-pay]',{timeout:60000})
 await page.waitForSelector('#funfair .quick:visible',{timeout:30000})
}
export async function leavePark(page){
 await page.click('#funfair .return');await page.click('#parkCard [data-park-leave]')
}
// For checks that bundle themePark() and drive it frame by frame in the page.
export function passInPage(step){
 document.querySelector('#funfair .act').click()
 document.querySelector('#parkCard[open] [data-gate-walk]')?.click()
 for(let i=0;i<400&&!document.querySelector('#parkCard[open] [data-gate-pay]');i++)step()
 document.querySelector('#parkCard [data-gate-pay]').click()
 if(document.querySelector('#funfair .quick').hidden)throw Error('the day pass did not open the park')
}
// Checks of a place that is closed in src/world/travel/station-lines.ts say so and stop:
// open it there, build again, and the check runs as before.
export function needsLine(id){
 if(lineOpen(id))return
 console.log('NOT RUN: '+id+' is closed in src/world/travel/station-lines.ts');process.exit(2)
}
