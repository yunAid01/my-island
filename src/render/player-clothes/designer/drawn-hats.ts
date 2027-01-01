import * as T from 'three'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {group,shape} from '../../pets/toys.ts'
import {peekHat} from './peek-hat.ts'
import {clothShell,cord,panel,type Rows,type Spot} from './surface.ts'

// Headwear of the two drawn sets, drafted on the skull like every other hat.
const round=2*Math.PI
const front=(a:number)=>Math.max(0,Math.cos(a)),side=(a:number)=>Math.sin(a)**2
export function designerHat(p:T.Group,o:DesignerOutfit){
 if(o.designer==='spa')towel(p,o.accent)
 else if(o.designer==='dungarees')flowerHat(p)
 else if(o.designer==='peek')peekHat(p,o)
}
// The bath-house "sheep head": a towel over the crown with both ends rolled up.
function towel(hat:T.Group,white:number){
 const p=group(hat,0,0,-.03);p.rotation.x=-.13
 const fold=0xe2d8c6,on=group(p,0,0,-.04)
 // Soft pulls run across the crown from one roll to the other.
 const crown=clothShell([[.05,.87],[.20,.89],[.34,.915],[.50,.875],[.63,.76],[.715,.57],[.76,.33],[.775,.001]],.94,1,(a,y)=>.026*Math.sin(11*Math.cos(a)*(1.25-y)+1.2)*Math.sin(Math.min(1,(.775-y)/.2)*Math.PI/2))
 // The folded front lies on top as a second layer and lifts in an arch over the face.
 const hem=clothShell([[-.02,.90],[.10,.935],[.30,.962],[.52,.918],[.62,.85]],.96,1),sewn=clothShell([[-.02,.912],[.10,.947],[.30,.974],[.52,.930],[.62,.862]],.96,1)
 const low=(a:number)=>.06+.215*front(a)**1.5,high=(a:number)=>.43+.12*front(a)+.018*Math.sin(3*a+.6)
 panel(on,crown,white,u=>[u*round,crown.high],u=>[u*round,low(u*round)+.06],56,24)
 panel(on,hem,white,u=>[u*round,high(u*round)],u=>[u*round,low(u*round)],72,6,.012)
 const ring=(y:(a:number)=>number)=>Array.from({length:48},(_,i)=>[i*round/48,y(i*round/48)] as Spot)
 cord(on,hem,white,.034,ring(low),1,true);cord(on,hem,white,.027,ring(high),1,true)
 cord(on,sewn,fold,.0125,ring(a=>low(a)+.068),1,true);cord(on,sewn,fold,.0125,ring(a=>low(a)+.098),1,true)
 for(const k of [-1,1]){
  const roll=group(p,k*.945,.24,-.03);roll.rotation.set(0,0,-k*.16);roll.scale.setScalar(1.3)
  // A rolled end seen from the side: a fat snail of cloth.
  const line=Array.from({length:60},(_,i)=>{const u=i/59,a=u*round*2.1,r=.205*(1-u*.86);return new T.Vector3(k*(.03+.085*u),r*1.12*Math.cos(a),r*Math.sin(a))})
  shape(roll,new T.SphereGeometry(1,22,16),white,0,0,0,.125,.285,.26)
  shape(roll,new T.TubeGeometry(new T.CatmullRomCurve3(line),84,.066,8),white,0,0,0)
  shape(roll,new T.SphereGeometry(1,10,8),white,k*.115,0,0,.066,.07,.066)
  const crease=line.map((v,i)=>v.clone().add(new T.Vector3(k*.048,-.046*Math.cos(i/59*round*2.1),-.046*Math.sin(i/59*round*2.1))))
  shape(roll,new T.TubeGeometry(new T.CatmullRomCurve3(crease),84,.0125,5),fold,0,0,0)
 }
}
// The game looks down at 30 to 42 degrees. The hat is pulled down over the sides
// and back of the head, and its edge lifts in an arch over the face.
const rows:Rows=[[-.12,.90],[.06,.925],[.24,.925],[.42,.885],[.57,.785],[.69,.60],[.765,.36],[.79,.16],[.797,.001]]
const head=clothShell(rows,.96,1)
const base=(a:number)=>.085+.185*front(a)**1.4-.085*Math.max(0,-Math.cos(a))
const brimAt=(a:number,u:number,lift=0)=>{
 const from=head.at(a,base(a)),out=(.25+.06*side(a)-.11*front(a)**1.5)*u
 return new T.Vector3(from.x+out*Math.sin(a),from.y+.01-.09*u*u*(1-1.75*front(a)**1.5)+lift,from.z+out*Math.cos(a))
}
function brim(p:T.Group,color:number){
 const pos:number[]=[],index:number[]=[],n=64,rows:[number,number][]=[[0,0],[.35,0],[.7,0],[.95,0],[1,-.014],[.95,-.034],[.7,-.038],[.35,-.038],[0,-.038]]
 rows.forEach(([u,lift],i)=>{
  for(let j=0;j<n;j++){
   brimAt(j*round/n,u,lift).toArray(pos,pos.length)
   if(i){const k=i*n+j,l=i*n+(j+1)%n;index.push(k-n,k,l-n,k,l,l-n)}
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();shape(p,g,color,0,0,0)
}
function flowerHat(hat:T.Group){
 const cloth=0x84693f,line=0x4a3820,p=group(hat,0,.0,-.05);p.rotation.x=-.17
 panel(p,head,cloth,u=>[u*round,head.high],u=>[u*round,base(u*round)-.02],64,18);brim(p,cloth)
 // Checks: hoops round the crown, ribs over it and a line along the brim.
 const hoopAt=(rise:number)=>Array.from({length:36},(_,i)=>{const a=i*round/36,b=base(a);return [a,b+(.70-b)*rise] as Spot})
 for(const rise of [.03,.36,.69])cord(p,head,line,rise<.1?.018:.0125,hoopAt(rise),1,true)
 for(let i=0;i<12;i++){const a=(i+.5)*round/12,b=base(a);cord(p,head,line,.0125,[0,.25,.5,.75,1].map(u=>[a,b+(.735-b)*u] as Spot),3)}
 const edge=new T.CatmullRomCurve3(Array.from({length:48},(_,i)=>brimAt(i*round/48,.84)),true)
 shape(p,new T.TubeGeometry(edge,96,.0115,6,true),line,0,0,0)
 // The big yellow flower sits where the crown meets the brim, clear of the face.
 const pin=group(p,.78,.37,.56);pin.rotation.order='YXZ';pin.rotation.set(-.26,.92,0)
 for(let i=0;i<5;i++){
  const a=i*round/5+.25,petal=group(pin,0,0,.035);petal.rotation.z=-a
  shape(petal,new T.SphereGeometry(1,16,12),0xffef7c,0,.185,0,.118,.155,.042).rotation.x=.16
  shape(petal,new T.SphereGeometry(1,8,6),0xf6dc62,0,.10,.036,.013,.05,.012)
 }
 shape(pin,new T.SphereGeometry(1,16,12),0xe59a35,0,0,.065,.075,.09,.05)
}
