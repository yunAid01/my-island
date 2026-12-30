import type {TableView} from '../../world/fair/fair-table.ts'
import {turnCue,turnCueCss} from '../talk/turn-cue.ts'

export const fairTurnStyle='<style>.fa-play{position:relative}'+turnCueCss('.fa-play')+'</style>'
// The same call as at the card table: once per turn, after the last piece has
// come to rest.
export function fairTurn(host:HTMLElement,role:number|null,name:(v:TableView,i:number)=>string){
 const cue=turnCue(host);let told=-1,wait=0
 return (v:TableView)=>{
  const b=v.board!,turn=b.wins.length||b.pair.length===2?-1:b.turn,own=v.mode==='local'?turn!==v.bot:turn===role
  cue.mine(v.mine)
  if(b.wins.length){clearTimeout(wait);return cue.hush()}
  if(turn<0||turn===told||own&&!v.mine)return
  told=turn;clearTimeout(wait)
  const text=name(v,turn);wait=window.setTimeout(()=>{if(host.isConnected)cue.call(own&&(v.mode!=='local'||text==='나')?'내 차례!':text+' 차례',own)},own?60:900)
 }
}
