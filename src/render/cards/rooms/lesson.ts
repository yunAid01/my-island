import {cardGuide,teachers} from '../../../world/cards/rooms/card-guide.ts'
import type {OnlineMode} from '../../../world/cards/rooms/private-game.ts'
import {teacherFace} from './teacher-faces.ts'

export const lessonCss=(at:string)=>`
${at} .cl{display:grid;gap:8px;margin:0;padding:0;list-style:none}
${at} .cl li{display:flex;align-items:flex-end;gap:8px}
${at} .cl li.right{flex-direction:row-reverse}
${at} .cl figure{margin:0;flex:0 0 54px;text-align:center;font-size:11px;color:#8a6450;line-height:1.3}
${at} .cl img{width:54px;height:54px;border-radius:50%;display:block;background:#bfe6d6;box-shadow:0 2px 0 #8dc1ab}
${at} .cl .right img{background:#ffd9ae;box-shadow:0 2px 0 #dda96c}
${at} .cl p{margin:0 0 6px;padding:9px 13px;border-radius:16px 16px 16px 4px;background:#fffdf4;color:#5b4033;box-shadow:0 2px 0 #dccda9;font-size:14px;line-height:1.45;word-break:keep-all;text-align:left}
${at} .cl .right p{border-radius:16px 16px 4px 16px;background:#eef7e2;box-shadow:0 2px 0 #c5d8b0}`
export function lesson(mode:OnlineMode){
 const list=document.createElement('ul');list.className='cl'
 for(const [who,text] of cardGuide[mode]){
  const li=document.createElement('li'),fig=document.createElement('figure'),img=document.createElement('img'),p=document.createElement('p')
  if(who==='spoon')li.className='right'
  img.src=teacherFace(who);img.alt='';fig.append(img,teachers[who]);p.textContent=text;li.append(fig,p);list.append(li)
 }
 return list
}
