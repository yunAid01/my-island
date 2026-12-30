import {tailorMenu} from '../../../src/render/wardrobe/tailor-menu.ts'
import {settlement} from '../../../src/world/land/settlement.ts'
import {bagLook} from '../../../src/render/hud/bag-look.ts'
const look=document.createElement('style');look.textContent=bagLook;document.head.append(look)
const home=settlement(null);home.miles=1000
let active=0,saves=0
const menu=tailorMenu(null,()=>active,home,()=>{saves++;document.body.dataset.saves=String(saves);document.body.dataset.miles=String(home.miles)},()=>{})
document.querySelector<HTMLButtonElement>('#shop')!.onclick=()=>menu.show()
document.querySelector<HTMLButtonElement>('#closet')!.onclick=()=>menu.show(true)
document.querySelector<HTMLButtonElement>('#owner')!.onclick=()=>{active=1-active;document.body.dataset.owner=String(active)}
document.body.dataset.miles=String(home.miles);document.body.dataset.saves='0';document.body.dataset.owner='0'
document.body.dataset.ready='1'
