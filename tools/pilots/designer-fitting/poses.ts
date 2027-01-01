import * as T from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {dressPlayer} from '../../../src/render/player-clothes.ts'
import {applyAvatar} from '../../../src/render/people/player-avatar.ts'
import {daylight} from '../../../src/render/sky/daylight.ts'
import {clothes} from '../../../src/world/wardrobe/player-clothes.ts'
// One row for each look, one column for each view or motion. ?ids=a,b&poses=front,sit&zoom=1
// ?looks=seo,park puts one character in each column; ?tilt=42 looks down like the walking lens (30 zoomed in, 42 zoomed out).
import {drawnReady} from '../../../src/render/avatar/arrive.ts'
await drawnReady
const query=new URLSearchParams(location.search)
const ids=(query.get('ids')??'kd_t1_white,kd_t1_black,kd_lemon,kd_track,kd_wave').split(',')
const looks=query.get('looks')?.split(','),tilt=Number(query.get('tilt')??6.3)*Math.PI/180
const poses=looks?looks.map(()=>query.get('pose')??'front'):(query.get('poses')??'front,turn,side,back').split(','),avatar=query.get('avatar')??undefined
const width=innerWidth,height=innerHeight,scene=new T.Scene();scene.background=new T.Color(0xeaf1e9)
daylight(scene,1024)
const row=2.5,col=Number(query.get("col")??2.2),rows=ids.length,half=Math.max(rows*row/2,poses.length*col/2*height/width)
const cam=new T.OrthographicCamera(-half*width/height,half*width/height,half,-half,.1,60)
const mid=(rows-1)*row/2+1.12;cam.position.set(0,mid+18*Math.tan(tilt),18);cam.lookAt(0,mid,0)
if(query.has('close')){const y=Number(query.get('close'));cam.zoom=Number(query.get('zoom')??2);cam.position.y=mid+y+1;cam.lookAt(0,mid+y,0);cam.updateProjectionMatrix()}
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(width,height);document.body.append(renderer.domElement)
const yaw:Record<string,number>={front:0,turn:-.6,side:-Math.PI/2,back:Math.PI}
ids.forEach((id,r)=>poses.forEach((pose,c)=>{
 const a=friend(scene,(query.get('who')??'mix')==='mix'?r%2===1:query.get('who')==='1')
 const look=looks?.[c]??avatar;if(look)applyAvatar(a.root,look)
 dressPlayer(a.root,clothes.findIndex(o=>o.id===id))
 a.root.position.set((c-(poses.length-1)/2)*col,(rows-1-r)*row,0);a.root.rotation.y=yaw[pose]??-.6
 if(pose==='walk')for(let i=0;i<14;i++)a.animate(1+i/30,1,false,.09)
 // Twice: a hat tucks in the hair under it on the frame after it is put on.
 else for(let i=0;i<2;i++)a.animate(1,0,pose==='wave',0,pose==='rod'?'rod':'')
 if(pose==='sit')a.ridePose(2,new T.Quaternion())
 if(pose==='sitside'){a.ridePose(2,new T.Quaternion());a.root.rotation.y=-1.35}
 if(['chair','picnic','swing'].includes(pose)){const sit=pose as 'chair';a.play(sit,1,9,-1);a.animate(1,0,false);a.play(sit,1,9,-1)}
 if(pose==='cast')a.cast({phase:'wait',seconds:.5} as never)
 if(pose==='pull')a.cast({phase:'pull',seconds:.4} as never)
 if(pose==='tea')a.snack({kind:'tea',age:1.7})
 if(pose==='swim')a.swim(1,true)
 if(pose==='cradle')a.cradle()
}))
renderer.render(scene,cam);document.body.dataset.ready='1'
