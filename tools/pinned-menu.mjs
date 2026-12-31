import {trayOrder} from '../src/render/hud/hud-tray.ts'
import {playOrder} from '../src/render/hud/play-bar.ts'

// The island menu folds away by default. Browser checks press its buttons
// directly, so every page they open starts with the menu pinned open. On short
// and narrow screens the open menu covers the play buttons, so a press on
// either kind first folds or opens the menu by its own button, like a player.
export function pinMenu(browser){
 const open=browser.newPage.bind(browser)
 browser.newPage=async options=>{
  const page=await open(options)
  await page.addInitScript(()=>{try{localStorage.setItem('kkuik.menu.pinned','1');localStorage.setItem('kkuik.play-bar.open','1')}catch{ /* blank page */ }})
  const covered=async selector=>{
   const id=typeof selector==='string'&&selector.startsWith('#')?selector.slice(1):'',play=playOrder.includes(id)
   if(!play&&!trayOrder.includes(id))return false
   return page.evaluate(([id,play])=>{
    const game=document.querySelector('#game'),button=document.getElementById(id)
    return !!button&&!button.hidden&&!button.getClientRects().length&&!!game?.classList.contains('trayOpen')===play&&
     !['walking','indoors','working','railRide','fishing'].some(state=>game?.classList.contains(state))
   },[id,play])
  }
  for(const name of ['click','press']){
   const act=page[name].bind(page)
   page[name]=async(selector,...rest)=>{
    if(await covered(selector))await page.locator('#hudMore').click()
    return act(selector,...rest)
   }
  }
  return page
 }
 return browser
}
