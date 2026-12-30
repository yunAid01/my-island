import type {Group} from 'three'
import {stairs,hillSteps,stepGrade,stepCentre,stairY} from '../../world/homestead/hill-steps.ts'
import {lamps} from '../grand-station/kit.ts'
import {wallSign} from '../shops/shop-room.ts'
import type {Joiner} from '../parts/house-kit.ts'

const slate=[0xa69983,0xb7a88e,0x918679,0x928d78]
const flags=[0xe3d4b4,0xd8c8a8,0xd4c5ae,0xe1cdb0]
const leaf=[0x77a54b,0x53834c,0x89b859]
const oak=0x94633b
// Irregular stone shoulders and low plants grow out from the bank.
// Each centre stays well inside the stone so roots never hang in the air.
export function stepGarden(k:Joiner,x:number,y:number,z:number,i:number,s:number){
 const turn=.28*Math.sin(i*3.7+s)
 const r=.36+.09*Math.cos(i*2+s)
 k.ball(slate[i%4]!,x,y-.49,z,r*1.26,.66,r*(1.5+turn),{ry:turn,rz:turn*.55})
 if(i%3===1)return
 k.ball(leaf[i%3]!,x,y+.12,z,r*.94,.16,r*.88)
 for(let j=0;j<5;j++){
  const a=j*2.4+i,dx=Math.cos(a),dz=Math.sin(a),h=.12+.09*Math.sin(i+j)**2
  k.ball(leaf[(i+j)%3]!,x+dx*.18,y+.22,z+dz*.18,.085,h,.068,{rz:-.9*dx,rx:.9*dz})
 }
 if(i%4===0)for(let j=0;j<3;j++){
  const u=x+.12*Math.sin(j*2.1),v=z+.12*Math.cos(j*2.1),h=y+.38+.085*Math.cos(i+j)
  k.pole(0x588041,u,(y+.16+h)/2,v,.014,h-y-.16)
  for(let a=0;a<5;a++)k.ball(i%8?0xffce70:0xfff5db,u+.055*Math.sin(a*1.257),h,v+.055*Math.cos(a*1.257),.048,.032,.048)
  k.ball(0xec9c36,u,h+.023,v,.04)
 }
}

export function hillFlight(k:Joiner,root:Group){
 const {half,bottom,top}=stairs,lights:[number,number,number][]=[]
 for(const [i,{z,y,length}] of hillSteps.entries()){
  const centre=stepCentre(z),lip=half+.15+.24*Math.exp(-i*.5)
  const joint=.53*Math.sin(i*2.37),seams=[-lip,joint-.59,joint+.59,lip]
  for(let j=0;j<3;j++){
   const a=seams[j]!,b=seams[j+1]!
   k.box(flags[(i+j*3)%4]!,centre+(a+b)/2,y-.25,z,b-a-.012,.51,length+.014,undefined,.055)
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<20;i++){
   const z=bottom-(i+.5)*(bottom-top)/20,x=stepCentre(z)+side*(half+.33+.09*Math.sin(i))
   stepGarden(k,x,stairY(z),z,i+(side<0?3:0),side)
  }
  // A low handrail follows the two slopes and rests on the landing.
  for(const z of [bottom,bottom-3.5,bottom-7,top+7,top+3.5,top]){
   const x=stepCentre(z)+side*half,y=stairY(z)
   k.pole(oak,x,y+.34,z,.097,1.34)
   k.pole(0x593e30,x,y+.87,z,.11,.06)
  }
  const line=Array.from({length:41},(_,i)=>{
   const z=bottom+(top-bottom)*i/40
   const height=stepGrade(z)
   return [stepCentre(z)+side*half,height+.9,z] as [number,number,number]
  })
  k.tube(oak,.078,line,8)
  for(const z of [bottom-3.5,top+3.5]){
   const x=stepCentre(z)+side*half,y=stairY(z)
   k.pole(0x47635c,x,y+1.01,z,.16,.12);k.cone(0x36594f,x,y+1.45,z,.27,.23)
   lights.push([x,y+1.2,z])
  }
 }
 lamps(root,0xffdfa1,lights,.16,.5,2.6)
 const x=stairs.x+half+.54,z=bottom+.22
 k.pole(oak,x,.44,z-.06,.105,.91)
 k.box(oak,x,1.13,z,1.61,.56,.15,undefined,.06)
 wallSign(root,'하늘 언덕',1.52,.46,x,1.13,z+.12,['#fff1cc','#ae7a46','#704527'])
}
