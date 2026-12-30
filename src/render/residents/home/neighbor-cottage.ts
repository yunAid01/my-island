import {atelierMesh} from '../../atelier/atelier.ts'
import * as T from 'three'
import {memberName,memberWorld} from '../../../world/homes/house-lots.ts'
import {homeAngle} from '../../../world/homestead/sites.ts'
import {homeLots} from '../../../world/talk/community.ts'
import {mainRole,residents} from '../../../world/residents/roster/neighbors.ts'
import {mainHomes} from '../../../world/homes/main-homes.ts'
import {box,group,oval,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {cottage} from '../../plaza/village.ts'

const roofById=new Map([
 ['kang',0x429858],['park-pup',0xde4135],['min',0x56afb8]
])
const roseFinish={
 wall:0xffcadb,wood:0x99415c,trim:0xff78a4,frost:0xff97bc,planter:0xce446f,
 flowers:[0xff488f,0xffedf2,0xf655ac],lights:[0xff5396,0xfff3ed,0xff95c1],
 berry:0xffdbe5,step:0xdb7393
}
const limeFinish={
 wall:0xe3f8bb,wood:0x586337,trim:0xb8e66d,frost:0xc5ed8a,planter:0x70a44c,
 flowers:[0xffefaa,0xfffff1,0xffb644],lights:[0xfff5ba,0xe4f7a8,0xffdaa3],
 berry:0xffb344,step:0x8dad52
}
const spire=new T.ConeGeometry(1,1,8)
const bell=new T.LatheGeometry([[.03,.24],[.1,.18],[.12,.07],[.17,.03],[.17,0],[.14,.01],[.09,.1]].map(([x,y])=>new T.Vector2(x,y)),16)

function doorSign(cabin:T.Group,name:string,role?:2|3){
 // A single painted face per house, outside the string lights.
 const rose=role===2,lime=role===3,z=role?1.83:1.412
 if(role)for(const side of [-1,1])box(cabin,rose?0x94345a:0x537438,.51*side,1.87,1.524,.065,.083,.57)
 box(cabin,rose?0x94345a:lime?0x537438:0x80472c,0,1.86,z,1.43,.41,.14)
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=144
 const pen=canvas.getContext('2d')!
 pen.fillStyle=rose?'#fff3fa':lime?'#f4ffe0':'#fff2cf'
 pen.beginPath();pen.roundRect(0,0,384,144,24);pen.fill()
 pen.font='900 94px Jua,sans-serif'
 pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle=rose?'#872344':lime?'#37572b':'#673923'
 pen.fillText(name+'의 집',192,78,355)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(1.34,.35),new T.MeshBasicMaterial({map,alphaTest:.5}))
 sign.position.set(0,1.86,z+.076)
 cabin.add(sign)
}

function rosePorch(cabin:T.Group){
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const bloom=atelierMesh('posy')
   bloom.position.set(side*(.765+j*.27),.796,1.465)
   bloom.rotation.y=.29*j*side
   bloom.scale.setScalar(.38)
   cabin.add(bloom)
  }
 }
 const tree=atelierMesh('cherry')
 tree.position.set(1.77,0,-1.57)
 tree.scale.set(.87,.83,.87)
 cabin.add(tree)
 carve('roseHeart',cabin,0xffedf2,0,1.18,1.445,.131,.12,.036)
 // A little open bell tower over the front ridge, clear of the rear extension.
 const tower=group(cabin,0,3.38,.8)
 tower.name='rose-belfry'
 box(tower,0xff86ad,0,0,0,.73,.35,.72)
 for(const y of [.18,.72])box(tower,0xfff2ea,0,y,0,.83,.085,.83)
 for(const s of [-1,1])for(const d of [-1,1])box(tower,0xffb8ca,.31*s,.45,.31*d,.079,.56,.079)
 box(tower,0x99415c,0,.644,0,.029,.19,.029)
 shape(tower,bell,0xffbb35,0,.353,0)
 oval(tower,0xffd873,0,.341,0,.056)
 shape(tower,spire,0xf34d90,0,1.087,0,.626,.712,.626).rotation.y=Math.PI/8
 carve('roseHeart',tower,0xff8aaa,0,1.504,0,.123,.102,.06)
}

// The little balcony has a paw-shaped crest, trailing leaves and a pitched trellis.
function siruBalcony(cabin:T.Group){
 const deck=group(cabin,0,2.097,1.407)
 deck.name='siru-balcony'
 const wood=limeFinish.wood,cream=0xfffae7,leaf=0x53914b
 box(deck,wood,0,0,0,1.79,.117,.556)
 box(deck,cream,0,.05,.016,1.81,.064,.568)
 box(deck,cream,0,.345,.251,1.81,.058,.073)
 for(let j=-4;j<=4;j++)box(deck,cream,j*.201,.194,.25,.047,.292,.046)
 for(const s of [-1,1]){
  box(deck,wood,.8*s,.438,.249,.078,.858,.078)
  box(deck,leaf,.467*s,.99,.021,1.056,.115,.719).rotation.z=-s*.38
  box(deck,cream,.467*s,.99,.38,1.087,.091,.064).rotation.z=-s*.38
  for(let i=0;i<5;i++){
   const dx=.77*s+.071*Math.sin(i*2.15),dy=.69-i*.161
   carve('leaf',deck,i%2?0xaee342:leaf,dx,dy,.308,.121,.082,.033).rotation.z=i%2?-.586:.537
   if(i%2)oval(deck,0xffbd36,dx,dy-.057,.366,.052)
  }
  carve('leaf',deck,leaf,.122*s,1.279,.25,.159,.078,.045).rotation.z=s*.492
 }
 carve('paw',deck,wood,0,.227,.306,.116,.092,.044)
 for(const side of [-1,0,1])oval(deck,wood,.122*side,.375-.044*Math.abs(side),.31,.047,.061,.031)
}

export function neighborCottage(lot:T.Group,i:number){
 const {id,name}=residents[i]![0]!,x=homeLots[i]![0]
 const role=mainRole(id),rose=role===2,lime=role===3
 const roof=role?mainHomes[role]!.roof:roofById.get(id)
 const cabin=cottage(lot,0,0,roof,rose?roseFinish:lime?limeFinish:undefined,i)
 cabin.rotation.y=role?homeAngle(x):x<0?.15:-.15
 // A lot carries its owner's name, never that of somebody from another world.
 const sign=role&&memberWorld()?memberName(role):name
 if(sign)doorSign(cabin,sign,role)
 if(rose)rosePorch(cabin)
 if(lime)siruBalcony(cabin)
 // Walk from the rotated threshold to the lane in level world space.
 // The big homes have a road of their own.
 if(role)return cabin
 const stones=[0xe6b488,0xf4d4ac]
 for(let j=0;j<5;j++){
  const step=box(lot,stones[j%2]!,-Math.sign(x)*(.27-.057*j),
   .006,1.928+.445*j,1.05-.054*j,.038,.405)
  step.rotation.y=cabin.rotation.y*(1-j/4)
 }
 return cabin
}
