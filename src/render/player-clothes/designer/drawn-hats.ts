import * as T from 'three'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {group,shape} from '../../pets/toys.ts'
import {sew,type Ring} from '../geometry.ts'
import {clothShell,cord,panel,plain,type Rows,type Spot} from './surface.ts'

// Headwear of the two drawn sets, drafted on the skull like every other hat.
const round=2*Math.PI
export function designerHat(p:T.Group,o:DesignerOutfit){
 if(o.designer==='spa')towel(p,o.accent)
 else if(o.designer==='dungarees')flowerHat(p)
}
// The bath-house "sheep head": a towel over the crown with both ends rolled up.
function towel(p:T.Group,white:number){
 const fold=0xe2d8c6,on=group(p,0,0,-.04)
 // Soft pulls run across the crown from one roll to the other.
 const crown=clothShell([[.20,.89],[.34,.915],[.50,.875],[.63,.76],[.715,.57],[.76,.33],[.775,.001]],.94,1,(a,y)=>.026*Math.sin(11*Math.cos(a)*(1.25-y)+1.2)*Math.sin(Math.min(1,(.775-y)/.2)*Math.PI/2))
 plain(on,crown,white,24)
 // The folded front lies on top as a second layer and lifts in an arch over the face.
 const hem=clothShell([[.10,.935],[.30,.962],[.52,.918],[.62,.85]],.96,1),sewn=clothShell([[.10,.947],[.30,.974],[.52,.930],[.62,.862]],.96,1),front=(a:number)=>Math.max(0,Math.cos(a))
 const low=(a:number)=>.155+.085*front(a)**2,high=(a:number)=>.475+.05*front(a)+.018*Math.sin(3*a+.6)
 panel(on,hem,white,u=>[u*round,high(u*round)],u=>[u*round,low(u*round)],72,6,.012)
 const ring=(y:(a:number)=>number)=>Array.from({length:48},(_,i)=>[i*round/48,y(i*round/48)] as Spot)
 cord(on,hem,white,.034,ring(low),1,true);cord(on,hem,white,.027,ring(high),1,true)
 cord(on,sewn,fold,.0125,ring(a=>low(a)+.068),1,true);cord(on,sewn,fold,.0125,ring(a=>low(a)+.098),1,true)
 for(const k of [-1,1]){
  const roll=group(p,k*.985,.31,-.03);roll.rotation.set(0,0,-k*.16);roll.scale.setScalar(1.3)
  // A rolled end seen from the side: a fat snail of cloth.
  const line=Array.from({length:60},(_,i)=>{const u=i/59,a=u*round*2.1,r=.205*(1-u*.86);return new T.Vector3(k*(.03+.085*u),r*1.12*Math.cos(a),r*Math.sin(a))})
  shape(roll,new T.SphereGeometry(1,22,16),white,0,0,0,.125,.285,.26)
  shape(roll,new T.TubeGeometry(new T.CatmullRomCurve3(line),84,.066,8),white,0,0,0)
  shape(roll,new T.SphereGeometry(1,10,8),white,k*.115,0,0,.066,.07,.066)
  const crease=line.map((v,i)=>v.clone().add(new T.Vector3(k*.048,-.046*Math.cos(i/59*round*2.1),-.046*Math.sin(i/59*round*2.1))))
  shape(roll,new T.TubeGeometry(new T.CatmullRomCurve3(crease),84,.0125,5),fold,0,0,0)
 }
}
function flowerHat(p:T.Group){
 const cloth=0x84693f,line=0x4a3820,rows:Rows=[[.25,.92],[.45,.925],[.62,.85],[.77,.66],[.865,.39],[.892,.17],[.90,.001]]
 const on=group(p,0,0,-.04),s=clothShell(rows,.95,1)
 plain(on,s,cloth,16)
 const brim:Ring[]=[[.27,.90],[.285,1.04],[.255,1.26],[.215,1.35],[.19,1.36],[.18,1.34],[.215,1.24],[.245,1.04],[.235,.90]]
 sew(p,cloth,brim,.94)
 // Checks: hoops round the crown, ribs over it and a line along the brim.
 for(const y of [.43,.625])cord(on,s,line,.0125,Array.from({length:36},(_,i)=>[i*round/36,y] as Spot),1,true)
 for(let i=0;i<12;i++)cord(on,s,line,.0125,[.30,.45,.60,.72,.80].map(y=>[(i+.5)*round/12,y] as Spot),3)
 sew(p,line,[[.276,.93],[.302,.95],[.276,.97]],.95)
 sew(p,line,[[.246,1.245],[.268,1.258],[.24,1.272]],.94)
 // The big yellow flower sits where the crown meets the brim.
 const pin=group(p,.70,.535,.66);pin.rotation.order='YXZ';pin.rotation.set(-.34,.78,0)
 for(let i=0;i<5;i++){
  const a=i*round/5+.25,petal=group(pin,0,0,.035);petal.rotation.z=-a
  shape(petal,new T.SphereGeometry(1,16,12),0xffef7c,0,.185,0,.118,.155,.042).rotation.x=.16
  shape(petal,new T.SphereGeometry(1,8,6),0xf6dc62,0,.10,.036,.013,.05,.012)
 }
 shape(pin,new T.SphereGeometry(1,16,12),0xe59a35,0,0,.065,.075,.09,.05)
}
