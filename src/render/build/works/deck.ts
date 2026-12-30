import * as T from 'three'
import {railJoiner,hoop,panes,turned} from '../../island-rail/parts.ts'
import {deckShape} from '../../../world/build/works.ts'

const boards=[0xd9a56e,0xcf9a63,0xe2b27c,0xc99159],post=0xa8754a,beam=0x8a5c3c,rope=0xf0dfb8,white=0xfff6e4
// The bed under the end lies at most some seven metres down; every pile runs on
// into it, so the deck stands on something wherever it is built.
export function deckModel(deep=-8.5){
 const k=railJoiner(911),{walk,stage,rail}=deckShape,glow=panes(),root=new T.Group()
 const planks=(from:number,to:number,w:number)=>{const n=Math.round((to-from)/.3),d=(to-from)/n;for(let i=0;i<n;i++)k.box(boards[(i*3+Math.floor(k.roll()*2))%4]!,(k.roll()-.5)*.03,-.045,from+(i+.5)*d,w+.02+k.roll()*.06,.09,d-.025,undefined,.05)}
 planks(walk.from,walk.to,walk.w);planks(stage.from,stage.to,stage.w)
 for(const s of [-1,1]){
  k.box(beam,s*.8,-.17,(walk.from+walk.to)/2,.14,.18,walk.to-walk.from-.1)
  k.box(beam,s*1.95,-.17,(stage.from+stage.to)/2,.14,.18,stage.to-stage.from-.1)
 }
 for(const z of [stage.from+.25,(stage.from+stage.to)/2,stage.to-.25])k.box(beam,0,-.29,z,stage.w-.1,.12,.16)
 for(const z of [-3.9,-2.2,-.5])k.box(beam,0,-.29,z,walk.w-.1,.12,.16)
 const pile=(x:number,z:number,top:number,r=.1)=>{k.pole(post,x,(top+deep)/2,z,r,top-deep,undefined,.06);if(top>.3){k.pole(white,x,top-.09,z,r+.014,.1);k.pole(beam,x,top+.015,z,r+.02,.05)}}
 for(const s of [-1,1]){
  const e=s*(walk.w/2-.08),o=s*(stage.w/2-.08)
  for(const z of [-2.2,-.5,stage.from+.07])pile(e,z,rail+.12)
  pile(e,-3.9,-.05)
  for(const z of [stage.from+.07,2.9,stage.to-.12])pile(o,z,rail+.12,z>4?.12:.1)
  // Rope slung from post to post, resting low between them.
  const sling=(x0:number,z0:number,x1:number,z1:number)=>{for(const h of [rail,rail*.52])k.tube(rope,.032,Array.from({length:7},(_,i):[number,number,number]=>{const t=i/6;return [x0+(x1-x0)*t,h-.16*Math.sin(Math.PI*t)*.7,z0+(z1-z0)*t]}),5)}
  sling(e,-2.2,e,-.5);sling(e,-.5,e,stage.from+.07);sling(e,stage.from+.07,o,stage.from+.07);sling(o,stage.from+.07,o,2.9);sling(o,2.9,o,stage.to-.12)
  // A low curb at the open end, to rest a foot on.
  k.box(white,s*1.05,.05,stage.to-.07,1.9,.1,.12)
 }
 pile(0,stage.to-.25,-.05)
 // A lantern on each outer corner post.
 for(const s of [-1,1]){
  const x=s*(stage.w/2-.08),z=stage.to-.12,y=rail+.16
  k.box(beam,x,y+.02,z,.24,.05,.24);k.cone(0x33505e,x,y+.38,z,.2,.16);k.ball(0xe8b14a,x,y+.48,z,.035)
  for(const a of [-1,1])for(const b of [-1,1])k.box(0x4c5a66,x+a*.09,y+.17,z+b*.09,.022,.27,.022)
  glow.box(x,y+.16,z,.13,.2,.13)
 }
 // Life ring on the seaward rail post, tackle box, bucket and a coil of rope.
 const rx=-(stage.w/2-.2)
 hoop(k,0xfff6e4,rx,.46,2.9,.2,.062,{ry:Math.PI/2});for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;k.within(rx,.46+.2*Math.sin(a),2.9+.2*Math.cos(a),{rx:-a},()=>k.box(0xe8614d,0,0,0,.14,.15,.11))}
 k.pole(beam,rx-.07,.46,2.9,.03,.12,{rz:Math.PI/2})
 turned(k,0x7fb0c4,1.92,0,1.62,[[0,0],[.14,0],[.18,.3],[.195,.31],[.17,.31],[.14,.25],[0,.25]],14);hoop(k,0x4c5a66,1.92,.3,1.62,.18,.012,{rx:.5},Math.PI)
 k.ball(0x8ec3d8,1.92,.27,1.62,.11,.05,.05,{rz:.5});k.cone(0x8ec3d8,1.84,.33,1.62,.05,.1,{rz:-.9})
 k.box(0xe8614d,1.95,.13,2.1,.24,.24,.4);k.box(0xfff0d2,1.95,.265,2.1,.26,.05,.42);k.box(0x4c5a66,1.95,.33,2.1,.03,.03,.18)
 for(let j=0;j<3;j++)hoop(k,j%2?0xe5d0a2:rope,-1.88,.035+j*.055,1.68,.17-.012*j,.032,{rx:Math.PI/2})
 root.add(k.bake('isle-work-deck'));glow.light(root,0xffdf9c,.08,1.2)
 return root
}
