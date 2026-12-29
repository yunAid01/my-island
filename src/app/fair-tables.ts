import {laterRoom} from './later-room.ts'
import type {fairTable} from '../render/fair-table.ts'

type Table=ReturnType<typeof fairTable>
// Every card and board game sits behind the fair's table, so they follow the
// island instead of holding it up.
export function fairTables(role:number|null,token:string,notice:(text:string)=>void):Table{
 const room=laterRoom<Table>(()=>import('../render/fair-table.ts').then(m=>m.fairTable(role,token)),notice)
 return {
  open:()=>room.use(table=>table.open()),
  tick:peers=>room.ready()?.tick(peers),
  packet:()=>room.ready()?.packet()
 }
}
