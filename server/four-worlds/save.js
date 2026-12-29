// One save in the game, two documents in storage. The person's belongings, own
// house and decorations follow the account; fields, quests and shared things
// stay in each world.
import {initialAccountProfile,joinAccountProfile,splitAccountProfile} from '../account-profile-fields.js'
import {validProfile} from '../profile-state.js'
export const startMiles=2000
const house={home:['built','levels','furniture','furnitureRooms','roomFinishes','decor'],top:['yard','looks']}
function take(from,keys){
 const out={}
 for(const k of keys)if(Object.hasOwn(from,k)){out[k]=from[k];delete from[k]}
 return out
}
export function joinSave(docs,seat){
 if(!docs.account.state||!docs.estate.state)return null
 const {house:own,...assets}=docs.account.state,estate=docs.estate.state
 if(!own?.home||!own.top)return null
 return joinAccountProfile(assets,{...estate,...own.top,home:{...estate.home,...own.home}},seat%2)
}
export function splitSave(state){
 const parts=splitAccountProfile(state,state?.role)
 if(!parts)return null
 const own={home:take(parts.estate.home,house.home),top:take(parts.estate,house.top)}
 return {account:{...parts.assets,house:own},estate:parts.estate}
}
// Clothes and pets come along from the old island. Everything else starts new.
export function firstAccount(seat,old){
 const slot=seat%2,p=initialAccountProfile(slot)
 p.home.miles=startMiles
 for(const k of ['wardrobe','petOutfits','boksul'])if(old&&Object.hasOwn(old,k))p[k]=structuredClone(old[k])
 if(old?.home&&Object.hasOwn(old.home,'petRack'))p.home.petRack=structuredClone(old.home.petRack)
 if(!validProfile(p,slot))throw Error('Invalid first save')
 return splitSave(p).account
}
export const firstEstate=seat=>splitSave(initialAccountProfile(seat%2)).estate
