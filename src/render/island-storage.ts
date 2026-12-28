import {setWestStationLayout} from '../world/city.ts'
import type {Avatar} from '../world/avatar.ts'
import type {Hair} from '../world/hair.ts'
import {chooseYards} from '../world/yard.ts'
import {selectHillHamlet,type HillHamletMode} from '../world/residents/club/hill-hamlet.ts'
// Legacy and new-world caches must never share profile or room keys.
export const worldNames:string[]=['윤꾸익','박꾸익','효선','혜린']
let prefix='',guest=false,offset=0
let world='kkuik'
let session:Map<string,string>|undefined
export function selectGuestStorage(role:number,id='kkuik',layout=''){
 session=undefined
 const local=typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)
 const requested=local&&role===-1?new URLSearchParams(location.search).get('hillHamlet'):null
 const pilotMode:HillHamletMode=requested==='4'?4:requested==='5'?5:0
 const live=id==='kkuik'&&Number.isInteger(role)&&role>=0&&role<=3&&layout==='legacy-4'
 selectHillHamlet(live?4:pilotMode)
 setWestStationLayout(live||pilotMode!==0)
 guest=role===2||role===3
 offset=guest?2:0
 chooseYards(guest)
 world=id==='gang-park-park-min'||id==='hyoseon-hyerin'?id:'kkuik'
 const names=world==='gang-park-park-min'?['강','박 1','박 2','민']:world==='hyoseon-hyerin'?['효선','혜린','박']:['윤꾸익','박꾸익','효선','혜린']
 worldNames.splice(0,worldNames.length,...names)
 prefix=pilotMode?'kkuik.pilot.hill-hamlet.'+pilotMode+'.':world!=='kkuik'?'kkuik.world.'+world+'.seat.'+role+'.':guest?'kkuik.visitor.'+role+'.':''
}
export function selectLocalAccount(role:number,id:string,capacity:number,look:{avatar?:Avatar,hair?:Hair}={}){
 if(location.hostname!=='127.0.0.1')throw Error('Local only')
 selectGuestStorage(role)
 world=id;offset=role-role%2
 worldNames.splice(0,worldNames.length,...Array.from({length:capacity},(_,i)=>'주민 '+(i+1)))
 prefix='kkuik.synthetic.'+world+'.seat.'+role+'.'
 // Never seed an account character from a previous browser login or
 // persist a temporary choice in a shared legacy or guest cache.
 session=new Map()
 if(look.avatar)session.set('kkuik.avatar.v1.'+role%2,look.avatar)
 if(look.hair)session.set('kkuik.hair.v1.'+role%2,JSON.stringify({[look.avatar??'default']:look.hair}))
}
export const storageKey=(key:string)=>prefix+key
export const guestStorage=()=>guest
export const selectedWorld=()=>world
export const islandStorage={
 getItem(key:string){return session?session.get(key)??null:localStorage.getItem(prefix+key)},
 setItem(key:string,value:string){if(session)session.set(key,value);else localStorage.setItem(prefix+key,value)}
}
export function seatNames():readonly [string,string]{
 return [worldNames[offset]??'친구',worldNames[offset+1]??'친구']
}
export function seatRole(seat:number){
 return offset+seat
}
// An admission role is not a physical lot. Local account worlds must never
// select a legacy house until a verified ownership projection is provided.
export const legacyHouseRole=(seat:number)=>world==='kkuik'||world==='gang-park-park-min'||world==='hyoseon-hyerin'?seatRole(seat):-1
