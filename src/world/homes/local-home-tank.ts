import {restore,type Journal} from '../fishing/catalog/fishing.ts'
import {transferTank,validTankFor} from './home-tank.ts'
export type LocalTankState={fish:Journal,homeTank:string[]}
// The offline pilot has a new isolated key. One atomic write stores the journal
// and tank together, so reloading cannot duplicate or lose a fish mid-transfer.
export function localTankJournal(storage:Pick<Storage,'getItem'|'setItem'>,seat:number,legacyKey:string){
 const key='kkuik.pilot.personal-tank.v1.'+seat
 function read():LocalTankState{
  const raw=storage.getItem(key)
  if(raw===null)return {fish:restore(storage.getItem(legacyKey)),homeTank:[]}
  const v=JSON.parse(raw),fish=restore(JSON.stringify(v.fish))
  if(v.version!==1||!validTankFor(v.homeTank,fish))throw Error('Invalid local tank journal')
  return {fish,homeTank:[...v.homeTank]}
 }
 function save(s:LocalTankState){
  try{
   if(!validTankFor(s.homeTank,s.fish))return false
   if(storage.getItem(key)!==null)read() // Never overwrite an invalid saved envelope.
   storage.setItem(key,JSON.stringify({version:1,...s}));return true
  }catch{return false}
 }
 function transfer(s:LocalTankState,action:'deposit'|'retrieve',name:string){
  const next={fish:JSON.parse(JSON.stringify(s.fish)) as Journal,homeTank:[...s.homeTank]}
  return transferTank(next,action,name)&&save(next)?next:null
 }
 return {key,read,save,transfer}
}
