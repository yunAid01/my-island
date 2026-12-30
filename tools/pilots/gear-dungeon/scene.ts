import * as T from 'three'
import {gearModel} from '../../../src/render/gear-dungeon/gear-model.ts'
import {dungeonModel} from '../../../src/render/gear-dungeon/dungeon-model.ts'
import {gearKinds,kindNames,tiers,type GearChoice} from '../../../src/world/gear-dungeon/gear.ts'
import {dungeon} from '../../../src/world/gear-dungeon/routes.ts'
import type {DungeonRun} from '../../../src/world/gear-dungeon/run.ts'
import {box,group} from '../../../src/render/pets/toys.ts'
function label(text:string,width=2.5,color='#433a49'){
 const c=document.createElement('canvas');c.width=512;c.height=100
 const p=c.getContext('2d')!;p.fillStyle='#fff5df';p.beginPath();p.roundRect(4,4,504,92,23);p.fill();p.strokeStyle='#ac9377';p.lineWidth=5;p.stroke()
 p.fillStyle=color;p.font='600 45px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(text,256,50,490)
 const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}))
 sprite.scale.set(width,width*.195,1);return sprite
}
export function stage(target:HTMLElement){
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping
 target.append(renderer.domElement)
 const scene=new T.Scene(),root=group(scene),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
 scene.add(new T.HemisphereLight(0xfff4de,0x778fa9,2.75));const sun=new T.DirectionalLight(0xffe9cb,2.35);sun.position.set(-7,12,9);sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;scene.add(sun)
 let mode:'gear'|'compare'|'dungeon'|'inspect'='gear',turn=.12,m:ReturnType<typeof dungeonModel>|null=null
 const clear=()=>{root.traverse(o=>{if(o instanceof T.Sprite){o.material.map?.dispose();o.material.dispose()} else if(o instanceof T.Mesh&&o.userData.ownGeometry)o.geometry.dispose()});root.clear();m=null}
 function position(){
  const w=target.clientWidth,h=target.clientHeight,aspect=Math.max(.3,w/h)
  const size=mode==='dungeon'?Math.max(10.5,7.9/aspect):Math.max(3.3,(mode==='gear'?6.8:mode==='inspect'?1.8:5.1)/aspect)
  camera.left=-size*aspect;camera.right=size*aspect;camera.top=size;camera.bottom=-size;camera.updateProjectionMatrix()
  const aim=mode==='dungeon'?new T.Vector3(0,.7,-1.1):new T.Vector3(0,1.55,0),radius=mode==='dungeon'?22:14
  camera.up.set(0,1,0);camera.position.set(Math.sin(turn)*radius,mode==='dungeon'?15.5:6.5,Math.cos(turn)*radius);camera.lookAt(aim)
 }
 function draw(){renderer.render(scene,camera)}
 const resize=()=>{renderer.setSize(target.clientWidth,target.clientHeight,false);position();draw()}
 const obs=new ResizeObserver(resize);obs.observe(target)
 function displayGear(c:GearChoice,compare=false){
  mode=compare?'compare':'gear';turn=.12;clear();scene.background=new T.Color(0xe4ecdf)
  const rows=compare?[{...c,tier:tiers[0]},{...c,tier:tiers[4]},{...c,tier:tiers[9]}]:gearKinds.map(kind=>({...c,kind}))
  box(root,0xcfc8b2,0,-.2,0,compare?10.1:13.5,.32,4.65)
  rows.forEach((item,i)=>{
   const x=(i-(rows.length-1)/2)*(compare?3.2:2.55),g=group(root,x,.03,0)
   const selected=compare||item.kind===c.kind
   box(g,selected?0xf1cf88:0xfff5df,0,.15,0,compare?2.85:2.32,.3,2.8)
   box(g,selected?0x83b598:0xd7d1be,0,.34,0,compare?2.5:2.12,.09,2.4)
   gearModel(g,item).position.y=.4
   const l=label(compare?item.tier+'단계':kindNames[item.kind],compare?2.25:2.15);l.position.set(0,.18,1.64);g.add(l)
  })
  position();draw()
 }
 function displayDungeon(run:DungeonRun){
  mode='dungeon';turn=.55;clear();scene.background=new T.Color(0xc5d9df)
  m=dungeonModel(root,run.island);m.sync(run)
  const d=dungeon(run.island)
  for(const node of d.nodes){const l=label(node.id==='secret'?'? 숨은 방':node.label,1.85);l.position.set(node.x,node.h+1.08,node.z+.4);root.add(l)}
  position();draw()
 }
 function inspect(c:GearChoice){mode='inspect';clear();scene.background=new T.Color(0xe4ecdf);gearModel(root,c);position();draw()}
 function view(side:string){
  const dirs:Record<string,[number,number,number]>={front:[0,0,1],back:[0,0,-1],left:[-1,0,0],right:[1,0,0],top:[0,1,0],bottom:[0,-1,0]}
  const d=dirs[side];if(!d)return
  const aim=mode==='dungeon'?new T.Vector3(0,.7,-1.1):new T.Vector3(0,1.55,0)
  camera.up.set(0,1,0);if(side==='top'||side==='bottom')camera.up.set(0,0,side==='top'?-1:1)
  camera.position.copy(aim).add(new T.Vector3(...d).multiplyScalar(24));camera.lookAt(aim);draw()
 }
 return {displayGear,displayDungeon,inspect,view,stats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries}),sync(run:DungeonRun){m?.sync(run);draw()},rotate(){turn+=Math.PI/3;position();draw()}}
}
