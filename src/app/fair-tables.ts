import {laterRoom} from './later-room.ts'
import type {fairTable} from '../render/fair/fair-table.ts'
import type {IslandPurse} from '../render/cards/rooms/card-purse.ts'

type Table=ReturnType<typeof fairTable>
// Every card and board game sits behind the fair's table, so they follow the
// island instead of holding it up.
export function fairTables(role:number|null,token:string,bank:IslandPurse,notice:(text:string)=>void):Table{
 const room=laterRoom<Table>(()=>import('../render/fair/fair-table.ts').then(m=>m.fairTable(role,token,bank)),notice)
 return {
  open:()=>room.use(table=>table.open()),
  async openCards(mode){room.use(table=>{void table.openCards(mode)})},
  tick:peers=>room.ready()?.tick(peers),
  packet:()=>room.ready()?.packet()
 }
}
