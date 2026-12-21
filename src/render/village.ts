import {atelierMesh} from './atelier.ts'
import {nearYard} from '../world/yard.ts'
import {nearMeadow} from '../world/meadow.ts'
import {nearStage} from '../world/concert.ts'
import {nearPond} from '../world/waters.ts'
import {forms} from './forms.ts'
import {homeHeight} from '../world/home.ts'
import {gardenLane} from '../world/community.ts'
import {span,rise} from '../world/harbor.ts'
import * as T from 'three'
import {group,shape,box,oval,batch} from './toys.ts'
import {houses,trees,places} from '../world/walk.ts'
import {tuft} from './wild-grass.ts'

type CottageFinish={
 wall:number,wood:number,trim:number,frost:number,planter:number,
 flowers:readonly number[],lights:readonly number[],berry:number,step:number
}
const honey:CottageFinish={
 wall:0xffdfa0,wood:0x955033,trim:0xe99d5c,frost:0xfff8ef,planter:0xc77843,
 flowers:[0xffce48,0xfc6153],lights:[0xf95448,0xffe779,0xfdf8ed],berry:0xe34841,step:0xcb8850
}
export function cottage(root:T.Group,x:number,z=-4,paint?:number,finish:CottageFinish=honey){
 const g=group(root,x,0,z)
 g.rotation.y=x<0?.16:-.16
 const roof=paint??(x<0?0xe35b44:0x269a90),{wood}=finish
 const tile=new T.Color(roof).multiplyScalar(.74).getHex()
 box(g,finish.wall,0,1,0,3.18,2,2.34)
 box(g,wood,0,.155,0,3.29,.31,2.41)
 box(g,finish.trim,0,2.06,0,3.4,.24,2.64)
 for(let i=0;i<8;i++){
  box(g,finish.wall,0,2.13+i*.15,0,3.32-i*.374,.24,2.34)
 }
 if(paint===0xf34d90)g.add(atelierMesh('gable'))
 else for(let i=0;i<10;i++){
  const z=-1.385+i*.308
  shape(g,forms.roof,i%2?roof:tile,0,2.12,z,1.99,1.94,.165)
  if(i===0||i===9)continue
  shape(g,forms.roof,finish.frost,0,2.212,z,1.988,1.942,.156)
 }
 for(const s of [-1,1]){
  box(g,wood,1.49*s,1.15,1.18,.119,1.89,.11)
  box(g,wood,1.04*s,.736,1.433,.89,.151,.23)
  box(g,finish.trim,1.04*s,.79,1.531,.933,.062,.096)
  if(paint===0xf34d90)continue
  for(let j=0;j<4;j++){
   const u=s*(.76+j*.17)
   shape(g,forms.leaf,0x3c8950,u,.8,1.43,.23,.25,.21)
   oval(g,finish.flowers[j%finish.flowers.length]!,u,.931+.05*(j%2),1.472,.072)
  }
 }
 oval(g,wood,0,2.52,1.18,.342,.41,.08)
 oval(g,0xffda77,0,2.52,1.24,.277,.335,.06)
 box(g,wood,0,2.52,1.295,.55,.043,.042)
 box(g,wood,0,2.52,1.295,.042,.68,.042)
 for(let j=0;j<5;j++){
  oval(g,0x34784a,.18*Math.cos(j*1.257),1.17+.2*Math.sin(j*1.257),1.386,.109,.119,.043)
 }
 oval(g,finish.berry,0,.961,1.443,.076)
 box(g,wood,1,3,-.43,.48,1.05,.49)
 box(g,0xffc98c,1,3.54,-.43,.6,.15,.62)
 box(g,wood,0,.79,1.207,.98,1.6,.16)
 box(g,roof,0,.78,1.313,.79,1.44,.074)
 oval(g,0xffd652,.26,.69,1.39,.073)
 box(g,finish.step,0,.1,1.49,1.28,.2,.5)
 box(g,roof,0,.206,1.546,.843,.024,.282)
 // Wall sconce mounted to the door frame.
 box(g,wood,-.544,1.56,1.298,.182,.072,.316)
 box(g,0xffdf87,-.544,1.436,1.419,.154,.218,.15)
 for(const h of [1.328,1.55])box(g,0x634234,-.544,h,1.419,.195,.04,.19)
 for(const s of [-1,1]){
  box(g,wood,s*1.04,1.15,1.2,.77,.88,.12)
  box(g,0xffef98,s*1.04,1.15,1.29,.61,.72,.08)
  box(g,wood,s*1.04,1.15,1.35,.05,.72,.055)
  box(g,wood,s*1.04,1.15,1.35,.65,.05,.055)
  box(g,finish.planter,s*1.04,.7,1.37,.85,.13,.27)
 }
 for(let i=0;i<10;i++){
  const u=i*.35-1.575
  box(g,wood,u,1.93,1.313,.017,.26,.032)
  oval(g,finish.lights[i%finish.lights.length]!,u,1.81,1.318,.071)
 }
 return g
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
export function village(scene:T.Scene,orchard:T.Group[]=[]){
 const root=group(scene)
 const grain=new T.SphereGeometry(1,5,3)
 for(const x of houses)cottage(root,x)
 for(const [x,z] of trees){
  const g=group(scene,x,0,z)
  orchard.push(g)
  g.scale.set(.38,.66,.38)
  g.add(atelierMesh('apple'))
 }
 evergreen(root,0,-1.6,true)
 for(const obj of root.children)obj.scale.set(.38,.66,.38)
 let n=981
 function rand(){n=(n*16807)%2147483647;return n/2147483647}
 const sand=0xf2c684
 // Smaller courtyard surrounded by a broken border of river stones.
 oval(root,sand,0,-.004,.35,.94,.013,.81)
 const rosettes=new T.InstancedMesh(tuft('plantain'),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),54)
 rosettes.name='plaza-rosettes'
 rosettes.count=0
 scene.add(rosettes)
 const plant=new T.Object3D()
 for(let j=0;j<54;j++){
  const a=j*Math.PI/27,u=.94*Math.cos(a),v=.35+.81*Math.sin(a)
  if(Math.abs(u)<.37||Math.abs(v-.35)<.26)continue
  const size=.73+rand()*.46,offset=rand(),sprout=rand(),bloom=rand()
  oval(root,j%2?0xda9662:0xffd299,u,.009,v,.052*size,.027,.055*size).rotation.y=-a
  if(sprout<.34)continue
  const b=a+.033*(offset-.5),x=(1.036+.062*offset)*Math.cos(b),z=.35+(.916+.059*offset)*Math.sin(b)
  plant.position.set(x,0,z)
  plant.scale.set(size/span,.77*size/rise,size/span)
  plant.rotation.y=offset*6
  plant.updateMatrix()
  rosettes.setMatrixAt(rosettes.count++,plant.matrix)
  if(bloom>.45){
   const y=.123*size
   oval(root,0x4a9d4a,x,y*.48,z,.009,y*.54,.009)
   for(let k=0;k<5;k++){
    const t=b+k*1.257
    oval(root,j%3?0xfffbe5:0xff9184,x+.029*Math.cos(t),y,z+.029*Math.sin(t),.026,.029,.019).rotation.y=-t
   }
   oval(root,0xffbf28,x,y+.023,z,.022,.023,.022)
  }
 }
 for(let i=0;i<24;i++){
  const f=i/24
  oval(root,sand,.55*Math.sin(f*6),-.004,f*9,.32,.013,.48)
 }
 for(const side of [-1,1]){
  const route=gardenLane(side)
  const lane=group(root)
  lane.scale.set(1/span,1/rise,1/span)
  for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1]!,[u,v]=route[i]!
   const count=Math.ceil(Math.hypot(u-x,v-z)/.56)
   for(let k=0;k<=count;k++){
    const a=x+(u-x)*k/count,b=z+(v-z)*k/count
    oval(lane,sand,a,-.083,b,1.12,.109,1.12)
    if(k%3===1){
     oval(lane,0xe5ad75,a+side*.67,.022,b,.135,.021,.098)
     oval(lane,0xffdaa1,a+side*.57,.024,b+.19,.062,.018,.075)
    }
   }
  }
 }
 for(let i=0;i<670;i++){
  const x=rand()*21-10.5,z=rand()*21-10.5
  if(nearPond(x,z,1.15)||Math.abs(homeHeight(x,z))>.01)continue
  shape(root,grain,i%3?0xafe064:0x7dbf4b,x,.004,z,.04+rand()*.076,.006,.047).rotation.y=rand()*6
  if(i%13||nearYard(x*span,z*span)||nearMeadow(x*span,z*span)||nearStage(x*span,z*span)||Math.abs(x)<2||Math.hypot(x,z)<4.5)continue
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
