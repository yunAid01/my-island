// One save in the game, two documents in storage. The owner's list of what
// follows a person between worlds: own house and its islet, pets, clothes,
// miles, tools and quests. Everything not named here stays in its world.
import {initialAccountProfile} from '../account-profile-fields.js'
import {validProfile} from '../profile-state.js'
import {barrelKinds} from '../../src/world/gifts/gift-store.js'
export const startMiles=2000
const top=['wardrobe','petOutfits','boksul','tool','quests','daily','journey','yard']
const home=['miles','gear','axe','can','rodRack','fishingKit','watercraft','garage','relics','forged','petRack',
 'built','levels','furniture','furnitureRooms','roomFinishes','aquarium','caught','harvested']
const mineTools=['picks','pick','lamp'],emptyMine={ores:Array(6).fill(0),picks:[0],pick:0,lamp:false,veins:[],swings:0}
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(o,k)).map(k=>[k,o[k]]))
const omit=(o,keys)=>Object.fromEntries(Object.entries(o).filter(([k])=>!keys.includes(k)))
// The far shore of a home cape is within 52 m of its middle; the main island
// begins beyond that. Unplaced pieces and gift barrels travel with the owner.
// Only these two people have more than one world. Same middles as capes.ts.
export const isletMiddles=[{x:-145,z:100},{x:144,z:100}]
const onIslet=(slot,x,z)=>Math.hypot(x-isletMiddles[slot].x,z-isletMiddles[slot].z)<52
const travels=slot=>([kind,x,z])=>x===undefined||barrelKinds.includes(kind)||onIslet(slot,x,z)
// Bugs, flowers and mushrooms are counted in each world's own bag, so those
// errands are stored as "how much is still missing" instead of a bag total.
function held({insects,forage},{kind,topic}){
 return kind===4?topic<6?insects?.total[topic]??0:insects?.total.reduce((a,b)=>a+b,0)??0:kind===5?forage?.flower??0:kind===6?forage?.mushroom??0:0
}
const rebase=(quests,bag,sign)=>quests.map(q=>{const base=q.base+sign*held(bag,q);return {...q,base:sign>0?Math.max(0,base):base}})
export function splitSave(state){
 if(!validProfile(state,state?.role)||Object.hasOwn(state,'post'))return null
 const s=structuredClone(state),account={version:1,...pick(s,top),home:pick(s.home,home)},estate={version:1,...omit(s,[...top,'version','role','home']),home:omit(s.home,home)}
 if(account.quests)account.quests=rebase(account.quests,s.home,-1)
 if(s.home.decor){const mine=travels(s.role);account.home.decor=s.home.decor.filter(mine);estate.home.decor=s.home.decor.filter(d=>!mine(d))}
 if(s.home.mine){account.home.mine=pick(s.home.mine,mineTools);estate.home.mine=omit(s.home.mine,mineTools)}
 return {account,estate}
}
export function joinSave(docs,seat){
 const {account:a,estate:e}=structuredClone({account:docs.account.state,estate:docs.estate.state})
 if(a?.version!==1||e?.version!==1||!a.home||!e.home)return null
 const state={...e,...a,role:seat%2,home:{...e.home,...a.home}}
 if(a.home.decor||e.home.decor)state.home.decor=[...a.home.decor??[],...e.home.decor??[]]
 if(a.home.mine||e.home.mine)state.home.mine={...emptyMine,...e.home.mine,...a.home.mine}
 if(state.quests)state.quests=rebase(state.quests,state.home,1)
 return validProfile(state,seat%2)?state:null
}
// Clothes and pets come along from the old island. Everything else starts new.
export function firstAccount(seat,old){
 const p=initialAccountProfile(seat%2)
 p.home.miles=startMiles
 for(const k of ['wardrobe','petOutfits','boksul'])if(old&&Object.hasOwn(old,k))p[k]=structuredClone(old[k])
 if(old?.home&&Object.hasOwn(old.home,'petRack'))p.home.petRack=structuredClone(old.home.petRack)
 const parts=splitSave(p)
 if(!parts)throw Error('Invalid first save')
 return parts.account
}
export const firstEstate=seat=>splitSave(initialAccountProfile(seat%2)).estate
