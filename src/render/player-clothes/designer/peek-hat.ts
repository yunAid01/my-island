import * as T from 'three'
import type {Outfit} from '../../../world/wardrobe/player-clothes.ts'
import {designerOf,type DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {group,shape} from '../../pets/toys.ts'
import {yarn} from '../geometry.ts'
import {sewn} from '../sewing.ts'
import {clothShell,cord,panel,type Spot} from './surface.ts'
import {brightEyes,placeOn,stitches} from './patches.ts'

// The peek-a-boo hat: a white felt dome with its own face, pulled down over the
// sides and back of the head and lifted in an arch over the wearer's eyes.
const full=2*Math.PI,lean=-.17,fold=0xcfc4b6
const dome=clothShell([[-.14,.865],[.06,.90],[.24,.92],[.42,.895],[.58,.81],[.73,.67],[.85,.48],[.925,.26],[.95,.001]],.97,1)
const base=(a:number)=>.07+.21*Math.max(0,Math.cos(a))**1.4-.075*Math.max(0,-Math.cos(a))
export function peekHat(hat:T.Group,o:DesignerOutfit){
 const p=group(hat,0,0,-.05);p.rotation.x=lean
 panel(p,dome,o.color,u=>[u*full,dome.high],u=>[u*full,base(u*full)-.01],64,18)
 cord(p,dome,o.color,.034,Array.from({length:48},(_,i)=>[i*full/48,base(i*full/48)] as Spot),1,true)
 stitches(p,dome,fold,u=>[u*full,base(u*full)+.075],44,.010)
 brightEyes(p,placeOn(dome),0,.50,.15,.28)
}
// Ears hang on their own so that they can swing; each is sewn once.
let felt:T.BufferGeometry|undefined
const ear=()=>felt??=sewn(p=>{
 const line=new T.CatmullRomCurve3([[-.08,0,0],[.06,.035,0],[.19,-.02,0],[.27,-.15,0],[.30,-.31,0]].map(v=>new T.Vector3(...v as [number,number,number]))),n=18,m=14
 const pos:number[]=[],index:number[]=[]
 for(let i=0;i<=n;i++){
  const u=i/n,at=line.getPoint(u),along=line.getTangent(u),side=new T.Vector3(-along.y,along.x,0)
  const r=(.095+.045*u)*Math.sqrt(Math.max(0,1-Math.max(0,(u-.72)/.28)**2))
  for(let j=0;j<m;j++){const a=j*full/m;at.clone().addScaledVector(side,r*Math.cos(a)).add(new T.Vector3(0,0,r*.6*Math.sin(a))).toArray(pos,pos.length)
   if(i){const k=i*m+j,l=i*m+(j+1)%m;index.push(k-m,l-m,k,k,l-m,l)}}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();shape(p,g,0xfbf8f3,0,0,0)
})
export function floppyEars(hat:T.Mesh,o:Outfit){
 for(const old of hat.children.filter(m=>m.name==='peek-ear'))hat.remove(old)
 if(designerOf(o)?.designer!=='peek')return
 for(const k of [-1,1]){
  const m=new T.Mesh(ear(),yarn);m.name='peek-ear';m.castShadow=m.receiveShadow=true
  // A half turn, not a mirrored scale, makes the other ear.
  m.position.set(k*.84,.50,-.06);m.rotation.y=k<0?Math.PI:0;hat.add(m)
 }
}
/** The ears lag behind each stride and hang still with the legs. */
export function swingEars(hat:T.Mesh,stride:number){
 for(const m of hat.children)if(m.name==='peek-ear')m.rotation.z=.26*Math.min(1,Math.abs(stride))
}
