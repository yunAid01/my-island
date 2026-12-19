import {homeHeight} from '../world/home.ts'
import * as T from 'three'
import {group,shape,box,oval,batch} from './toys.ts'
import {coast,houses,trees,places} from '../world/walk.ts'

function cottage(root:T.Group,x:number){
 const g=group(root,x,0,-4)
 g.rotation.y=x<0?.16:-.16
 const roof=x<0?0xe35b44:0x269a90,wood=0x955033
 box(g,0xffdfa0,0,1,0,3.18,2,2.34)
 box(g,wood,0,.155,0,3.29,.31,2.41)
 box(g,0xe99d5c,0,2.06,0,3.4,.24,2.64)
 for(let i=0;i<6;i++){
  box(g,roof,0,2.2+i*.22,0,3.95-i*.47,.4,3.12-.29*i)
 }
 box(g,wood,1,3,-.43,.48,1.05,.49)
 box(g,0xffc98c,1,3.54,-.43,.6,.15,.62)
 box(g,wood,0,.79,1.207,.98,1.6,.16)
 box(g,roof,0,.78,1.313,.79,1.44,.074)
 oval(g,0xffd652,.26,.69,1.39,.073)
 box(g,0xcb8850,0,.1,1.49,1.28,.2,.5)
 for(const s of [-1,1]){
  box(g,wood,s*1.04,1.15,1.2,.77,.88,.12)
  box(g,0xffef98,s*1.04,1.15,1.29,.61,.72,.08)
  box(g,wood,s*1.04,1.15,1.35,.05,.72,.055)
  box(g,wood,s*1.04,1.15,1.35,.65,.05,.055)
  box(g,0xc77843,s*1.04,.7,1.37,.85,.13,.27)
 }
 for(let i=0;i<10;i++)oval(g,[0xf95448,0xffe779,0xfdf8ed][i%3]!,i*.35-1.575,1.81+.04*i**1.2/5,1.34,.071)
}
function evergreen(root:T.Group,x:number,z:number,holiday=false){
 const g=group(root,x,0,z)
 oval(g,0x925437,0,.54,0,.255,.65,.26)
 for(let i=0;i<3;i++){
  const r=1.36-i*.26
  shape(g,new T.ConeGeometry(r,1.85,16),[0x156b53,0x20805b,0x39a16b][i]!,0,1.58+i*.78,0)
  oval(g,0xf8ffef,0,.7+i*.78,0,r*.99,.127,r*.99)
  for(let j=0;j<10;j++){
   const a=j*.628+i*.31
   oval(g,[0xff5446,0xffd53e,0xfaffdc][j%3]!,Math.cos(a)*r*.85,1+i*.78,Math.sin(a)*r*.85,.107)
  }
 }
 const star=group(g,0,4.12,0)
 for(let j=0;j<5;j++){
  const a=j*2*Math.PI/5
  oval(star,0xffc12f,Math.sin(a)*.15,Math.cos(a)*.15,0,.122,.248,.102).rotation.z=-a
 }
}
export function village(scene:T.Scene){
 const root=group(scene)
 const grain=new T.SphereGeometry(1,5,3)
 for(const x of houses)cottage(root,x)
 for(const [x,z] of trees){
  const g=group(root,x,0,z)
  oval(g,0x945732,0,.89,0,.32,1.13,.3)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   oval(g,i%2?0x459953:0x5fa947,.77*Math.cos(a),1.88+.18*Math.sin(i*3),.77*Math.sin(a),.76,.84,.77)
   oval(g,0xf74e3d,1.47*Math.cos(a),1.89,1.47*Math.sin(a),.195,.195,.195)
  }
  oval(g,0x76bb48,0,2.67,0,1.17,.99,1.15)
 }
 evergreen(root,0,-1.6,true)
 for(const obj of root.children)obj.scale.set(.38,.66,.38)
 let n=981
 function rand(){n=(n*16807)%2147483647;return n/2147483647}
 const sand=0xf2c684
 oval(root,sand,0,.006,.35,3.34,.024,2.73)
 for(let i=0;i<24;i++){
  const f=i/24
  oval(root,sand,.55*Math.sin(f*6),.006,f*9,1.12,.017,.48)
  for(const side of [-1,1])oval(root,sand,side*(1+f*3),.005,.35-2.97*f,.73,.015,.74)
 }
 for(let i=0;i<670;i++){
  const x=rand()*21-10.5,z=rand()*21-10.5
  if(Math.abs(homeHeight(x,z))>.01)continue
  shape(root,grain,i%3?0xafe064:0x7dbf4b,x,.004,z,.04+rand()*.076,.006,.047).rotation.y=rand()*6
  if(i%13||Math.abs(x)<2||Math.hypot(x,z)<4.5)continue
  for(let j=0;j<5;j++)oval(root,i%2?0xfffbe5:0xff9184,x+.09*Math.cos(j*1.257),.16,z+.09*Math.sin(j*1.257),.083,.063,.08)
  oval(root,0xffbf28,x,.199,z,.068)
  oval(root,0x4a9d4a,x,.07,z,.036,.094,.035)
 }
 batch(root)
 return places.map(([x,z],i)=>{
  const g=group(scene,x,.42,z),c=i%2?0x8463c9:0xf45146
  g.scale.set(.26,.56,.26)
  box(g,c,0,0,0,.64,.55,.64)
  box(g,0xffdf62,0,0,0,.11,.58,.67)
  box(g,0xffdf62,0,0,0,.67,.58,.11)
  for(const s of [-1,1])oval(g,0xffdb3c,s*.117,.34,0,.165,.09,.09).rotation.z=s*.45
  return g
 })
}
