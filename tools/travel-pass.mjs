// Shared steps for browser checks: buy tickets the way a player does.
export const payFare=page=>page.click('#fareTalk [data-fare-pay]',{timeout:60000})
export async function buyParkPass(page){
 await page.click('#funfair .act')
 await page.click('#parkCard [data-gate-pay]',{timeout:60000})
 await page.waitForSelector('#funfair .quick:visible',{timeout:30000})
}
export async function leavePark(page){
 await page.click('#funfair .return');await page.click('#parkCard [data-park-leave]')
}
// For checks that bundle themePark() and drive it frame by frame in the page.
export function passInPage(step){
 document.querySelector('#funfair .act').click()
 for(let i=0;i<400&&!document.querySelector('#parkCard[open]');i++)step()
 document.querySelector('#parkCard [data-gate-pay]').click()
 if(document.querySelector('#funfair .quick').hidden)throw Error('the day pass did not open the park')
}
