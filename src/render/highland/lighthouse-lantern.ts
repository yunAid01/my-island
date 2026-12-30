import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {lathe} from '../grand-station/kit.ts'
import {tower} from '../../world/homestead/lighthouse.ts'
import {duskLevel} from '../parts/window-glow.ts'
import {glowing} from '../plaza-gardens/room-kit.ts'

const H=tower.height,cream=0xfff5e4,coral=0xd24438,brass=0xdca744,navy=0x34485c
const ring=(a:number,r:number)=>[r*Math.sin(a),r*Math.cos(a)] as const
// A weatherproof, seated-view removable lantern cabinet with a mechanical
// pedestal, glazing gaskets, a folded copper roof and a stepped Fresnel lens.
export function lighthouseLantern(k:Joiner){
 lathe(k,cream,0,H,0,[[.68,0],[.72,.06],[.69,.15],[.59,.23],[.59,.52]],32)
 lathe(k,coral,0,H+.52,0,[[.69,0],[.76,.045],[.76,.12],[.7,.17]],32)
 lathe(k,navy,0,H+.69,0,[[.56,0],[.65,.04],[.65,.07]],32)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+.39,[x,z]=ring(a,.58)
  k.box(navy,x,H+1.72,z,.075,2.02,.075,{ry:a})
  k.box(brass,x,H+.79,z,.125,.14,.1,{ry:a})
  k.box(brass,x,H+2.62,z,.125,.14,.1,{ry:a})
 }
 for(const y of [H+.78,H+1.72,H+2.68]){
  lathe(k,navy,0,y,0,[[.6,-.025],[.625,0],[.625,.045],[.6,.06]],32)
 }
 lathe(k,brass,0,H+2.68,0,[[1.01,0],[1.07,.06],[1.06,.12],[.99,.14]],32)
 lathe(k,coral,0,H+2.8,0,[[1.02,0],[1.04,.07],[.87,.40],[.52,.75],[.15,.95],[0,.96]],40,
  p=>Math.cos(Math.atan2(p.x,p.z)*8)>.2?1.05:.94)
 // The turntable and lens clips are metal; the beam stays centered in glass.
 k.pole(navy,0,H+.95,0,.3,.31);k.pole(brass,0,H+1.12,0,.39,.08)
 k.pole(brass,0,H+2.2,0,.31,.08)
 for(let i=0;i<4;i++){const [x,z]=ring(i*Math.PI/2,.39);k.pole(brass,x,H+1.65,z,.035,1.05)}
 lathe(k,brass,0,H+3.68,0,[[0,0],[.12,0],[.05,.12],[.16,.28],[.05,.42],[.03,.86],[0,.91]],12)
 const g=k.bake('tower-lantern'),profile:T.Vector2[]=[]
 for(let i=0;i<=12;i++){
  const y=i/12,r=.28+.14*Math.sin(Math.PI*y)
  profile.push(new T.Vector2(r-.035,-.52+1.04*y),new T.Vector2(r,-.505+1.04*y))
 }
 const lensMat=glowing(0xffe4a3,.25),lens=new T.Mesh(new T.LatheGeometry(profile,32),lensMat)
 lens.name='tower-fresnel-lens';lens.position.y=H+1.65
 lens.onBeforeRender=()=>{lensMat.emissiveIntensity=.25+1.35*duskLevel.value}
 g.add(lens)
 // Single-pass thin pane, no shadow or extra light/shadow map on mobile.
 const pane=new T.Mesh(new T.CylinderGeometry(.583,.583,1.87,32,1,true),
  new T.MeshStandardMaterial({color:0xccedf0,transparent:true,opacity:.13,roughness:.28,metalness:.02,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
 pane.position.y=H+1.73;pane.name='tower-lantern-pane';pane.renderOrder=2;g.add(pane)
 return g
}
