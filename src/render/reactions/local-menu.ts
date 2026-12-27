import type * as T from 'three'
import {emotions,emotionLabel} from '../../world/reactions/reaction.ts'
import {startLocalReaction,supportsLocalReaction} from './local-reaction.ts'
// Local display only. No broadcast, save, or changes to game action packets.
export function localReactionMenu(parent:HTMLDialogElement,players:readonly {root:T.Object3D}[],active:()=>number,notice:(s:string)=>void){
 const dialog=document.createElement('dialog'),heading=document.createElement('h3'),row=document.createElement('section'),note=document.createElement('p'),style=document.createElement('style')
 dialog.id='local-emotion-pilot';heading.id='emotion-heading';heading.textContent='표정 (내 화면)'
 dialog.setAttribute('aria-labelledby',heading.id);note.textContent='다른 플레이어에게는 아직 보이지 않아요.'
 style.textContent='#local-emotion-pilot{box-sizing:border-box;width:min(340px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;text-align:center}#local-emotion-pilot section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:12px 0}#local-emotion-pilot section button{min-height:44px;padding:8px}#local-emotion-pilot p{font-size:13px;margin:8px 0 0}'
 const close=document.createElement('button');close.textContent='닫기';close.onclick=()=>dialog.close()
 for(const kind of emotions){
  const b=document.createElement('button');b.type='button';b.textContent=emotionLabel[kind]
  b.onclick=()=>{dialog.close();const p=players[active()];if(!p||!startLocalReaction(p.root,kind))notice('이 캐릭터의 개별 표정은 아직 준비 중이에요.')}
  row.append(b)
 }
 dialog.append(style,heading,note,row,close);document.body.append(dialog)
 const trigger=document.createElement('button');trigger.type='button';trigger.id='emoteEntry';trigger.textContent='표정';trigger.setAttribute('aria-label','표정 (내 화면)')
 const available=()=>{const p=players[active()];return !!p&&supportsLocalReaction(p.root)}
 trigger.onclick=()=>{if(!available()){trigger.hidden=true;return}parent.close();dialog.showModal()}
 parent.querySelector('.friends')?.append(trigger)
 return {open:()=>dialog.open,close:()=>dialog.close(),sync:()=>{trigger.hidden=!available()}}
}
