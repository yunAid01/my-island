import {carve} from './carvings.ts'
import {motion} from '../world/riding.ts'
import * as T from 'three'
import {batch,group,oval,shape} from './toys.ts'
import {mode} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'
import type {passage} from '../world/passage.ts'

const skies={sky:0x4daee8,ice:0x657ed7,lava:0xe66848,amazon:0x49b9ae,squirrel:0xfa9877,deep:0x043e85,desert:0xef9040,home:0x68cced}
const haze={sky:0xfff2e4,ice:0xc2fff4,lava:0xffcb95,amazon:0xc7f8ea,squirrel:0xffddb0,deep:0x148ea4,desert:0xffe3ae,home:0xe0faf8}

export function crossing(scene:T.Scene,id:Region){
 const root=group(scene),scenery=group(root)
 const dive=id==='deep',sail=id==='amazon',fly=mode(id)==='fly'
 const time={value:0}
 const globe=new T.Mesh(new T.SphereGeometry(220,40,22),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{top:{value:new T.Color(skies[id])},mist:{value:new T.Color(haze[id])},time},
  vertexShader:`varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;uniform vec3 top,mist;uniform float time;
  void main(){
   vec3 d=normalize(dir);
   vec3 sky=mix(mist,top,smoothstep(-.08,.55,d.y));
   float sun=max(dot(d,normalize(vec3(.9,.23,-.54))),0.);
   sky+=vec3(1.,.83,.43)*(.49*pow(sun,18.)+smoothstep(.994,.996,sun));
   ${dive?'sky*=.36+.42*(1.+d.y);sky+=vec3(.02,.21,.24)*pow(abs(sin(12.*d.x+7.*d.y+time*.48)),10.);':''}
   gl_FragColor=vec4(sky,1.);
   #include <colorspace_fragment>
  }`
 }))
 globe.renderOrder=-3
 root.add(globe)
 const surface=new T.PlaneGeometry(320,222,240,148)
 surface.rotateX(-Math.PI/2)
 const ocean=new T.Mesh(surface,new T.ShaderMaterial({
  uniforms:{time,tint:{value:new T.Color(dive?0x064071:id==='lava'?0x783755:0x137b9b)},mist:{value:new T.Color(haze[id])}},
  vertexShader:`uniform float time;varying vec3 point;
   void main(){
    vec3 p=position;
    p.y+=.085*sin(p.x*1.4-time*2.+p.z*.7)+.07*cos(p.z*1.8+time);
    point=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`uniform float time;uniform vec3 tint,mist;varying vec3 point;
   void main(){
    vec2 p=point.xz;
    float swell=sin(p.x*.81+sin(p.y*1.5+time)+time*1.26)+cos(2.5*p.y-.77*time);
    float shimmer=pow(max(0.,sin(p.y*5.+swell*2.+time)*cos(swell*.9+p.x*.83)),9.);
    vec3 sea=tint*(1.+.135*swell)+vec3(.054,.24,.29)*(.5+.5*sin(p.x*.3+p.y*.38+swell*.26))+shimmer*.8;
    gl_FragColor=vec4(mix(sea,mist,smoothstep(18.,85.,distance(cameraPosition,point))),1.);
    #include <colorspace_fragment>
   }`
 }))
 ocean.position.set(59,dive?-9:0,0)
 root.add(ocean)
 const peak=new T.ConeGeometry(1,1,9)
 for(let i=0;i<42;i++){
  const x=i*4-22,s=i%2?1:-1,z=s*(14+12*(1+Math.sin(i*7.23)))
  const g=group(scenery,x,dive?-9:0,z)
  const w=2+.72*Math.sin(i*5)
  if(!dive){
   oval(g,0xffda92,0,0,0,2*w,.71,1.64*w)
   oval(g,id==='ice'?0xd3ffff:0x539d60,0,.46,0,1.83*w,.83,1.56*w)
   for(let j=-1;j<=1;j++){
    const h=(sail?3:7)+3*Math.cos(i+j*4)
    shape(g,peak,id==='ice'?0x86cbf0:id==='lava'?0x733e4a:0x408274,j*w,h*.5,0,w,h,w)
    if(id==='ice'||id==='lava')shape(g,peak,id==='ice'?0xffffff:0xff8032,j*w,h*.87,0,w*.34,h*.32,w*.34)
   }
  }else{
   for(let j=-3;j<=3;j++)oval(g,i%2?0xff889c:0xa68fff,j*.62,1,0,.29,2+Math.cos(j),.29).rotation.z=-j*.17
  }
  if(fly){
   const bank=group(scenery,x,5+4*Math.sin(i*3.5),s*(7+8*(1+Math.cos(i*7))))
   for(let k=-3;k<=3;k++)oval(bank,i%4?0xfff8ee:0xd9efff,k*1.09,.43*Math.cos(k),0,1.89,1.05+Math.cos(k)*.78,1.58)
  }
 }
 batch(scenery)
 const traces=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({
  color:dive?0x99faff:id==='lava'?0xffdc60:0xfffeed,transparent:true,opacity:.69
 }),100)
 traces.frustumCulled=false;root.add(traces)
 const obj=new T.Object3D()
 const school=group(root)
 if(dive)for(let j=0;j<45;j++){
  const fish=group(school,j*2.92,1.83*Math.sin(j*7),-5-2*Math.cos(j*2))
  carve('leaf',fish,j%3?0xffb82b:0x83efed,0,0,0,.54,.245,.215)
  carve('wing',fish,0xf78253,.51,0,0,.14,.31,.084)
  carve('eye',fish,0x203645,-.32,.05,.17,.047)
 }
 batch(school)
 const camera=new T.PerspectiveCamera(42,1,.1,320)
 function draw(f:ReturnType<typeof passage>,t:number,mount:T.Group){
  time.value=t
  const x=f.distance,z=3.21*Math.sin(x*.095)
  const y=sail?.179+.07*Math.cos(t*2):dive?1.21*Math.cos(x*.11):7+1.47*Math.sin(x*.125)
  const pos=mount.position
  pos.set(x,y,z)
  const trajectory=motion(x,id)
  mount.rotation.set(-trajectory.bank,trajectory.yaw,trajectory.pitch,'YXZ')
  globe.position.copy(pos)
  school.position.set(-f.u*15,Math.sin(t),z)
  for(let i=0;i<traces.count;i++){
   const u=(t*.79+i*.618)%1,s=i%2?1:-1
   obj.position.set(-1.16-u*6,dive?u*4:fly?-.54+.27*Math.sin(i):.008,s*(.46+u*(1.3+Math.sin(i))))
   if(!sail)obj.position.applyEuler(mount.rotation)
   obj.position.x+=x;obj.position.z+=z
   if(!sail)obj.position.y+=y
   const w=(1-u)*.089
   obj.scale.set(dive?w:fly?.38:.24,fly?.018:w,fly?.021:w)
   obj.updateMatrix();traces.setMatrixAt(i,obj.matrix)
  }
  traces.instanceMatrix.needsUpdate=true
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  const radius=(8.3+1.45*Math.sin(f.u*12.56))*Math.max(1,.93/camera.aspect)
  const a=f.angle,h=f.elevation
  camera.position.set(x+radius*Math.sin(a)*Math.cos(h),y+.65+radius*Math.sin(h),z+radius*Math.cos(a)*Math.cos(h))
  camera.lookAt(x+.28,y+.62,z)
  return camera
 }
 return {root,draw}
}
