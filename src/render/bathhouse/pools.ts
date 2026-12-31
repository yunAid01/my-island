import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {footBath,islet,rockBaths,tub,tubs,type RockBath} from '../../world/bathhouse/site.ts'
import {hoop,type Panes} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {boulder,cane,cedar,cedarLight,cypress,river,turned} from './kit.ts'
import {lamp} from './lamp.ts'

const oval=(k:Joiner,c:number,x:number,z:number,w:number,d:number,rows:readonly (readonly [number,number])[])=>{
 const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(1+r/Math.min(w,d),y)),40);g.scale(w,1,d);k.put(g,c,x,0,z,undefined,.03);g.dispose()
}
/** Every sheet of water in one draw. */
export function water(root:T.Group,round:readonly (readonly [x:number,y:number,z:number,w:number,d:number])[],[x,y,z,w,d]:readonly [number,number,number,number,number]){
 const sheets=round.map(([x,y,z,w,d])=>new T.CircleGeometry(1,40).rotateX(-Math.PI/2).scale(w,1,d).translate(x,y,z) as T.BufferGeometry)
 sheets.push(new T.PlaneGeometry(w*2,d*2).rotateX(-Math.PI/2).translate(x,y,z))
 const m=new T.Mesh(mergeGeometries(sheets),new T.MeshStandardMaterial({name:'bath-water',color:0x86d6cd,roughness:.72,transparent:true,opacity:.74,depthWrite:false}))
 for(const g of sheets)g.dispose()
 m.name='bath-water';m.renderOrder=2;root.add(m)
}
const leaves=[0xe0673a,0xc8433a,0xf0a04a]
export function rocks(k:Joiner,b:RockBath){
 const {x,z,w,d,rim}=b,round=Math.PI*(3*(w+d)-Math.sqrt((3*w+d)*(w+3*d)))
 // Bed of dressed stone, a ledge to sit on, and boulders set shoulder to shoulder over the edge.
 oval(k,0x8f8b83,x,z,w,d,[[-.05,-.1],[0,.1],[-.12,rim-.16],[-.55,rim-.16],[-.6,.14],[-1.5,.14],[-1.55,.03],[-Math.min(w,d),.03]])
 // Even steps along the rim, however long the oval is.
 const stones=(n:number,put:(s:number,c:number,i:number)=>void)=>{
  let far=0,i=0;const step=round/n,at=(a:number)=>[w*Math.sin(a),d*Math.cos(a)] as const
  for(let a=0,[u,v]=at(0);i<n&&a<Math.PI*2;a+=.004){const [p,q]=at(a);far+=Math.hypot(p-u,q-v);u=p;v=q;if(far>=i*step)put(Math.sin(a),Math.cos(a),i++)}
 }
 stones(Math.round(round/.86),(s,c,i)=>{
  const size=(i%4===0?.56:.44)*(.9+.25*k.roll()),front=c>.2
  boulder(k,x+(w-.28)*s,front?.2:.26,z+(d-.28)*c,size,front?.33:.42+.12*k.roll(),size*.8,!front&&i%3===0)
 })
 stones(Math.round(round/1.05),(s,c)=>boulder(k,x+(w-.05)*s,.08,z+(d-.05)*c,.24+.1*k.roll(),.17))
 // The spring comes down from the sea side between three tall stones.
 const big=w>8?1.35:1,sx=x+.4
 for(const [u,v,s,h] of [[-.55,-.05,.62,.95],[.5,-.1,.7,1.2],[0,-.32,.6,1.42]] as const)boulder(k,sx+u*big,h*.45*big,z-d+.05+v,s*big,h*.62*big,s*.8,true)
 k.pole(cane[0],sx,1.2,z-d+.5,.075,1,{rx:Math.PI/2+.25});k.pole(0x8f9950,sx,1.08,z-d+.97,.082,.06,{rx:Math.PI/2+.25})
 k.tube(0xdaf5f2,.05,[[sx,1.06,z-d+1],[sx,.9,z-d+1.14],[sx,.6,z-d+1.2],[sx,b.water,z-d+1.21]],7)
 // Flat stones to step over the rim.
 for(const s of [-1,1])k.box(river[2],x+s*w*.62,.12,z+d*.82,.9,.24,.6,{ry:s*.35},.04)
}
export function great(k:Joiner,glow:Panes){
 const {x,z,r}=islet
 for(let i=0;i<9;i++){const a=i*2.4,q=r*.24*Math.sqrt(i);boulder(k,x+q*Math.sin(a),.3,z+q*Math.cos(a),.5,i<3?.52:.36,.44,i%2===0)}
 lamp(k,glow,x,z,.62)
}
/** Red leaves from the maple beside it have come down on the smaller bath. */
export function fallen(k:Joiner){
 const {x,z,w,d,water}=rockBaths[1]
 for(let i=0;i<19;i++){const a=i*2.4+.8*k.roll(),q=.2+.58*Math.sqrt(k.roll());k.ball(leaves[i%3]!,x+w*q*Math.sin(a),water+.025,z+d*q*Math.cos(a),.13,.014,.085,{ry:a})}
}
/** A long stone trough by the road, with a plank seat down either side. */
export function footWarmer(k:Joiner){
 const {x,z,w,d,rim,bench}=footBath
 for(const s of [-1,1]){k.box(river[1],x+s*(w-.08),rim/2,z,.16,rim,d*2,undefined,.05);k.box(river[2],x,rim/2,z+s*(d-.08),w*2-.3,rim,.16,undefined,.05)}
 k.box(river[0],x,.05,z,w*2-.2,.08,d*2-.2)
 for(const s of [-1,1]){k.box(cedarLight,x+s*bench,.45,z,.62,.08,d*2,undefined,.03);for(const e of [-1,0,1])k.box(cedar,x+s*(bench+.12),.2,z+e*(d-.3),.12,.42,.12)}
 for(const e of [-1,1])boulder(k,x-.2*e,.16,z+e*(d+.22),.42,.3,.32,true)
 k.pole(cane[0],x,.72,z-d+.1,.06,.7,{rx:Math.PI/2+.3});k.box(cedar,x,.42,z-d-.12,.12,.84,.12);k.tube(0xdaf5f2,.035,[[x,.62,z-d+.43],[x,.5,z-d+.52],[x,footBath.water,z-d+.54]],6)
}
export function cypressTub(k:Joiner,{x,z}:(typeof tubs)[number]){
 const {r,rim}=tub
 turned(k,cypress,x,0,z,[[r-.04,0],[r,.05],[r,rim],[r-.13,rim],[r-.13,.16],[0,.16]],36)
 for(let i=0;i<30;i++){const a=i/30*Math.PI*2;k.box(0xb98b56,x+(r+.004)*Math.sin(a),rim/2,z+(r+.004)*Math.cos(a),.018,rim-.06,.018,{ry:a})}
 for(const y of [.18,rim-.16])hoop(k,cane[1],x,y,z,r+.012,.03,{rx:Math.PI/2})
 for(let i=0;i<9;i++){const a=i*2.4+x,q=.14+.1*(i%8);k.ball(i%3?0xf7c531:0xf3b21f,x+q*Math.sin(a),tub.water+.02,z+q*Math.cos(a),.085,.075,.085);if(i%3===0)k.ball(0x5f9a4b,x+q*Math.sin(a),tub.water+.1,z+q*Math.cos(a),.035,.014,.02)}
 k.box(cedarLight,x-.75,.15,z+r+.2,.9,.3,.42)
}
