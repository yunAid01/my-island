import * as T from 'three'
import type {Ground} from './boards.ts'

// Come as close as the whole board, its trays and the friend across allow,
// then slide the picture so it sits in the space the buttons leave free.
export function frameBoard(camera:T.PerspectiveCamera,size:{width:number,height:number},insets:{top:number,bottom:number,side:number},g:Ground,above:boolean,z:number){
 const aspect=size.width/size.height,tall=aspect<.95,lean=(above?86:tall?58:50)*Math.PI/180
 const aim=new T.Vector3(0,0,above?z:tall?-.1:-.25),way=new T.Vector3(0,Math.sin(lean),Math.cos(lean)),p=new T.Vector3()
 const w=g.wide/2+.12,d=g.deep/2+.36,points:[number,number,number][]=[[-w,0,z-d],[w,0,z-d],[-w,0,z+d],[w,0,z+d],[-w,.4,z-d],[w,.4,z-d]]
 if(!above)points.push([-.5,1.2,-2.16],[.5,1.2,-2.16])
 camera.aspect=aspect;camera.clearViewOffset()
 const side=1-2*(tall?6:insets.side)/size.width,room=2*(size.height-insets.top-insets.bottom-10)/size.height
 let near=2,far=16,top=0,low=0
 for(let i=0;i<22;i++){
  const mid=(near+far)/2;camera.position.copy(aim).addScaledVector(way,mid);camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
  let x=0;top=-9;low=9
  for(const q of points){p.set(...q).project(camera);x=Math.max(x,Math.abs(p.x));top=Math.max(top,p.y);low=Math.min(low,p.y)}
  if(x>side||top-low>room)near=mid;else far=mid
 }
 // Middle of the free space, measured from the middle of the screen.
 const free=(insets.bottom-insets.top)/size.height,shift=free-(top+low)/2
 camera.setViewOffset(size.width,size.height,0,shift*size.height/2,size.width,size.height);camera.updateMatrixWorld(true)
}
