import * as T from 'three'
import {streetLamps,streetLight} from '../world/high-street.ts'
import {span,rise} from '../world/harbor.ts'
import {ground} from '../world/journey.ts'
import {group,shape,box,batch} from './toys.ts'

function lamp(home:T.Scene,at:{x:number,z:number},material:T.MeshStandardMaterial){
 const root=group(home,at.x/span,(ground('home',0,at.x,at.z)??0)/rise,at.z/span)
 root.name='새잎 가로등'
 root.scale.set(1/span,1/rise,1/span)
 const metal=group(root),pine=0x24504a,gold=0xdca357
 function collar(y:number,r:number,base:number,h:number,color=gold,sides=8){
  return shape(metal,new T.CylinderGeometry(r,base,h,sides),color,0,y,0)
 }
 collar(.11,.31,.36,.22,0xbd9570)
 collar(.34,.156,.26,.26,pine)
 collar(.49,.165,.16,.065)
 collar(1.58,.074,.129,2.17,pine)
 collar(2.36,.105,.1,.07)
 collar(2.56,.315,.11,.26,pine,6)
 collar(2.705,.348,.326,.054,gold,6)
 const glass=new T.Mesh(new T.CylinderGeometry(.398,.292,.749,6),
  material)
 glass.position.y=3.092
 root.add(glass)
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3,post=group(metal)
  post.rotation.y=a
  box(post,pine,0,3.09,.347,.046,.793,.046).rotation.x=.135
  box(post,gold,0,3.26,.375,.067,.081,.066).rotation.z=.785
 }
 collar(3.495,.482,.454,.079,gold,6)
 collar(3.666,.097,.527,.295,pine,6)
 collar(3.843,.078,.114,.104)
 collar(3.958,.009,.085,.162,pine,6)
 const leaf=new T.Shape()
 leaf.moveTo(0,0);leaf.quadraticCurveTo(.13,.24,.38,.21)
 leaf.quadraticCurveTo(.28,-.018,0,0)
 shape(metal,new T.ExtrudeGeometry(leaf,{depth:.034,bevelEnabled:false}),gold,0,3.93,0)
 batch(metal,true)
 return root
}

// Each lantern has a soft ground pool, while only the nearest lamp supplies
// dynamic illumination. The number of point-light shaders never grows.
const poolGeo=new T.PlaneGeometry(8,8).rotateX(-Math.PI/2)
export function streetLamp(home:T.Scene){
 const glass=new T.MeshStandardMaterial({color:0xffde99,emissive:0xffb844,roughness:.36})
 const level={value:0}
 const halo=new T.ShaderMaterial({
  uniforms:{level},transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float level;varying vec2 p;
  void main(){
   float d=length(p);
   gl_FragColor=vec4(.99,.58,.18,level*.28*(1.-smoothstep(.06,1.,d)));
   #include <colorspace_fragment>
  }`,
  blending:T.AdditiveBlending
 })
 const roots=streetLamps.map(at=>{
  const root=lamp(home,at,glass)
  const glow=new T.Mesh(poolGeo,halo)
  glow.name='street-glow';glow.position.y=.055;root.add(glow)
  return root
 })
 const light=new T.PointLight(0xffbf62,0,6.8,1.75)
 roots[0]!.add(light)
 light.position.set(-.12,2.78,.05)
 let nearest=roots[0]!
 return (now:number,focus?:{x:number,z:number})=>{
  level.value=streetLight(now)
  glass.emissiveIntensity=.05+level.value*1.92
  if(focus){
   let d=Infinity,index=0
   streetLamps.forEach((at,i)=>{
    const distance=(at.x-focus.x)**2+(at.z-focus.z)**2
    if(distance<d){d=distance;index=i}
   })
   const next=roots[index]!
   if(next!==nearest){next.add(light);nearest=next}
  }
  light.visible=level.value>0
  light.intensity=level.value*17
 }
}