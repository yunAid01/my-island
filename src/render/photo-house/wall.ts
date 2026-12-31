import * as T from 'three'
import {spotSize,wallSpots} from '../../world/photos/studio.ts'
import type {IslandPhotos} from '../../app/photos/index.ts'

// The back wall: real photos that people of this world have hung up. A free
// frame keeps a pale card, so nobody takes it for something broken.
function card(){
 const c=document.createElement('canvas');c.width=256;c.height=166;const g=c.getContext('2d')!
 g.fillStyle='#fff6e0';g.fillRect(0,0,256,166);g.strokeStyle='#e3cda0';g.lineWidth=5;g.setLineDash([12,9]);g.strokeRect(14,14,228,138);g.setLineDash([])
 g.fillStyle='#e6cf9f';g.beginPath();g.roundRect(82,56,92,60,12);g.roundRect(104,44,34,18,6);g.fill();g.fillStyle='#fff6e0';g.beginPath();g.arc(128,87,20,0,7);g.fill();g.fillStyle='#e6cf9f';g.beginPath();g.arc(128,87,12,0,7);g.fill()
 return c
}
const picture=(c:HTMLCanvasElement)=>{const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map}
export function photoWall(scene:T.Scene,z:number,photos?:()=>IslandPhotos|undefined){
 const plane=new T.PlaneGeometry(1,1),empty=picture(card()),bare=new T.MeshBasicMaterial({map:empty})
 const spots=wallSpots.map(p=>{const m=new T.Mesh(plane,bare);m.position.set(p.x,p.y,z);m.scale.set(spotSize.w-.12,spotSize.h-.12,1);m.name='hung-photo';scene.add(m);return m})
 let shown='',seen=-1,asking=false,failed=0
 async function refresh(){
  const from=photos?.();if(!from||asking)return
  asking=true;seen=from.version()
  try{
   const list=(await from.hung()).slice(0,spots.length),key=list.map(h=>h.id).join()
   if(key!==shown){
    shown=key
    spots.forEach((m,i)=>{
     const h=list[i],w=spotSize.w-.12,tall=spotSize.h-.12;if(m.material!==bare){m.material.map?.dispose();m.material.dispose();m.material=bare}
     if(!h){m.scale.set(w,tall,1);return}
     const ratio=h.picture.width/h.picture.height;m.material=new T.MeshBasicMaterial({map:picture(h.picture)});m.scale.set(Math.min(w,tall*ratio),Math.min(tall,w/ratio),1)
    })
   }
   failed=0
  }catch{failed++;seen=failed<3?-1:seen}
  asking=false
 }
 return {refresh:()=>{failed=0;void refresh()},tick(){const v=photos?.()?.version();if(v!==undefined&&v!==seen)void refresh()}}
}
