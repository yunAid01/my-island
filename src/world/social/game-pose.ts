import {validRound,type Invitation,type Search,type Hiding} from './hide-seek.ts'
import type {Pose} from '../pair.ts'
import {ownerOf,petAt,type Dash,type Recall} from './pet-dash.ts'
export type Game=Dash|Recall|Invitation|Search|Hiding
const validPower=(n:number)=>Number.isInteger(n)&&n>0&&n<=100
const seat=(n:number)=>Number.isInteger(n)&&n>=0&&n<4
function validGame(p:Pose){
 const g=p.game
 if(!g||typeof g!=='object'||p.zone!=='home')return false
 if(g.kind==='dash'||g.kind==='recall'){
  if(!Number.isSafeInteger(g.until)||g.until<=0||p.hammerOff)return false
  return g.kind==='recall'?Object.keys(g).length===2:
   Object.keys(g).length===3&&!!petAt(g.slot)&&ownerOf(g.slot)!==p.role
 }
 return validRound(g,p.role)
}
function targeted(p:Pose){
 return p.hammerTarget!==undefined&&seat(p.hammerTarget)&&p.hammerTarget!==p.role&&
  p.action==='hammer'&&p.zone!=='travel'&&p.zone!=='room'&&!p.hammerOff
}
export function publicGame(p:Pose){
 return {
  ...(p.hammerOff===true?{hammerOff:true as const}:{}),
  ...(targeted(p)?{hammerTarget:p.hammerTarget,...(p.hammerPower&&validPower(p.hammerPower)?{hammerPower:p.hammerPower}:{})}:{}),
  ...(validGame(p)?{game:{...p.game!}}:{})
 }
}
export function validPlay(p:Pose){
 if(p.hammerOff!==undefined&&(p.hammerOff!==true||p.action==='hammer'))return false
 if(p.hammerPower!==undefined&&(p.hammerTarget===undefined||!validPower(p.hammerPower)))return false
 return (p.hammerTarget===undefined||targeted(p))&&(p.game===undefined||validGame(p))
}
