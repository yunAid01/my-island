import {isSeat} from '../homes/house-lots.ts'
import {validRound,type Invitation,type Search,type Hiding} from './hide-seek.ts'
import type {Pose} from '../talk/pair.ts'
import {ownerOf,petAt,emptyHands,validRecall,type Dash,type Recall} from './pet-dash.ts'
import {validHammer} from '../monsters/hammer-kinds.ts'
import {validLure,type Lure} from './pet-lure.ts'
export type Game=Dash|Recall|Invitation|Search|Hiding|Lure
const validPower=(n:number)=>Number.isInteger(n)&&n>0&&n<=100
function validGame(p:Pose){
 const g=p.game
 if(!g||typeof g!=='object'||p.zone!=='home')return false
 if(g.kind==='dash'||g.kind==='recall'){
  if(!Number.isSafeInteger(g.until)||g.until<=0||p.hammerOff)return false
  return g.kind==='recall'?validRecall(g,p.role):
   (Object.keys(g).length===3&&g.scoop===undefined||Object.keys(g).length===4&&g.scoop===true)&&!!petAt(g.slot)&&ownerOf(g.slot)!==p.role&&emptyHands(p)
 }
 if(g.kind==='lure')return validLure(g,p)
 return validRound(g,p.role)
}
function targeted(p:Pose){
 return p.hammerTarget!==undefined&&isSeat(p.hammerTarget)&&p.hammerTarget!==p.role&&
  p.action==='hammer'&&p.zone!=='travel'&&p.zone!=='room'&&!p.hammerOff
}
export function publicGame(p:Pose){
 return {
  ...(p.hammerOff===true?{hammerOff:true as const}:{}),
  ...(targeted(p)?{hammerTarget:p.hammerTarget,...(p.hammerPower&&validPower(p.hammerPower)?{hammerPower:p.hammerPower}:{}),...(validHammer(p.hammerKind)?{hammerKind:p.hammerKind}:{})}:{}),
  ...(validGame(p)?{game:{...p.game!}}:{})
 }
}
export function validPlay(p:Pose){
 if(p.hammerOff!==undefined&&(p.hammerOff!==true||p.action==='hammer'))return false
 if(p.hammerPower!==undefined&&(p.hammerTarget===undefined||!validPower(p.hammerPower)))return false
 if(p.hammerKind!==undefined&&(p.hammerTarget===undefined||!validHammer(p.hammerKind)))return false
 return (p.hammerTarget===undefined||targeted(p))&&(p.game===undefined||validGame(p))
}
