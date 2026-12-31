import {memberToken} from '../../render/hud/session-over.ts'
import type {BugBox} from './sheet.ts'

// "버그 신고" in the menu drawer. The sheet itself loads when first opened.
export function bugButton(o:{token:string,where:()=>string,reset:()=>void,notice:(text:string)=>void}){
 if(!memberToken(o.token))return
 const button=document.createElement('button')
 button.id='bugReport';button.type='button';button.textContent='버그 신고';button.setAttribute('aria-haspopup','dialog')
 let sheet:Promise<BugBox>|undefined
 button.onclick=()=>{
  o.reset()
  sheet??=import('./sheet.ts').then(m=>m.bugBox(o))
  sheet.then(box=>box.show(),()=>{sheet=undefined;o.notice('신고 창을 열지 못했어. 잠시 뒤에 다시 눌러 줘.')})
 }
 document.getElementById('leftHUD')!.append(button)
}
