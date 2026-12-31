import type {Region} from '../../land/terrain.ts'
import {eased} from '../../smooth.ts'
import {hold,leap,lift,sit,type Move} from './moves.ts'

const {sin,cos,PI,max,abs}=Math
// 보리 stands tall for a salute, but the paw never reaches the cap.
const salute:Move={length:5.6,pose(p,s){
 const k=hold(s,0,.5,5.6),up=hold(s,.6,.35,4),reach=hold(s,1.3,.25,2.1)+hold(s,2.4,.25,3.3)
 sit(p,k)
 lift(p,1,up,.1,.42+.1*reach+.015*reach*sin(s*34),.12,-1.5)
 p.nose-=.07*reach;p.lean+=.07*reach
 // Gives up and waves instead.
 const wave=hold(s,3.9,.3,5.2)
 lift(p,1,wave,.1+.05*sin(s*13),.36,.14)
 p.shut=hold(s,3.5,.12,4)
}}
// 숯냥 finds the planks hot underfoot.
const hotPaws:Move={length:4.6,pose(p,s){
 const k=hold(s,.2,.2,3.4),beat=sin(s*15)
 for(const [i,q] of p.paws.entries())q.y+=.17*k*max(0,(i===0||i===3?1:-1)*beat)
 p.lean+=.06*k*beat;p.ear-=.2*k;p.tailX+=.25*k*sin(s*15);p.squash-=.04*k
 // Then shakes the sore front paw.
 const cool=hold(s,3.3,.2,4.6,.3)
 lift(p,1,cool,.03*sin(s*30),.2,.14,-.8)
}}
// 눈송 shivers into a ball and shakes the snow off.
const shiver:Move={length:5.4,pose(p,s){
 const cold=hold(s,0,.5,3.3,.3),off=hold(s,3.4,.12,5,.8)
 p.squash+=.07*cold;p.lean+=.022*cold*sin(s*44)+.18*off*sin(s*29)
 p.ear+=.35*cold+.4*off*sin(s*29+1);p.shut=max(hold(s,1.1,.2,2.6),off)
 p.tailZ-=1.25*cold;p.tailY-=1.4*cold
 for(const [i,q] of p.paws.entries())q.z+=(i<2?-.12:.08)*cold
}}
// 구름 bats at a tuft of cloud that keeps drifting back.
const cloudTuft:Move={length:8,pose(p,s){
 const k=hold(s,0,.6,8),x=.3*sin(s*1.55),swat=max(0,sin(s*3.1+.6))**3*hold(s,1.3,.3,6.7)
 sit(p,k)
 const i=x>0?1:0
 lift(p,i,swat,-.02,.34,.24)
 p.look+=.9*x*k;p.nose-=.08*k
 Object.assign(p.toy,{kind:'tuft',x,y:.92+.07*sin(s*2.3)+.14*swat,z:1.12+.05*swat,size:hold(s,.3,.8,7.6)})
}}
// 귤이 follows a butterfly until it settles on the nose.
const butterfly:Move={length:9.5,pose(p,s){
 const k=hold(s,0,.5,9.5),land=eased((s-4.6)/1.1),away=eased((s-7.4)/1.6),far=(1-eased(s/1.6))+away
 const x=(1-land)*.55*sin(s*1.8)+1.1*away,y=(1-land)*(1.12+.12*sin(s*4.1))+land*.71+1.2*far
 const z=(1-land)*1.15+land*.865+.3*away
 p.look+=k*max(-.5,Math.min(.5,x*.75));p.nose-=.16*k*(1-land)+.12*away*k
 // Holds quite still, then a twitch and a sneeze send it off.
 p.ear+=.4*land*(1-away)*max(0,sin(s*9))**6
 const sneeze=hold(s,7.05,.18,7.75,.3);p.nose+=.24*sneeze-.12*hold(s,6.6,.35,7.1,.1);p.shut=sneeze
 lift(p,1,hold(s,2.4,.25,3.1)+hold(s,3.6,.25,4.3),-.02,.36,.24)
 Object.assign(p.toy,{kind:'butterfly',x,y,z,size:hold(s,0,.5,9.4,.6)})
}}
// 물방 blows a bubble and pops it with a paw.
const popBubble:Move={length:6,pose(p,s){
 const k=hold(s,0,.6,6),blow=eased((s-.7)/1.5),rise=max(0,s-2.3),hit=hold(s,3.6,.25,4.5)
 sit(p,k)
 lift(p,0,hit,-.12,.36,.24)
 p.nose-=.07*hold(s,2.3,.5,4);p.squash+=.05*hold(s,.3,.4,2,.8)
 p.shut=hold(s,3.84,.06,4.35)
 Object.assign(p.toy,{kind:'bubble',x:.02+.05*sin(rise*2.2)*Math.min(1,rise),y:.8+.13*rise,z:1+.12*blow+.08*rise,size:s<3.88?.17*blow:0})
}}
// 모래 melts in the heat.
const melt:Move={length:10,pose(p,s){
 const k=hold(s,0,2.2,10,1),pant=hold(s,2,.5,9)
 p.squash+=.24*k+.012*pant*sin(s*9);p.shut=hold(s,2.4,.5,8.6);p.ear+=.4*k
 p.tailZ-=1.25*k;p.tailY+=.35*k+.2*pant*sin(s*1.6)
 for(const [i,q] of p.paws.entries()){q.z+=(i<2?.12:-.14)*k;q.x+=(i%2?1:-1)*.13*k}
}}
// 달냥 floats up in a slow moon jump and turns once in the air.
const moonJump:Move={length:5.2,pose(p,s){
 const low=hold(s,0,.5,1.25,.15),fly=hold(s,1.15,.3,3.6,.3),land=hold(s,3.55,.08,4.3,.6)
 p.squash+=.14*low+.12*land-.04*fly;p.air+=leap(s,1.15,3.6,1.25)
 p.spin+=2*PI*eased((s-1.3)/2.1);p.ear-=.15*fly;p.tailX+=.3*fly*sin(s*3);p.shut=low>.9?1:0
 for(const [i,q] of p.paws.entries()){q.x+=(i%2?1:-1)*.07*fly;q.z+=(i<2?.09:-.09)*fly+.05*fly*sin(s*5+i)}
}}
// 도토 rolls an acorn from paw to paw.
const acorn:Move={length:8.6,pose(p,s){
 const k=hold(s,0,.5,8.6),game=hold(s,1.1,.4,7.2),x=.3*cos((s-1.1)*2.6)*game
 for(const i of [0,1] as const){
  const push=game*max(0,(i?1:-1)*cos((s-1.1)*2.6))**4
  p.paws[i].z+=.1*game+.06*push;p.paws[i].y+=.05*push;p.paws[i].x-=(i?1:-1)*(.12*push-.16*game)
 }
 p.nose+=.12*k;p.look+=.7*x;p.tailY+=.5*game*sin(s*2.6);p.lean-=.1*x*k
 p.ear+=.2*abs(x)
 // It comes out from under the chest and goes back there.
 Object.assign(p.toy,{kind:'acorn',x,y:.085,z:.45+.49*hold(s,.4,.7,8.2),size:hold(s,.2,.2,8.5)})
}}
/** The one trick only this island's cat knows. */
export const own:Readonly<Record<Region,Move>>={home:salute,lava:hotPaws,ice:shiver,sky:cloudTuft,amazon:butterfly,deep:popBubble,desert:melt,moon:moonJump,squirrel:acorn}
