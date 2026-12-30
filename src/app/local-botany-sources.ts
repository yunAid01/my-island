import * as T from 'three'
import {habitat} from '../world/land/biome.ts'
import {harbor} from '../world/harbor/harbor.ts'
import {walkingGround} from '../world/travel/journey.ts'
import {drySoil} from '../world/plaza/placement.ts'
import {species,wildPlantVisible,type Species,type Weather} from '../world/construction/garden.ts'
import {botanicalPlant} from '../render/construction-prototype/botany.ts'
import type {Region} from '../world/land/terrain.ts'
export type SourceSite={species:Species,x:number,y:number,z:number}
export function botanicalSites(region:Region,seed:number,blocked:(x:number,z:number)=>boolean=()=>false){
 if(region==='home')return []
 const ids=Object.keys(species).filter(id=>species[id as Species].island===region) as Species[]
 const port=harbor(region,seed),points=habitat(region,seed).filter(p=>p.index>=3).sort((a,b)=>Math.hypot(a.x-port.x,a.z-port.start)-Math.hypot(b.x-port.x,b.z-port.start))
 const out:SourceSite[]=[]
 for(const id of ids){
  let found:SourceSite|undefined
  for(const p of points){
   for(const [dx,dz] of [[1.25,0],[-1.25,0],[0,1.25],[0,-1.25]] as const){
    const x=p.x+dx,z=p.z+dz,y=walkingGround(region,seed,x,z)
    if(y===null||blocked(x,z)||!drySoil(region,seed,x,z,.25)||out.some(s=>Math.hypot(s.x-x,s.z-z)<3.3))continue
    found={species:id,x,y,z};break
   }
   if(found)break
  }
  if(found)out.push(found)
 }
 return out
}
export function nearbyBotanical(sites:readonly SourceSite[],region:Region,weather:Weather,hour:number,p:{x:number,z:number},only?:Species){
 if(region==='home')return undefined
 return sites.filter(s=>(!only||only===s.species)&&wildPlantVisible({species:s.species,region,hour,weather})&&Math.hypot(s.x-p.x,s.z-p.z)<=2.45).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
}
export function seedArc(a:T.Vector3,b:T.Vector3,progress:number){
 const u=T.MathUtils.clamp(progress,0,1),ease=u*u*(3-2*u)
 return a.clone().lerp(b,ease).add(new T.Vector3(0,.46*Math.sin(Math.PI*u),0))
}
export const koreanHour=(now:number)=>(new Date(now).getUTCHours()+9)%24
export function nativeBotanical(scene:T.Scene,ctx:{region:()=>Region,seed:()=>number,available:()=>boolean,weather:()=>Weather,now:()=>number,blocked:(x:number,z:number)=>boolean,player:()=>T.Object3D}){
 const layer=new T.Group();layer.name='local-expedition-botanical-sources';scene.add(layer)
 let key='',sites:SourceSite[]=[],last=-Infinity
 const seedVisual=new T.Mesh(new T.IcosahedronGeometry(.105,0),new T.MeshStandardMaterial({color:0xa57b43,roughness:.85}));seedVisual.visible=false;seedVisual.name='local-collected-seed-motion';scene.add(seedVisual)
 let collect:{from:T.Vector3,at:number,region:Region}|undefined
 function harvest(site:SourceSite){
  collect={from:new T.Vector3(site.x,site.y+.67,site.z),at:performance.now(),region:ctx.region()}
  seedVisual.position.copy(collect.from);seedVisual.visible=true
 }
 function refresh(){
  const region=ctx.region(),seed=ctx.seed(),next=region+'/'+seed
  if(next!==key){key=next;last=-Infinity;for(const o of [...layer.children]){o.traverse(m=>{if(m instanceof T.Mesh&&m.userData.ownGeometry)m.geometry.dispose()});o.removeFromParent()}
   sites=botanicalSites(region,seed,ctx.blocked)
   for(const s of sites){const plant=botanicalPlant(layer,s.species,'flower',true),bounds=new T.Box3().setFromObject(plant);plant.position.set(s.x,s.y-bounds.min.y,s.z);plant.name=s.species}
  }
  layer.visible=ctx.available()&&region!=='home'
  if(collect){
   const u=(performance.now()-collect.at)/800
   if(u>=1||collect.region!==region||!layer.visible){collect=undefined;seedVisual.visible=false}
   else{const p=ctx.player(),yaw=p.rotation.y,hand=p.position.clone().add(new T.Vector3(.35*Math.cos(yaw),1.08,-.35*Math.sin(yaw)));seedVisual.position.copy(seedArc(collect.from,hand,u));seedVisual.rotation.y=u*Math.PI*2;seedVisual.scale.setScalar(1+Math.sin(Math.PI*u)*.24)}
  }
  if(ctx.now()-last>=1000||ctx.now()<last){last=ctx.now();for(const o of layer.children)o.visible=region!=='home'&&wildPlantVisible({species:o.name as Species,region,hour:koreanHour(ctx.now()),weather:ctx.weather()})}
 }
 return {refresh,harvest,near:(only?:Species)=>ctx.available()?nearbyBotanical(sites,ctx.region(),ctx.weather(),koreanHour(ctx.now()),ctx.player().position,only):undefined}
}
