import * as T from 'three'
import {box,oval,shape,group,batch} from '../toys.ts'
import {items,type ItemKind} from '../../world/construction/catalog.ts'
const wood=0xa2774c,oak=0x68492e,cream=0xffe6c3,leaf=0x68a860,grass=0x8ba96b,rose=0xe3a5a2,blue=0x569caa,stone=0xb4aaa0,dark=0x394954
const cylinder=new T.CylinderGeometry(.5,.5,1,12)
const cone=new T.ConeGeometry(.5,1,4)
const ring=new T.TorusGeometry(.5,.055,6,24)
export const beam=box
function post(p:T.Group,x:number,z:number,h=1,c=wood){box(p,stone,x,.09,z,.3,.18,.3);box(p,c,x,h/2+.12,z,.13,h,.13)}
function plants(p:T.Group,x:number,z:number,scale=1){
 const g=group(p,x,0,z);g.scale.setScalar(scale)
 for(let i=0;i<5;i++){const a=i*2.4;const x=Math.cos(a)*.22,z=Math.sin(a)*.22
   box(g,leaf,x,.18,z,.035,.35,.035);oval(g,i%2?0xf4c55d:rose,x,.35,z,.115,.09,.115);oval(g,cream,x,.405,z,.045,.04,.045)
 }
}
export function displayTank(parent:T.Object3D){
 const g=group(parent)
 for(const x of [-.81,.81])for(const z of [-.34,.34])box(g,oak,x,.28,z,.22,.56,.22)
 box(g,wood,0,.52,0,2.1,.18,1)
 box(g,stone,0,.67,0,1.88,.12,.8)
 const glass=new T.Mesh(new T.BoxGeometry(2,.69,.87),new T.MeshStandardMaterial({color:0x79c7d2,transparent:true,opacity:.32,roughness:.2,depthWrite:false}))
 glass.position.y=1;g.add(glass)
 for(const y of [.62,1.36]){for(const z of [-.46,.46])box(g,dark,0,y,z,2.1,.08,.06)
  for(const x of [-1.02,1.02])box(g,dark,x,y,0,.06,.08,.87)}
 for(const x of [-1.02,1.02])for(const z of [-.46,.46])box(g,dark,x,.99,z,.06,.76,.06)
 for(let i=0;i<3;i++){const x=-.55+i*.48,z=i%2?.07:-.09
  oval(g,i%2?0xead07e:0xf18f66,x,.93+i*.12,z,.21,.11,.08)
  const tail=shape(g,cone,0xf1b17a,x+.15,.93+i*.12,z,.16,.19,.14);tail.rotation.z=-Math.PI/2
  oval(g,dark,x-.1,.95+i*.12,z+.07,.023,.023,.023)
 }
 plants(g,-.72,0,.4);plants(g,.68,0,.45)
 return g
}
export function itemModel(parent:T.Object3D,kind:ItemKind){
 const g=group(parent)
 if(kind==='tank'){displayTank(g);return g}
 switch(kind){
 case 'bench':
  for(const x of [-.58,.58])for(const z of [-.2,.2])box(g,oak,x,.23,z,.14,.46,.14)
  for(const z of [-.22,0,.22])box(g,wood,0,.5,z,1.6,.11,.19)
  for(const x of [-.63,.63])box(g,oak,x,.72,-.28,.11,.57,.1)
  box(g,wood,0,.84,-.29,1.6,.19,.105);box(g,wood,0,.62,-.29,1.6,.11,.105);break
 case 'tree':
  shape(g,cylinder,oak,0,1.02,0,.35,2.04,.35);oval(g,leaf,0,2.37,0,.8,1.05,.78);oval(g,0x7fba6c,-.4,2,.05,.55,.62,.56);oval(g,0x83b878,.45,2.14,.16,.55,.58,.55);break
 case 'flowers':
  box(g,stone,0,.085,0,1.1,.17,1.1);box(g,oak,0,.18,0,.94,.06,.94);plants(g,-.22,0);plants(g,.22,0,.85);break
 case 'log':
  shape(g,cylinder,oak,0,.36,0,.62,1.5,.62).rotation.z=Math.PI/2
  for(const x of [-.75,.75])shape(g,ring,cream,x,.36,0,.44,.44,.44).rotation.y=Math.PI/2
  box(g,wood,0,.6,0,1.46,.09,.5);break
 case 'fence':
  for(const x of [-.43,.43])post(g,x,0,.85)
  for(const y of [.37,.7])box(g,wood,0,y,0,1,.1,.1);break
 case 'lantern':
  post(g,0,0,1.65,dark);box(g,dark,0,1.72,0,.42,.12,.42);box(g,cream,0,1.91,0,.29,.29,.29);shape(g,cone,dark,0,2.15,0,.64,.34,.64);break
 case 'path':
  for(const [x,z,w,d] of [[-.25,-.22,.48,.43],[.25,-.22,.47,.43],[-.25,.24,.48,.43],[.25,.24,.47,.43]] as const)box(g,stone,x,.04,z,w,.08,d);break
 case 'dock':
  for(let i=0;i<12;i++)box(g,wood,0,.08,(i-5.5)*.33,2,.16,.3)
  for(const x of [-.85,.85])for(const z of [-1.6,.15,1.6]){box(g,oak,x,-.55,z,.19,1.2,.19);box(g,wood,x,.3,z,.16,.65,.16)}
  box(g,cream,0,.14,-1.84,1.8,.09,.1);break
 }
 batch(g,true)
 g.name=items[kind].name
 return g
}
