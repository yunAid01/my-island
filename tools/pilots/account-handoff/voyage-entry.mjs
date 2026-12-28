import {localMain as start} from '../../../src/app/session/account-main-local.ts'
import {pass} from '../../../server/account-movement/ground.mjs'
import {voyagePath,encounter} from './voyage-path.mjs'
import {controlSeat,plannedInputs} from './lean-voyage.mjs'
export function localMain(parent,ticket,release,display,row,game){
 const route=LOCAL_ROUTES?plannedInputs(LOCAL_ROUTES):voyagePath
 const entry=LOCAL_ROUTES&&ticket.role!==0?controlSeat(encounter):game
 return start(parent,ticket,release,display,row,entry,{route,pass,slot:encounter.slot,hp:encounter.hp})
}
