import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {islandWeather,islandSky} from '../../island-time.ts'
import {nightfall,sunlight,type SunTone} from '../../world/sky/sunlight.ts'
import {windowGlow} from '../parts/window-glow.ts'

// Sun / ambient / light bounced from the ground / edge light.
const sky:Record<Region,[number,number,number,number]>={
 home:[0xffedce,0xe3f3ff,0xf5d9c4,0xffedbe],
 ice:[0xfff3df,0xe1efff,0xc2e6ff,0x96ecff],
 lava:[0xffddbd,0xe5d9ff,0xff9884,0xffb278],
 amazon:[0xffecb8,0xe5f5ff,0xc2deb2,0xd6ff94],
 deep:[0xc5f4ff,0xc3f0ff,0x92aedb,0x7fffe6],
 moon:[0xe3defe,0xc7cffb,0xada0d2,0x93f4ff],
 sky:[0xffedd7,0xfff8ff,0xf1e4ff,0xffdffc],
 desert:[0xffefcf,0xf4f8ff,0xffcc95,0xffc988],
 squirrel:[0xffe1bf,0xfff4ea,0xe7c398,0xffcb81]
}

// Multipliers for the key, sky, ground, rim and unlit surfaces, then
// reflected light and horizon. Moon and underwater scenes supply their own sky.
const tones:Record<SunTone,number[]>={
 morning:[0xffdaa6,0xf5deed,0xffbb94,0xffdfbc,0xffd4bd,0xffa069,0xffbd9e],
 day:    [0xffffff,0xffffff,0xffffff,0xffffff,0xffffff,0x000000,0x96e3ec],
 sunset: [0xffa05e,0xefafcb,0xff8a77,0xffad60,0xff9775,0xff7232,0xff8f6c],
 dusk:   [0xa17cc9,0xbc98df,0xb47ec3,0xff9561,0x836fae,0xbb558c,0x8e6dbe],
 // Blue-violet rather than grey, so stone keeps a hue and warm lamps stand out.
 night:  [0x7d90ee,0x8f9ae6,0x8872bd,0xa3b0ff,0x3d4a86,0x000000,0x141b42]
}

// Dusk and night use lower intensity as well as cooler colors.
const strength:Record<SunTone,readonly [number,number,number]>={
 morning:[1,1,1],day:[1,1,1],sunset:[.94,.95,.96],dusk:[.77,.87,.87],night:[.56,.77,.78]
}

// Shader materials and nested scenes share live colors only within this game.
const skies=new WeakMap<T.Object3D,{tint:T.Color,glow:T.Color}>()
export function skyFor(node:T.Object3D){
 let parent:T.Object3D|null=node
 while(parent){
  const colors=skies.get(parent)
  if(colors)return colors
  parent=parent.parent
 }
 return {tint:new T.Color(0xffffff),glow:new T.Color(0)}
}

