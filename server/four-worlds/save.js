// One save in the game, two documents in storage: what the person owns goes
// with the account, what stands on the ground stays in that world.
import {initialAccountProfile,joinAccountProfile,splitAccountProfile} from '../account-profile-fields.js'
import {validProfile} from '../profile-state.js'
export const startMiles=2000
export function joinSave(docs,seat){
 if(!docs.account.state||!docs.estate.state)return null
 return joinAccountProfile(docs.account.state,docs.estate.state,seat%2)
}
export function splitSave(state){
 const parts=splitAccountProfile(state,state?.role)
 return parts&&{account:parts.assets,estate:parts.estate}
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
