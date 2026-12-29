import {laterRoom} from './later-room.ts'
import type {OfficeContext} from '../render/office/context.ts'

// The sheet is fetched just after the island, so the key answers at once.
export function officeDesk(ctx:OfficeContext,notice:(text:string)=>void){
 const room=laterRoom(()=>import('../render/office/index.ts').then(m=>m.office(ctx)),notice),button=document.getElementById('deskMode')
 if(button){button.hidden=false;button.onclick=()=>room.use(sheet=>sheet.open())}
 return (frame:()=>void)=>()=>{if(!room.ready()?.rest())frame()}
}
