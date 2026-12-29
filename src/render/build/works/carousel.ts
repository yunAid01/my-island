import * as T from 'three'
import {railJoiner,hoop,panes,turned} from '../../island-rail/parts.ts'
import {roundShape} from '../../../world/build/rides.ts'
import {moving} from './moving.ts'

const white=0xfff6e6,rose=0xf08a94,mint=0x8fd0bd,gold=0xf0b94a,cream=0xffedcb
const {r,deck,floor,horses,roof}=roundShape,tau=Math.PI*2
export function carouselModel(){
 const k=railJoiner(1021),root=new T.Group(),glow=panes()
 turned(k,0xe6d3b4,0,0,0,[[floor,-.4],[floor,.12],[floor-.08,.2],[0,.2]],40);for(let i=0;i<28;i++){const a=i/28*tau;k.box(i%2?rose:white,(floor+.005)*Math.sin(a),.03,(floor+.005)*Math.cos(a),.56,.17,.05,{ry:a})}
 root.add(k.bake('isle-work-round',true))
 const w=railJoiner(1031),edge=floor-.12
 turned(w,cream,0,0,0,[[0,.22],[edge,.22],[edge,deck],[0,deck]],40);hoop(w,gold,0,deck,0,edge-.03,.04,{rx:Math.PI/2});hoop(w,rose,0,deck+.005,0,1.05,.03,{rx:Math.PI/2})
 // Mirrored middle, eight faces with a gilt frame each.
 turned(w,mint,0,0,0,[[.72,deck],[.78,deck+.3],[.62,deck+.4],[.62,roof-.35],[.85,roof-.05],[.85,roof]],8)
 for(let i=0;i<8;i++){const a=(i+.5)/8*tau;w.within(.59*Math.sin(a),2.05,.59*Math.cos(a),{ry:a},()=>{w.box(gold,0,0,0,.42,1.5,.05);w.box(0xd5eef0,0,0,.025,.32,1.38,.03)})}
 // Striped tent roof with a scalloped edge and a ball on top.
 for(let i=0;i<16;i++){
  const a=i/16*tau,b=(i+1)/16*tau,p=(q:number,s:number,y:number)=>new T.Vector3(s*Math.sin(q),y,s*Math.cos(q)),lo=floor+.12
  const g=new T.BufferGeometry(),v=[p(a,lo,roof),p(b,lo,roof),p(b,1.3,roof+.62),p(a,1.3,roof+.62),p(b,.1,roof+1.45),p(a,.1,roof+1.45)]
  const faces=[0,1,2,0,2,3,3,2,4,3,4,5],under=[0,2,1,0,3,2,3,4,2,3,5,4]
  g.setAttribute('position',new T.Float32BufferAttribute([...faces.flatMap(j=>v[j]!.toArray()),...under.flatMap(j=>{const u=v[j]!.toArray();u[1]!-=.03;return u})],3));g.computeVertexNormals()
  w.put(g,i%2?rose:white,0,0,0,undefined,0);g.dispose()
  const m=(a+b)/2;w.within((lo-.02)*Math.sin(m),roof-.1,(lo-.02)*Math.cos(m),{ry:m},()=>{w.box(i%2?white:rose,0,0,0,1.12,.3,.06);w.ball(gold,-.56,-.17,.02,.07);glow.box(0,.02,.05,.12,.12,.05)})
 }
 hoop(w,gold,0,roof+.06,0,floor+.1,.05,{rx:Math.PI/2});w.ball(gold,0,roof+1.56,0,.17);w.cone(rose,0,roof+1.86,0,.06,.4)
 for(let i=0;i<horses;i++){const a=i/horses*tau;w.pole(gold,r*Math.sin(a),(deck+roof)/2,r*Math.cos(a),.04,roof-deck)}
 for(let i=0;i<horses*2;i++){const a=(i+.5)/(horses*2)*tau;w.box(white,1.5*Math.sin(a),roof-.03,1.5*Math.cos(a),.07,.07,2.2,{ry:a})}
 const table=moving('round',0,w.bake('isle-round-table',true)),m=new T.Group();glow.light(m,0xffdf9c,.3,1.7);for(const g of [...m.children])table.add(g)
 table.traverse(o=>{o.name='moving'});root.add(table)
 for(let i=0;i<horses;i++)root.add(moving('horse',i,horse()))
 return root
}
let built:T.Mesh|undefined
// A wooden horse in mid gallop, facing +z; the pole passes behind the saddle's front.
function horse(){
 if(built)return built.clone()
 const k=railJoiner(1033),coat=0xfffaf0,mane=0xe9a24f
 k.ball(coat,0,.12,-.05,.29,.27,.66);k.ball(coat,0,.13,.42,.25,.27,.3);k.ball(coat,0,.12,-.5,.28,.27,.28)
 k.tube(coat,.16,[[0,.2,.55],[0,.45,.78],[0,.72,.9]],8);k.ball(coat,0,.86,1.02,.17,.18,.27,{rx:.45});k.ball(0xf6d9bd,0,.77,1.22,.115,.11,.12)
 for(const s of [-1,1]){
  k.cone(coat,s*.09,1.07,.88,.05,.15);k.ball(0x3c3a42,s*.15,.91,1.08,.028);k.ball(0x3c3a42,s*.05,.79,1.32,.017)
  k.tube(coat,.075,[[s*.16,0,.45],[s*.17,-.22,.66],[s*.17,-.42,.58]],7);k.tube(coat,.08,[[s*.16,0,-.5],[s*.17,-.25,-.62],[s*.17,-.44,-.82]],7)
  k.ball(0xb06a49,s*.17,-.46,.56,.085,.07,.1);k.ball(0xb06a49,s*.17,-.48,-.85,.085,.07,.1)
  k.tube(gold,.018,[[s*.14,.8,1.15],[s*.2,.62,.8],[s*.2,.45,.42]],4)
  k.pole(gold,s*.31,.02,.12,.03,.05,{rz:Math.PI/2});k.tube(gold,.018,[[s*.29,.28,.1],[s*.33,.02,.12]],4)
 }
 for(let i=0;i<7;i++)k.ball(mane,0,1.06-i*.11,.83-i*.055,.055,.1,.1);k.tube(mane,.07,[[0,.25,-.72],[0,.22,-.95],[0,-.12,-1.02]],7)
 k.box(rose,0,.33,-.08,.62,.09,.68,undefined,0);k.box(mint,0,.375,-.08,.5,.05,.5,undefined,0);k.ball(gold,0,.42,-.36,.24,.09,.07);for(const s of [-1,1])k.box(rose,s*.29,.18,-.08,.04,.32,.6)
 return built=k.bake('isle-round-horse',true)
}
