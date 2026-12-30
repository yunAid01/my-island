import {T,box,solid,wheel,finishRig,warm,ink,chrome,glass,type PreviewRig} from './preview-geometry.ts'
import {shape} from '../pets/toys.ts'
import type {PreviewVehicle} from '../../world/garage-preview/catalog.ts'
type V=[number,number,number]
/** Faceted closed cross sections with genuine scalloped wheel-arch side edges. */
function hull(sections:V[][]){
 const pos:number[]=[],n=sections[0]!.length
 const tri=(a:V,b:V,c:V)=>pos.push(...a,...b,...c)
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<n;i++){
  const a=sections[j]![i]!,b=sections[j]![(i+1)%n]!,c=sections[j+1]![(i+1)%n]!,d=sections[j+1]![i]!
  tri(a,d,b);tri(b,d,c)
 }
 for(let i=1;i<n-1;i++){
  tri(sections[0]![0]!,sections[0]![i]!,sections[0]![i+1]!)
  const end=sections.at(-1)!;tri(end[0]!,end[i+1]!,end[i]!)
 }
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.computeVertexNormals();return g
}
function lower(z:number){
 const c=Math.min(Math.abs(z-.92),Math.abs(z+.92))
 return c<.37?.315+Math.sqrt(.37*.37-c*c):.24
}
function bodySection(z:number,w:number,y:number):V[]{
 const shoulder=Math.max(y,lower(z)+.12);const arch=Math.min(shoulder-.075,lower(z))
 const hoodWidth=arch>.34?.58:.70
 return [[-w*.61,.20,z],[-w,.27,z],[-w,arch,z],[-w*.96,shoulder-.028,z],[-w*hoodWidth,y,z],
 [w*hoodWidth,y,z],[w*.96,shoulder-.028,z],[w,arch,z],[w,.27,z],[w*.61,.20,z]].map((v,i)=>{
  // Remove outer skin below wheel arch; narrow rocker stays between tires.
  if(i===1||i===8){v[0]=(v[0]??0)*((arch>.26)?.66:1);v[1]=arch>.26?.27:(v[1]??.27)}
  return v as V
 })
}
function roofSection(z:number,w:number,bottom:number,y:number):V[]{
 return [[-w,bottom,z],[-w*.67,y,z],[w*.67,y,z],[w,bottom,z]]
}
export function sportsWedge(v:PreviewVehicle):PreviewRig{
 const root=new T.Group();root.name=v.id
 const wi=0.78,r=.315,zf=.92,zr=-.92
 const rolling=[-1,1].flatMap(s=>[zr,zf].map(z=>wheel(root,s*.745,r,z,r,.22)))
 solid(root,'wedge-chassis-and-wheel-arches',p=>{
  const sections:V[][]=[]
  for(let i=0;i<=44;i++){
   const z=-1.39+i*2.78/44
   const width=z>1.15?T.MathUtils.lerp(wi,.54,(z-1.15)/.24):z<-1.24?.70:wi
   const y=z>0?T.MathUtils.lerp(.70,.44,z/1.39):.70-(z<-.99?(-z-.99)*.18:0)
   sections.push(bodySection(z,width,y))
  }
  shape(p,hull(sections),v.color,0,0,0)
  box(p,ink,0,.225,0,1.0,.10,2.63)
  const canopy=hull([roofSection(-.92,.53,.67,.71),roofSection(-.36,.57,.69,1.02),roofSection(.18,.56,.66,1.02),roofSection(.76,.47,.55,.58)])
  shape(p,canopy,glass,0,0,0)
  shape(p,hull([roofSection(-.38,.39,1.017,1.055),roofSection(.18,.39,1.017,1.055)]),v.color,0,0,0)
  for(const s of [-1,1]){
   // Headlight blades sit on the nose panel, wide rear haunches and side intakes.
   const light=box(p,warm,s*.48,.465,1.225,.38,.035,.21);light.rotation.y=-s*.34;light.rotation.x=-.22
   box(p,ink,s*.44,.32,1.351,.34,.105,.055)
   const vent=box(p,ink,s*.784,.48,-.18,.019,.15,.46);vent.rotation.x=-.19
   box(p,0x533d4b,s*.72,.34,-.14,.07,.065,.86)
   box(p,chrome,s*.79,.63,.10,.032,.037,.11)
   box(p,v.color,s*.662,.678,.41,.20,.082,.15)
   box(p,ink,s*.657,.664,.41,.13,.075,.14)
   box(p,v.color,s*.59,.62,.41,.12,.125,.11)
   box(p,0xe65b67,s*.49,.60,-1.375,.40,.055,.045)
   box(p,ink,s*.39,.36,-1.384,.43,.11,.055)
   box(p,chrome,s*.28,.32,-1.415,.16,.08,.09)
  }
  for(let i=0;i<5;i++)box(p,ink,0,.691,-.75-i*.083,.59,.016,.044)
  box(p,ink,0,.263,1.38,1.02,.065,.08)
  box(p,ink,0,.265,-1.40,1.13,.065,.085)
  box(p,0xf0d78e,0,.514,1.07,.085,.012,.075)
 })
 let roll=0
 return finishRig(root,(_t,d)=>{roll+=d/r;rolling.forEach(w=>w.rotation.z=roll)})
}