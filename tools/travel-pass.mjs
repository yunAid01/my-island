import {lineOpen} from '../src/world/station-lines.ts'
// Shared steps for browser checks: buy tickets the way a player does.
export const payFare=page=>page.click('#fareTalk [data-fare-pay]',{timeout:60000})
export const pickLine=(page,id)=>page.click(`#stationChoice [data-line=${id}]`,{timeout:60000})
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
// Checks of a place that is closed in src/world/station-lines.ts say so and stop:
// open it there, build again, and the check runs as before.
export function needsLine(id){
 if(lineOpen(id))return
 console.log('NOT RUN: '+id+' is closed in src/world/station-lines.ts');process.exit(2)
}
