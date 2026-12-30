import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {lathe} from '../plaza-gardens/plants.ts'

// Small animals of the aquarium hall: each has a body and a way to move.
export type Moving={root:T.Group,move:(t:number)=>void}
const soft=new Map<string,T.BufferGeometry>()
const kept=(key:string,make:()=>T.BufferGeometry)=>soft.get(key)??(soft.set(key,make()),soft.get(key)!)
export function jellyfish(parent:T.Object3D,color:number,size:number):Moving{
 const root=group(parent);root.scale.setScalar(size);root.name='jellyfish'
 const skin=new T.MeshPhysicalMaterial({color,emissive:color,emissiveIntensity:.55,transparent:true,opacity:.72,roughness:.2,side:T.DoubleSide,depthWrite:false}),core=new T.MeshStandardMaterial({color:0xffffff,emissive:color,emissiveIntensity:1.1,roughness:.4})
 const bell=new T.Mesh(kept('bell',()=>new T.LatheGeometry(([[0,.42],[.2,.39],[.38,.27],[.46,.08],[.47,-.05],[.42,-.1],[.36,-.04],[.3,.1],[.15,.22],[0,.25]] as const).map(([r,y])=>new T.Vector2(r,y)),28)),skin);bell.renderOrder=6
 // Four frilled arms move together, and the fine threads together.
 const heart=new T.Mesh(kept('heart',()=>mergeGeometries([0,1,2,3].map(i=>new T.SphereGeometry(.09,10,8).scale(1,.6,1).translate(.13*Math.cos(i*1.571),.16,.13*Math.sin(i*1.571))))),core)
 const arms=[true,false].map(wide=>new T.Mesh(kept('arms'+wide,()=>mergeGeometries(Array.from({length:wide?4:6},(_,i)=>{const a=i*(wide?1.571:1.047)+.4,r=wide?.13:.4;return new T.TubeGeometry(new T.CatmullRomCurve3([0,1,2,3,4,5].map(j=>new T.Vector3(.055*Math.sin(j*1.9+i),-j*(wide?.17:.24),.04*Math.cos(j*1.7+i)))),14,wide?.045:.014,6).rotateY(a).translate(r*Math.cos(a),-.02,r*Math.sin(a))}))),wide?skin:core))
 root.add(bell,heart,...arms)
 return {root,move(t){const p=Math.sin(t*2.1);bell.scale.set(1+.09*p,1-.1*p,1+.09*p);arms.forEach((m,i)=>{m.rotation.x=.16*Math.sin(t*1.6+i*.8);m.rotation.z=.13*Math.sin(t*1.3+i*1.1);m.scale.y=1+.09*Math.sin(t*2.1-1+i*.4)})}}
}
export function penguin(parent:T.Object3D,size:number):Moving{
 const root=group(parent),k=joiner(31),baby=size<.7,coat=baby?0xa9b7c9:0x34446b
 k.ball(coat,0,.3,0,.23,.3,.21);k.ball(0xffffff,0,.27,.06,.18,.24,.17);k.ball(coat,0,.66,0,.21,.2,.2);for(const e of [-1,1]){k.ball(0xffffff,e*.075,.67,.09,.1,.12,.12);k.ball(0x1c2236,e*.085,.7,.195,.026,.032,.02);k.ball(0xffb3ae,e*.135,.63,.16,.035,.025,.03);k.ball(0xf6a23c,e*.1,.02,.08,.09,.035,.13)}
 k.cone(0xf6a23c,0,.645,.235,.045,.11,{rx:Math.PI/2});if(!baby)k.ball(0xffd45c,0,.47,.13,.12,.05,.08)
 const body=k.bake('hall-penguin'),wings=[-1,1].map(e=>{const j=joiner(32);j.ball(coat,0,-.13,0,.05,.17,.09);const g=new T.Group();g.add(j.bake('flipper'));g.position.set(e*.22,.44,0);return g})
 const inner=group(root);inner.add(body,...wings);inner.scale.setScalar(size)
 return {root,move(t){inner.rotation.z=.13*Math.sin(t*4);inner.position.y=.02*Math.abs(Math.sin(t*4));wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.35+.25*Math.sin(t*4))})}}
}
export function seahorse(parent:T.Object3D,color:number,size:number):Moving{
 const root=group(parent),k=joiner(33);root.scale.setScalar(size)
 const line=[[0,.42,0],[-.06,.22,.02],[.02,0,.06],[.1,-.2,.02],[.04,-.4,-.03],[-.1,-.46,-.02],[-.13,-.35,0],[-.05,-.32,0]] as const;for(const [i,[x,y]] of line.entries()){const r=[.12,.14,.155,.12,.08,.055,.04,.03][i]!;k.ball(color,x,y,0,r);if(i<4)k.ball(0xfff0cf,x+.07,y,0,r*.75,r*.8,r*.8)}
 k.tube(color,.07,line.slice(2).map(([x,y])=>[x,y,0] as const),7);k.ball(color,.06,.52,0,.14,.13,.12);k.tube(color,.045,[[.14,.5,0],[.26,.46,0],[.33,.45,0]],6);k.ball(color,.34,.45,0,.055)
 for(const e of [-1,1]){k.ball(0xffffff,.11,.56,e*.085,.045);k.ball(0x231b2c,.13,.56,e*.115,.026);k.ball(0xff9fae,.15,.49,e*.09,.028)}for(let i=0;i<4;i++)k.cone(0xfff0cf,-.02+.05*i-.05,.68-.02*Math.abs(i-1),0,.03,.11)
 root.add(k.bake('seahorse'));const f=joiner(34);f.ball(0xfff0cf,-.1,0,0,.12,.13,.02);const fin=new T.Group();fin.add(f.bake('seahorse-fin'));fin.position.set(-.1,.1,0);root.add(fin)
 return {root,move(t){fin.rotation.y=.6*Math.sin(t*14);root.rotation.z=.08*Math.sin(t*1.1)}}
}
export function eel(parent:T.Object3D,i:number):Moving{
 const root=group(parent),k=joiner(35+i),c=[0xfff6e4,0xffc85a,0xfff6e4][i%3]!
 for(let j=0;j<8;j++){k.ball(c,.03*Math.sin(j*.7),j*.11,0,.06,.075,.06);if(j%2)k.ball([0xf08a4a,0xffffff,0x5a6f94][i%3]!,.03*Math.sin(j*.7),j*.11,0,.064,.03,.064)}
 k.ball(c,.04,.88,.04,.075,.07,.1);for(const e of [-1,1])k.ball(0x231b2c,.04+e*.045,.91,.1,.02)
 root.add(k.bake('garden-eel'));return {root,move(t){root.rotation.z=.16*Math.sin(t*1.1);root.rotation.x=.12*Math.sin(t*.8+1)}}
}
export function turtle(parent:T.Object3D,size=1):Moving{
 const root=group(parent),k=joiner(41);root.scale.setScalar(size)
 lathe(k,0x4f8f62,0,-.02,0,[[.6,0],[.58,.1],[.42,.27],[.2,.36],[0,.38]],24);lathe(k,0xf0e2b0,0,-.1,0,[[0,0],[.52,.02],[.6,.09]],24)
 for(let i=0;i<7;i++){const a=i*1.047,r=i<6?.34:0;k.ball(0x7cc37a,r*Math.cos(a),i<6?.24:.35,r*Math.sin(a),.16,.05,.16)}
 k.ball(0x8fcf86,0,.06,.74,.18,.16,.2);for(const e of [-1,1]){k.ball(0xffffff,e*.1,.12,.86,.05);k.ball(0x22303a,e*.115,.12,.9,.03);k.ball(0xffa9a0,e*.13,.04,.85,.035)}
 root.add(k.bake('sea-turtle'));const fins=[[-1,.4],[1,.4],[-1,-.45],[1,-.45]].map(([e,z],i)=>{const j=joiner(42+i);j.ball(0x8fcf86,e!*.32,0,-.08,i<2?.38:.2,.045,i<2?.16:.13,{ry:e!*.4});const g=new T.Group();g.add(j.bake('turtle-fin'));g.position.set(e!*.42,0,z!);root.add(g);return {g,e:e!}})
 return {root,move(t){fins.forEach(({g,e},i)=>{g.rotation.z=e*.5*Math.sin(t*1.9+(i>1?1:0))})}}
}
