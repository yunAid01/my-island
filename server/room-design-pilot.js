import {validProfile} from './profile-state.js'
import {isPilotWorld,validWorldSeat} from './world-membership.js'
const seat=n=>Number.isInteger(n)&&n>=0&&n<4
// Not an API endpoint. The caller must derive identity from gameIdentity and
// supply a verified consent policy and world-scoped row reader. No defaults
// that accidentally authorize public inspection or use hosted data.
export async function roomDesignFor(identity,owner,permit,read){
 if(!identity||!seat(identity.player)||!seat(owner)||typeof permit!=='function'||typeof read!=='function')return null
 const {member,player}=identity,world=member?.world??'kkuik'
 if(member&&(!isPilotWorld(world)||member.role!==player||!validWorldSeat(world,player)||!validWorldSeat(world,owner)))return null
 if(owner!==player&&!await permit({world,viewer:player,owner}))return null
 // A role 2/3 is a visitor archive, not an owner of the physical slot 0/1.
 const slot=owner%2,row=await read({world,slot,member,kind:owner<2?'owner':'visitor'})
 if(!row||!Number.isSafeInteger(row.revision)||row.revision<1||!validProfile(row.state,slot))return null
 const home=row.state.home,level=home.levels[slot]
 const rooms=Array.from({length:level+1},(_,room)=>({room,
  finish:home.roomFinishes?.[room]?{...home.roomFinishes[room]}:null,
  pieces:(home.furnitureRooms?.[slot+'.'+room]??[]).map(({index,x,z,turn})=>({index,x,z,turn}))}))
 return {world,owner,revision:row.revision,level,rooms}
}
