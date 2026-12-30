import {islandWeather} from '../../island-time.ts'
import * as T from 'three'
import {nightfall} from '../../world/sky/sunlight.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {lathe} from './plants.ts'

// What the glasshouse and the insect house share indoors: light that follows
// the clock outside, raised beds, labels, and little things that drift.
export type Bed={x:number,z:number,w:number,d:number}
export function daylight(scene:T.Scene,x:number,z:number,sky:number,ground:number){
 const sun=new T.DirectionalLight(0xfff2da,2.15),fill=new T.HemisphereLight(sky,ground,1.6)
 sun.position.set(-7,22,13);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;sun.shadow.bias=-.0004
 Object.assign(sun.shadow.camera,{left:-x-3,right:x+3,top:z+5,bottom:-z-5,near:1,far:52});scene.add(sun,fill)
 const lamps:T.PointLight[]=[],base:number[]=[]
 return {
  lamp(color:number,power:number,far:number,px:number,py:number,pz:number){const l=new T.PointLight(color,power,far,1.5);l.position.set(px,py,pz);scene.add(l);lamps.push(l);base.push(power)},
  light(now:number){const {night}=nightfall(now,islandWeather());sun.intensity=2.15-.95*night;fill.intensity=1.6-.5*night;lamps.forEach((l,i)=>{l.intensity=base[i]!*(1+.9*night)})}
 }
}
// A bed with rounded stones or boards round it, filled to `high`.
export function bed(k:Joiner,b:Bed,soil:number,edge:number,high=.3,joint=0x7a6d5c){
 k.stones(edge,b.x,0,b.z,b.w*2,high,b.d*2,1,.46,joint);k.box(soil,b.x,high,b.z,b.w*2-.22,.06,b.d*2-.22,undefined,0)
 for(let i=0;i<26;i++)k.ball(soil,b.x+(k.roll()-.5)*(b.w*2-.6),high,b.z+(k.roll()-.5)*(b.d*2-.6),.22+.2*k.roll(),.09,.2+.12*k.roll())
}
// Paving with a border, in colours that change from tile to tile.
export function paved(k:Joiner,x:number,z:number,colors:readonly number[],trim:number,step=.9){
 k.box(trim,0,-.17,.04,x*2+.3,.26,z*2+.34)
 const nx=Math.round(x*2/step),nz=Math.round(z*2/step),w=x*2/nx,d=z*2/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)k.box(colors[(i*2+j*3+(k.roll()>.7?1:0))%colors.length]!,-x+(i+.5)*w,-.02,-z+(j+.5)*d,w-.025,.05,d-.025,undefined,.03)
}
export function pathway(k:Joiner,points:readonly (readonly [number,number])[],c:number,edge:number){
 for(const [i,[x,z]] of points.entries()){lathe(k,edge,x,.0,z,[[.56,0],[.56,.045],[0,.05]],14);lathe(k,c,x,.01,z,[[.49,0],[.47,.05],[0,.055]],9+i%4)}
}
// Soft lawns round the beds, dotted with daisies; you walk straight over them.
export function lawns(k:Joiner,beds:readonly Bed[],green:readonly number[],edge:number){
 for(const [i,b] of beds.entries())k.within(b.x,0,b.z,{},()=>{
  const w=b.w+.75,d=b.d+.8,wave=(a:number)=>1+.035*Math.sin(a*5+i)
  k.loft(edge,[[-.02,w+.12,d+.12],[.022,w+.12,d+.12],[.026,w,d]],3,wave);k.loft(green[i%green.length]!,[[0,w,d],[.04,w,d],[.045,w-.1,d-.1]],3,wave)
  for(let j=0;j<22;j++){const a=j*.2856+i,x=(b.w+.42)*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6,z=(b.d+.45)*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6;if(j%3)k.ball(j%2?0x5fa850:0x8fce62,x,.07,z,.09,.07,.09);else{k.ball([0xffffff,0xffd45c,0xffb3c8][(i+j)%3]!,x,.1,z,.075,.03,.075);k.ball(0xf5a93c,x,.125,z,.028)}}
 })
}
// Many copies of one small shape, moved together every frame.
export function drift(scene:T.Object3D,geometry:T.BufferGeometry,material:T.Material,count:number,place:(o:T.Object3D,i:number,t:number)=>void){
 const mesh=new T.InstancedMesh(geometry,material,count),o=new T.Object3D();mesh.frustumCulled=false;scene.add(mesh)
 return (t:number)=>{for(let i=0;i<count;i++){o.rotation.set(0,0,0);o.scale.setScalar(1);place(o,i,t);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)}mesh.instanceMatrix.needsUpdate=true}
}
export const glowing=(color:number,power=1)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:power,roughness:.5})