export function daylight(scene:T.Scene,shadowSize:number){
 const sun=new T.DirectionalLight(0xffedce,2.16)
 const skyLight=new T.HemisphereLight(0xecf7ff,0xffdfc7,1.5)
 const rim=new T.DirectionalLight(0xffedbe,.64)
 const direction=new T.Vector3(99,155,85)
 const aim=direction.clone(),up=new T.Vector3(0,1,0)
 const along=new T.Vector3(),east=new T.Vector3(),north=new T.Vector3()
 const camera=sun.shadow.camera
 sun.position.copy(direction)
 rim.position.set(-5,4,-7)
 sun.castShadow=true
 sun.shadow.normalBias=.02
 sun.shadow.mapSize.set(shadowSize,shadowSize)
 scene.add(sun,sun.target,skyLight,rim)
 const air={tint:new T.Color(0xffffff),glow:new T.Color(0)}
 skies.set(scene,air)
 const horizon=scene.background instanceof T.Color?scene.background:new T.Color(0x96e3ec)
 const palette=[sun.color,skyLight.color,skyLight.groundColor,rim.color,air.tint,air.glow,horizon]
 const goals=palette.map(c=>c.clone())
 const mixColor=new T.Color()
 const lights=[sun,skyLight,rim] as const,baseIntensity=[2.16,1.5,.64]
 const goalIntensity=baseIntensity.slice()
 let region:Region|undefined,radius=0,second:number|undefined
 function update(id:Region,focus:T.Vector3,wide:boolean,dt:number,epochMs?:number){
  const sample=epochMs===undefined?undefined:Math.floor(epochMs/1000)
  const k=sample!==undefined&&second===undefined?1:1-Math.exp(-4*dt)
  if(id!==region||sample!==second){
   const local=id!=='moon'&&id!=='deep'&&epochMs!==undefined
   const {from,to,mix,hour}=sunlight(local?epochMs:3*3600000,local?islandWeather():null)
   goals.forEach((c,i)=>{
    c.setHex(tones[from][i]!).lerp(mixColor.setHex(tones[to][i]!),mix)
    if(i<4)c.multiply(mixColor.setHex(sky[id][i]!))
   })
   lights.forEach((_,i)=>{goalIntensity[i]=baseIntensity[i]!*T.MathUtils.lerp(strength[from][i]!,strength[to][i]!,mix)})
   if(local){
    const {cloud,haze}=islandSky()
    goalIntensity[0]=goalIntensity[0]!*(1-.38*cloud)
    goals[6]!.lerp(mixColor.setHex(0xa5b9c9),haze*.48)
    const angle=(hour-12)*Math.PI/12,altitude=Math.cos(angle)
    const slant=id==='home'?55*Math.max(0,altitude):0
    aim.set(slant-146*Math.sin(angle),62+93*Math.max(0,altitude)+51*Math.max(0,-altitude),85)
   }else aim.set(99,155,85)
   // Previews run without a clock and must not switch the village lights.
   if(epochMs!==undefined)windowGlow(local?nightfall(epochMs,islandWeather()).night:.85)
   region=id
   second=sample
  }
  palette.forEach((c,i)=>c.lerp(goals[i]!,k))
  lights.forEach((l,i)=>{l.intensity=T.MathUtils.lerp(l.intensity,goalIntensity[i]!,k)})
  direction.lerp(aim,k)
  along.copy(direction).normalize()
  east.crossVectors(up,along).normalize()
  north.crossVectors(along,east).normalize()
  const span=wide?138:32
  if(radius!==span){
   radius=span
   Object.assign(camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:405})
   camera.updateProjectionMatrix()
   sun.shadow.bias=wide?-.00035:-.00009
  }
  // Snap the light in shadow-camera space. Feet stay sharp during a follow shot.
  const texel=2*span/sun.shadow.mapSize.x
  const snap=(axis:T.Vector3)=>texel*Math.round(focus.dot(axis)/texel)
  const target=sun.target.position.set(0,0,0)
  if(!wide)target.addScaledVector(east,snap(east)).addScaledVector(north,snap(north)).addScaledVector(along,snap(along))
  sun.position.copy(target).add(direction)
 }
 update('home',sun.target.position,true,0)
 return {sun,update}
}

const groundPlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const shadowInk=new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 vertexShader:`varying vec2 p;
 void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;
 void main(){
  float d=dot(p,p);
  float opacity=.14*(1.-smoothstep(.02,.99,d))+.18*(1.-smoothstep(0.,.24,d));
  gl_FragColor=vec4(.043,.023,.055,opacity);
  #include <colorspace_fragment>
 }`
})
export function contactShade(parent:T.Group,size:number){
 const mesh=new T.Mesh(groundPlane,shadowInk)
 mesh.name='contact-shade'
 mesh.position.y=.016
 mesh.renderOrder=-2
 parent.add(mesh)
 // `drop`: how far below somebody in flight the ground or the sea lies.
 return (height=0,enabled=true,drop=0)=>{
  mesh.visible=enabled
  const roll=parent.rotation.z
  mesh.position.set(-drop*Math.sin(roll),.016-drop*Math.cos(roll),0);mesh.rotation.z=-roll
  const w=size/(1+.39*Math.max(0,height))
  mesh.scale.set(drop?size*1.9:w,1,drop?size*2.3:w*.65)
 }
}
