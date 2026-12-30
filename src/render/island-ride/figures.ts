import * as T from 'three'
import type {CityId,HostId,Local} from '../../world/far-isles/locals.ts'
import {residents} from '../../world/residents/roster/neighbors.ts'
import {sister} from '../../world/residents/sister/day.ts'
import {cityFigure} from '../city/city-residents.ts'
import {walkingHosts} from '../residents/botta/botta.ts'
import {professorModel} from './life/professor.ts'
import {clubModel} from '../residents/club/model.ts'
import {heroModel} from '../residents/couple/couple.ts'
import {everydayAct} from '../residents/life/everyday-act.ts'
import {sisterModel} from '../residents/sister/model.ts'
import {neighborModel} from '../residents/visual/neighbor-model.ts'

/** One moment of somebody's day: how fast they go, and what they are up to. */
export type Moment={t:number,dt:number,speed:number,greet:boolean,speaking:boolean,run?:boolean}
export type Figure={root:T.Object3D,move:(m:Moment)=>void}
type Hosts=ReturnType<typeof walkingHosts>
function rigged(who:Local,seat:number):Figure{
 const {id}=who,hold=new T.Group()
 const rig=id==='professor'?professorModel(hold):id==='jiwon'||id==='yejin'?heroModel(hold,id):id==='jinju'?sisterModel(hold,sister)
  :id==='beomjin'||id==='taeyoung'||id==='seoyeon'?clubModel(hold,id):neighborModel(hold,residents.find(([look])=>look!.id===id)![0]!)
 return {root:rig.root,move({t,speed,greet,speaking,run}){
  const idle=speed<.05&&!speaking
  rig.animate(t,speed,greet&&idle,speaking)
  if(speaking)everydayAct(rig,'talk',t,seat,false)
  else if((run||who.act==='run')&&speed>.05)everydayAct(rig,'run',t,seat,false)
  else if(who.act==='nap'&&idle&&!greet)rig.lounge(true,t)
  else if(idle&&!greet&&t%26>12)everydayAct(rig,who.act==='run'?'stretch':who.act,t,seat,false)
 }}
}
// The park hosts swing their legs from the hip, in step with the ground they cover.
function strolling({root,body,legs,emote}:Hosts[number],seat:number):Figure{
 let far=0,pace=0
 return {root,move({t,dt,speed,greet,speaking}){
  far+=speed*dt;pace+=(Math.min(1,speed)-pace)*(1-Math.exp(-dt*9))
  const phase=far*5.79,glad=speaking||greet?1:0
  body.position.y=.025*pace*Math.sin(phase)**2+.035*glad*Math.abs(Math.sin(t*6))
  body.rotation.z=.046*pace*Math.cos(phase)+.07*glad*Math.sin(5*t);body.rotation.x=speaking?.06*Math.sin(t*4):.014*Math.sin(t*1.7+seat)
  legs.forEach((leg,i)=>{const s=i?1:-1;leg.rotation.x=.456*s*Math.sin(phase)*pace;leg.position.y=.442+.094*Math.max(0,s*Math.cos(phase))*pace})
  emote(greet||speaking&&Math.sin(t*3)>-.4)
 }}
}
function citizen(id:CityId,seat:number):Figure{
 const {root,head,neck}=cityFigure(id)
 return {root,move({t,speed,greet,speaking}){
  const busy=speaking||greet
  head.position.y=neck+.02*Math.sin(t*2.2+seat)+(busy?.025*Math.abs(Math.sin(t*7)):0)
  head.rotation.set(speaking?.07*Math.sin(t*6):0,busy?0:.3*Math.sin(t*.5+seat),.06*Math.sin(t*(busy?4:1.3)+seat*2))
  root.children[0]!.rotation.z=speed>.05?.05*Math.sin(t*7):0
 }}
}
const city=(id:string):id is CityId=>['station','market','garden','seaside','archive','barber'].includes(id)
const host=(id:string):id is HostId=>id.startsWith('host-')
/** Builds people as they come into view. The four hosts are drawn from one set of faces. */
export function figures(){
 let hosts:Hosts|undefined
 return (who:Local,seat:number):Figure=>{
  if(host(who.id)){hosts??=walkingHosts(new T.Scene());return strolling(hosts[+who.id.slice(5)]!,seat)}
  return city(who.id)?citizen(who.id,seat):rigged(who,seat)
 }
}
