import * as T from 'three'
import {parkSea} from '../park-sea.ts'
import {group,shape} from '../../pets/toys.ts'
import {cut} from '../../vehicles/transport.ts'
import {pi,sides,plum,oak,berry,cream,foam,cube,wheel,block,rope,paint} from './paint.ts'

// A low, scalloped shelf at the tideline. All of the promenades are level.
export function shore(root:T.Group){
 const water=parkSea()
 root.add(water.sea)
 const sand=new T.Group()
 const ring=(w:number,d:number,c:number,y:number,noise:number)=>{
  const outline=Array.from({length:160},(_,i):[number,number]=>{
   const a=i*pi/80
   const ripple=noise*(.44*Math.sin(a*13)+.28*Math.cos(a*19))
   const u=Math.cos(a),v=Math.sin(a)
   const radius=((u/w)**14+(v/d)**14)**(-1/14)+ripple
   return [radius*u,radius*v+28]
  })
  cut(sand,c,outline,.23,0,0,y-.115).rotation.x=-pi/2
 }
 ring(70.12,48.15,foam,-.533,1.1)
 ring(69.4,47.86,0xf7d58c,-.477,1)
 ring(68.88,47.44,0xffe3a3,-.396,.97)
 ring(68.13,46.21,0x9fce67,-.238,.42)
 ring(67.67,45.78,0xbfe479,-.113,.38)
 root.add(paint(sand,'park-shore'))
 const flashes=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xa2f4e9}),124)
 flashes.name='park-ripples'
 const stamp=new T.Object3D()
 for(let i=0;i<flashes.count;i++){
  const a=i*2.4,r=1.16+(i%11)*.065
  stamp.position.set(77*Math.cos(a)*r,-.591,52*Math.sin(a)*r-28)
  stamp.scale.set(.33+(i%7)*.127,.02,.051+(i%3)*.049)
  stamp.rotation.y=Math.sin(i)*.33
  stamp.updateMatrix()
  flashes.setMatrixAt(i,stamp.matrix)
 }
 root.add(flashes)
 return {flashes,water}
}
 export function paving(){
 // The square itself is part of the park's street plan. Only its compass,
 // the same one as on the home plaza, is laid here, flush with the stones.
 const g=new T.Group()
 for(const [r,c,y] of [[3,0xd18d5e,-.0068],[2.87,0xffe6b8,-.005],[2.66,0xe9a767,-.0032]] as const)
  shape(g,new T.CircleGeometry(r,64),c,0,y,7).rotation.x=-pi/2
 const compass=group(g,0,-.0008,7)
 for(let i=0;i<8;i++){
  const ray=group(compass)
  ray.rotation.y=i*pi/4
  const l=i%2?1.64:2.33
  for(const s of sides){
   const path=new T.Shape([new T.Vector2(0,0),new T.Vector2(s*.65,.61),new T.Vector2(0,l)])
   shape(ray,new T.ShapeGeometry(path),s<0?0xfff5dc:0xffe6a9,0,i%2?-.001:0,0).rotation.x=-pi/2
  }
  const star=group(ray,.93,0,2.198)
  block(star,cream,0,-.0005,0,.182,.001,.182).rotation.y=pi/4
 }
 const floor=paint(g,'park-promenade')
 floor.castShadow=false
 return floor
}
export function pier(){
 const g=new T.Group()
 block(g,oak,0,-.276,18.712,4.573,.355,8.726)
 for(let i=0;i<22;i++){
  const z=14.91+i*.383
  block(g,i%3?0xd88751:0xe8995c,0,-.065,z,4.794,.118,.369)
  for(const s of sides)block(g,plum,s*1.813,-.007,z,.077,.012,.071)
 }
 for(const s of sides){
  for(let i=0;i<5;i++){
   const z=14.968+i*1.984
   block(g,oak,s*2.206,-.029,z,.29,1.488,.289)
   block(g,cream,s*2.206,.644,z,.346,.181,.345)
   block(g,berry,s*2.206,.44,z,.313,.124,.315)
   if(i<4)rope(g,cream,.047,[[s*2.206,.543,z],[s*2.206,.248,z+.992],[s*2.206,.543,z+1.984]])
  }
  shape(g,wheel,berry,s*2.206,.019,21.878,.437,.437,.81).rotation.y=pi/2
 }
 return paint(g,'park-pier')
}
