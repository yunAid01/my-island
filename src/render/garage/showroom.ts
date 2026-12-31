import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'

// The inside and the glass front of the vehicle shop: a bright hall behind the
// big car's grille, with a round stage that rolls out on two brass rails.
const coral=0xe5573f,cream=0xfff0cd,wall=0xfff6e3,teal=0x2f8c86,mint=0x8fd3c1,iron=0x3a4a55,brass=0xf0b545,oak=0xb0764a,rubber=0x2c3239
const sides=[-1,1] as const
export const stageTop=.236,stageOut=1.19
export const doorway={half:2.3,y:.155,top:2.62,z:1.7} as const

// A framed picture with a little car or bike of raised shapes.
function picture(k:Joiner,x:number,bike:boolean){
 const y=1.86,z=-1.7
 k.box(oak,x,y,z,1.06,.78,.06);k.box(bike?0xcfe9f2:0xffe0a8,x,y,z+.03,.94,.66,.04)
 for(const s of sides){k.pole(rubber,x+s*.23,y-.15,z+.06,bike?.14:.1,.03,{rx:Math.PI/2},0);k.pole(cream,x+s*.23,y-.15,z+.07,bike?.09:.045,.03,{rx:Math.PI/2},0)}
 if(bike){k.box(coral,x-.03,y-.03,z+.09,.36,.035,.03,{rz:.12});k.box(coral,x-.1,y-.1,z+.09,.2,.035,.03,{rz:-.9});k.box(coral,x+.2,y-.02,z+.09,.035,.3,.03,{rz:.2});k.box(iron,x-.13,y+.07,z+.09,.15,.04,.03);k.box(iron,x+.15,y+.13,z+.09,.15,.03,.03);return}
 k.box(teal,x,y-.06,z+.07,.74,.17,.04);k.box(teal,x-.03,y+.08,z+.07,.4,.15,.04);k.box(cream,x-.03,y+.085,z+.09,.31,.09,.03)
}
/** What the hall inside shares with the front: carpets, wall pictures, pennants. */
export function hallFittings(k:Joiner,z:number,stands:readonly {x:number,z:number,w:number,d:number}[]){
 stands.forEach((s,i)=>{
  const r=Math.hypot(s.w,s.d)+.06
  k.pole(cream,s.x,.004,s.z,r,.012,undefined,0);k.pole([coral,teal,brass][i%3]!,s.x,.008,s.z,r-.08,.012,undefined,0);k.pole(cream,s.x,.012,s.z,r-.2,.012,undefined,0)
 })
 for(const [i,x] of [-3.3,-.4,2.5].entries())k.within(x,-1.02,-z+3.43,{},()=>picture(k,0,i!==1),1.95)
 k.box(coral,0,3.02,-z+.12,14.6,.05,.05)
 for(let i=0;i<41;i++)k.cone([coral,cream,teal,brass][i%4]!,(i-20)*.355,2.9,-z+.13,.13,.24,{rx:Math.PI})
}
function balloons(k:Joiner){
 // Tied to a weight, so that they stay where they are.
 k.box(oak,-3,.12,2.36,.4,.24,.4);k.box(brass,-3,.25,2.36,.26,.05,.26)
 for(const [x,y,z,c] of [[-3.27,1.22,2.4,0xffd45e],[-2.76,1.3,2.44,0x64b7d8],[-3.02,1.6,2.34,0xf08a9b]] as const){
  k.ball(c,x,y,z,.2,.25,.2);k.cone(c,x,y-.26,z,.04,.05)
  k.tube(cream,.009,[[-3,.27,2.36],[(x-3)/2,.7,2.37],[x,y-.27,z]],4)
 }
}
export function showroomHall(){
 const k=joiner(317)
 k.box(0x8a7f75,0,.039,0,7.39,.23,4.27)
 for(let i=0;i<9;i++)for(let j=0;j<7;j++)k.box((i+j)%2?0xf3e3c4:0xf0b9a2,(i-4)*.555,.15,-1.55+j*.555,.55,.03,.55,undefined,.03)
 for(const s of sides)k.box(brass,s*.62,.166,.5,.07,.024,3.1)
 // Back wall and cheeks, with a coral band all the way round.
 k.box(wall,0,1.47,-1.86,5.12,2.7,.22)
 for(const s of sides)k.box(wall,s*2.42,1.47,-.2,.14,2.7,3.2)
 k.box(coral,0,.68,-1.735,5,.16,.05);k.box(teal,0,.4,-1.735,5,.42,.05);k.box(cream,0,.2,-1.72,5,.07,.07)
 picture(k,-1.5,true);picture(k,0,false);picture(k,1.5,true)
 for(const s of sides)k.within(s*2.02,.165,-1.32,{},()=>k.pot(s<0?coral:mint,0x4d9450,0xffd36a,0,0,1.45))
 // Header with a row of pennants, above the travel of the glass doors.
 k.box(iron,0,2.77,1.87,5.22,.28,.34);k.box(brass,0,2.65,2.03,4.7,.05,.05)
 for(let i=0;i<13;i++)k.cone([coral,cream,teal,brass][i%4]!,(i-6)*.35,2.53,2.045,.125,.22,{rx:Math.PI})
 k.box(brass,0,.165,doorway.z,4.6,.024,.16)
 balloons(k)
 return k.bake('garage-workshop')
}
/** A low round stage; whatever stands on it turns with it. */
export function turntable(){
 const k=joiner(318)
 k.pole(iron,0,.02,0,1.38,.05,undefined,0);k.pole(cream,0,.045,0,1.34,.036,undefined,0)
 for(let i=0;i<24;i++)k.ball(i%2?brass:coral,Math.cos(i*Math.PI/12)*1.25,.062,Math.sin(i*Math.PI/12)*1.25,.05,.012,.05)
 return k.bake('garage-stage')
}
// Four leaves on two tracks; they slip into the fenders to either side.
export function glassDoors(root:T.Group){
 const k=joiner(319),w=1.15,h=2.44
 for(const s of sides){k.box(teal,s*(w/2-.045),h/2,0,.09,h,.06);k.box(teal,0,h/2+s*(h/2-.05),0,w,.1,.06)}
 k.box(teal,0,.86,0,w,.05,.05);k.box(brass,w/2-.1,1.2,.05,.035,.36,.04)
 const leaf=k.bake('leaf'),pane=new T.PlaneGeometry(w-.16,h-.18).translate(0,h/2,0)
 const doors=new T.InstancedMesh(leaf.geometry,leaf.material,4)
 const glass=new T.InstancedMesh(pane,new T.MeshStandardMaterial({color:0xd7f3f2,transparent:true,opacity:.24,roughness:.12,depthWrite:false,side:T.DoubleSide}),4)
 doors.name='garage-doors';glass.name='garage-glass';doors.castShadow=true;root.add(doors,glass)
 const step=new T.Object3D()
 return (open:number)=>{
  for(const [i,s] of [-1,-1,1,1].entries()){
   const inner=i===1||i===2,shut=inner?w/2:w*1.5
   step.position.set(s*(shut+(w*2.52-shut)*open),doorway.y+.02,doorway.z+(inner?.035:-.035))
   step.rotation.y=s<0?0:Math.PI;step.updateMatrix()
   doors.setMatrixAt(i,step.matrix);glass.setMatrixAt(i,step.matrix)
  }
  for(const m of [doors,glass]){m.instanceMatrix.needsUpdate=true;m.boundingSphere=null;m.boundingBox=null}
 }
}
/** The shop's name in the island's own letters. */
export function nameBoard(text:string,w:number,h:number){
 const mat=new T.MeshBasicMaterial({color:0xffefc4})
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w)
  const ctx=c.getContext('2d')!;ctx.fillStyle='#243748';ctx.fillRect(0,0,512,c.height)
  ctx.fillStyle='#ffefc4';ctx.font='92px Jua,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,c.height/2+6,500)
  mat.map=new T.CanvasTexture(c);mat.map.colorSpace=T.SRGBColorSpace;mat.color.set(0xffffff)
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.name='garage-name';return m
}
