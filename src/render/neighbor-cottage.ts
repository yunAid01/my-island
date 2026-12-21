import * as T from 'three'
import {homeLots} from '../world/community.ts'
import {residents} from '../world/neighbors.ts'
import {group,box,oval} from './toys.ts'
import {carve} from './carvings.ts'
import {cottage} from './village.ts'

const roofById=new Map([
 ['kang',0x429858],['park-pup',0xde4135],['min',0x56afb8],['hyoseon',0xf34d90]
])
const roseFinish={
 wall:0xffcadb,wood:0x99415c,trim:0xff78a4,frost:0xff97bc,planter:0xce446f,
 flowers:[0xff488f,0xffedf2,0xf655ac],lights:[0xff5396,0xfff3ed,0xff95c1],
 berry:0xffdbe5,step:0xdb7393
}

function doorSign(cabin:T.Group,name:string,rose:boolean){
 // A single painted face per house, outside the string lights.
 box(cabin,rose?0x94345a:0x80472c,0,1.86,1.412,1.43,.41,.14)
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=144
 const pen=canvas.getContext('2d')!
 pen.fillStyle=rose?'#fff3fa':'#fff2cf'
 pen.beginPath();pen.roundRect(0,0,384,144,24);pen.fill()
 pen.font='900 94px sans-serif'
 pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle=rose?'#872344':'#673923'
 pen.fillText(name+'의 집',192,78,355)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(1.34,.35),new T.MeshBasicMaterial({map,alphaTest:.5}))
 sign.position.set(0,1.86,1.488)
 cabin.add(sign)
}

function rosePorch(cabin:T.Group){
 // Folded double bow fastened above the attic window.
 const ribbon=group(cabin,0,3.337,1.56)
 for(const s of [-1,1]){
  const loop=group(ribbon,.237*s,.034,0)
  loop.rotation.z=.26*s
  oval(loop,0x99415c,0,0,0,.271,.183,.091)
  oval(loop,0xff488f,0,0,.023,.251,.164,.105)
  oval(loop,0xff97bc,.042*s,.062,.111,.128,.053,.024)
  box(ribbon,0xce446f,s*.196,-.138,-.019,.142,.42,.076).rotation.z=.88*s
  // Alternating blossoms sit in the existing sill box, clear of the walkway.
  for(let j=0;j<3;j++){
   const bloom=group(cabin,s*(.768+j*.266),.951+(j%2)*.064,1.54)
   bloom.rotation.x=-.44
   for(let k=0;k<5;k++){
    const a=k*Math.PI*.4
    oval(bloom,roseFinish.flowers[j]!,Math.sin(a)*.069,Math.cos(a)*.069,0,.056,.076,.032).rotation.z=-a
   }
   oval(bloom,0xffda77,0,0,.04,.048)
  }
 }
 carve('roseHeart',ribbon,0xffedf2,0,0,.11,.144,.13,.064)
 carve('roseHeart',cabin,0xffedf2,0,1.18,1.445,.131,.12,.036)
}

export function neighborCottage(lot:T.Group,i:number){
 const {id,name}=residents[i]![0]!,x=homeLots[i]![0]
 const rose=id==='hyoseon'
 const cabin=cottage(lot,0,0,roofById.get(id),rose?roseFinish:undefined)
 cabin.rotation.y=x<0?.15:-.15
 doorSign(cabin,name,rose)
 if(rose)rosePorch(cabin)
 // Walk from the rotated threshold to the lane in level world space.
 const stones=rose?[0xe489a4,0xffc6d2]:[0xe6b488,0xf4d4ac]
 for(let j=0;j<5;j++){
  const step=box(lot,stones[j%2]!,-Math.sign(x)*(.27-.057*j),
   .006,1.928+.445*j,1.05-.054*j,.038,.405)
  step.rotation.y=cabin.rotation.y*(1-j/4)
 }
 return cabin
}
