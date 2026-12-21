import * as T from 'three'
import type {Region} from '../world/terrain.ts'

// Sun / ambient / light bounced from the ground / edge light.
const sky:Record<Region,[number,number,number,number]>={
 home:[0xffedce,0xecf7ff,0xffdfc7,0xffedbe],
 ice:[0xfff3df,0xe1efff,0xc2e6ff,0x96ecff],
 lava:[0xffddbd,0xe5d9ff,0xff9884,0xffb278],
 amazon:[0xffecb8,0xe5f5ff,0xc2deb2,0xd6ff94],
 deep:[0xc5f4ff,0xc3f0ff,0x92aedb,0x7fffe6],
 moon:[0xe3defe,0xc7cffb,0xada0d2,0x93f4ff],
 sky:[0xffedd7,0xfff8ff,0xf1e4ff,0xffdffc],
 desert:[0xffefcf,0xf4f8ff,0xffcc95,0xffc988],
 squirrel:[0xffe1bf,0xfff4ea,0xe7c398,0xffcb81]
}

export function daylight(scene:T.Scene,shadowSize:number){
 const sun=new T.DirectionalLight(0xffedce,2.16)
 const skyLight=new T.HemisphereLight(0xecf7ff,0xffdfc7,1.5)
 const rim=new T.DirectionalLight(0xffedbe,.64)
 const direction=new T.Vector3(99,155,85)
 const along=direction.clone().normalize()
 const east=new T.Vector3().crossVectors(new T.Vector3(0,1,0),along).normalize()
 const north=new T.Vector3().crossVectors(along,east).normalize()
 const camera=sun.shadow.camera
 sun.position.copy(direction)
 rim.position.set(-5,4,-7)
 sun.castShadow=true
 sun.shadow.normalBias=.02
 sun.shadow.mapSize.set(shadowSize,shadowSize)
 scene.add(sun,sun.target,skyLight,rim)
 const palette=[sun.color,skyLight.color,skyLight.groundColor,rim.color]
 const goals=palette.map(c=>c.clone())
 let region:Region|undefined,radius=0
 function update(id:Region,focus:T.Vector3,wide:boolean,dt:number){
  if(id!==region){
   goals.forEach((c,i)=>c.setHex(sky[id][i]!))
   region=id
  }
  const k=1-Math.exp(-4*dt)
  palette.forEach((c,i)=>c.lerp(goals[i]!,k))
  const span=wide?138:32
  if(radius!==span){
   radius=span
   Object.assign(camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:405})
   camera.updateProjectionMatrix()
   sun.shadow.bias=wide?-.00035:-.00009
  }
  // Snap the light in shadow-camera space. Feet stay sharp during a follow shot.
  const texel=2*span/shadowSize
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
 return (height=0,enabled=true)=>{
  mesh.visible=enabled
  const w=size/(1+.39*Math.max(0,height))
  mesh.scale.set(w,1,w*.65)
 }
}
