import {laterRoom} from './later-room.ts'
import type {OfficeContext} from '../render/office/context.ts'

// Left out of the game for now (owner's choice for the 2026-12-29 releases): no button,
// no key, nothing fetched. Checks open it on this computer with ?office=1.
const wanted=()=>['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('office')==='1'

// The sheet is fetched just after the island, so the key answers at once.
export function officeDesk(ctx:OfficeContext,notice:(text:string)=>void){
 if(!wanted())return (frame:()=>void)=>frame
 const room=laterRoom(()=>import('../render/office/index.ts').then(m=>m.office(ctx)),notice),button=document.getElementById('deskMode')
 if(button){button.hidden=false;button.onclick=()=>room.use(sheet=>sheet.open())}
 return (frame:()=>void)=>()=>{if(!room.ready()?.rest())frame()}
}
