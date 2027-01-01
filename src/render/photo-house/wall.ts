import * as T from 'three'
import {displays,spotSize} from '../../world/photos/studio.ts'
import {retried} from '../../app/photos/retried.ts'
import type {Hung,IslandPhotos} from '../../app/photos/index.ts'

// The back wall: real photos that people of this world have hung up, each on
// their own part of it. A free frame keeps a pale card, so nobody takes it for broken.
function card(){
 const c=document.createElement('canvas');c.width=256;c.height=166;const g=c.getContext('2d')!
 g.fillStyle='#fff6e0';g.fillRect(0,0,256,166);g.strokeStyle='#e3cda0';g.lineWidth=5;g.setLineDash([12,9]);g.strokeRect(14,14,228,138);g.setLineDash([])
 g.fillStyle='#e6cf9f';g.beginPath();g.roundRect(82,56,92,60,12);g.roundRect(104,44,34,18,6);g.fill();g.fillStyle='#fff6e0';g.beginPath();g.arc(128,87,20,0,7);g.fill();g.fillStyle='#e6cf9f';g.beginPath();g.arc(128,87,12,0,7);g.fill()
 return c
}
const texture=(c:HTMLCanvasElement|HTMLImageElement)=>{const map=new T.Texture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;return map}
const wide=spotSize.w-.12,tall=spotSize.h-.12
export function photoWall(scene:T.Scene,z:number,people:number,photos?:()=>IslandPhotos|undefined){
 const plane=new T.PlaneGeometry(1,1),bare=new T.MeshBasicMaterial({map:texture(card())})
 const spots=displays(people).flatMap(d=>d.spots.map((p,place)=>{
  const mesh=new T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>(plane,bare);mesh.position.set(p.x,p.y,z);mesh.scale.set(wide,tall,1);mesh.name='hung-photo';scene.add(mesh)
  return {mesh,seat:d.seat,place,shown:''}
 }))
 // Only a frame whose photo changed gets a new picture.
 function fill(s:typeof spots[number],h:Hung|undefined){
  if(s.shown===(h?.id??''))return
  s.shown=h?.id??''
  if(s.mesh.material!==bare){s.mesh.material.map?.dispose();s.mesh.material.dispose()}
  if(!h){s.mesh.material=bare;s.mesh.scale.set(wide,tall,1);return}
  const ratio=h.picture.width/h.picture.height;s.mesh.material=new T.MeshBasicMaterial({map:texture(h.picture)});s.mesh.scale.set(Math.min(wide,tall*ratio),Math.min(tall,wide/ratio),1)
 }
 const load=retried(async()=>{
  const from=photos?.();if(!from)throw Error('album is not here yet')
  const {photos:hung,whole}=await from.hung()
  for(const s of spots)fill(s,hung.filter(h=>h.seat===s.seat)[s.place])
  if(!whole)throw Error('some photos are still missing')
 })
 return {refresh:load.again,tick(){const v=photos?.()?.version();if(v!==undefined)load.want(v,performance.now())}}
}
