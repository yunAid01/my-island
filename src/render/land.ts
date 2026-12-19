import * as T from 'three'
import {height,ease,type Region} from '../world/terrain.ts'

const palettes:Record<Region,number[]> = {
 home:[0xffd997,0xd48453,0x90cc50,0x64ab53,0x177399,0x49ddd0],
 lava:[0x634353,0x422f41,0x724443,0x35283a,0x362644,0xb84236],
 sky:[0xe5d5fe,0x806da1,0x7dd6a5,0xc6ed8b,0x679ade,0xfbf3ff],
 ice:[0x98dcfa,0x468cc2,0xd4f6ff,0xffffff,0x155693,0x59cef1],
 amazon:[0xc9b45c,0x846447,0x5ab048,0x277f49,0x0d6266,0x40bda4],
 deep:[0x8469b9,0x3c407d,0x318e9f,0x7172c4,0x111942,0x227dad],
 desert:[0xffedb9,0xc36b39,0xffca70,0xe69347,0x087d92,0x50ded4],
 squirrel:[0xeebe65,0x8f4831,0xd8a43a,0x99b444,0x246f88,0x81d3bb]
}
function sea(id:Region,ground:T.PlaneGeometry,colors:T.Color[]){
 const geo=ground.clone(),pos=geo.attributes.position!
 const depths=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  depths[i]=-.7-pos.getY(i)
  // Stretch the last ocean ring only. The shore samples must stay aligned.
  if(Math.abs(pos.getX(i))>15.99)pos.setX(i,Math.sign(pos.getX(i))*105)
  if(Math.abs(pos.getZ(i))>15.99)pos.setZ(i,Math.sign(pos.getZ(i))*105)
  pos.setY(i,-.7)
 }
 geo.setAttribute('depthAt',new T.BufferAttribute(depths,1))
 const material=new T.ShaderMaterial({
  uniforms:{time:{value:0},deep:{value:colors[4]},shallow:{value:colors[5]}},
  vertexShader:`
  attribute float depthAt;
  varying float depthV;
  varying vec2 point;
  void main(){
    depthV=depthAt;point=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  uniform float time;
  uniform vec3 deep,shallow;
  varying float depthV;
  varying vec2 point;
  void main(){
    vec2 p=point;
    float tide=sin(time*1.65+p.x*1.7+sin(p.y*1.7))*.08;
    float d=depthV+tide;
    float wave=sin(10.*p.y+time*1.8+sin(p.x*2.+time))*.5+.5;
    float glint=pow(wave,16.)*smoothstep(.66,1.,sin(p.x*2.4+p.y*1.4-time));
    vec3 c=mix(shallow,deep,smoothstep(.0,3.4,depthV+length(p)*.04-.4));
    c+=(.19*glint+.02*wave)*(1.-smoothstep(13.,31.,length(p)));
    c=mix(c,deep,smoothstep(13.,26.,length(p)));
    float rim=1.-smoothstep(.04,.18,d);
    rim+=.55*(1.-smoothstep(.015,.064,abs(d-.32)))*wave;
    gl_FragColor=vec4(mix(c,vec3(.9,1.,.96),min(rim,.94)),1.);
    #include <colorspace_fragment>
  }`
 })
 return new T.Mesh(geo,material)
}
export function landscape(parent:T.Object3D,id:Region,seed:number){
 const colors=palettes[id].map(c=>new T.Color(c))
 const [sand,rock,grass,summit]=colors as [T.Color,T.Color,T.Color,T.Color]
 if(id==='sky'){
  const sky=new T.Mesh(new T.PlaneGeometry(220,220),new T.MeshBasicMaterial({color:0x83c6ed}))
  sky.rotation.x=-Math.PI/2
  sky.position.y=-10
  parent.add(sky)
  return (_time:number)=>{}
 }
 const geo=new T.PlaneGeometry(32,32,196,196)
 geo.rotateX(-Math.PI/2)
 const pos=geo.attributes.position!,rgb=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  pos.setY(i,height(id,x,z,seed))
 }
 geo.computeVertexNormals()
 const shade=new T.Color(),fire=new T.Color(0xff5a12)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
  const steep=1-geo.attributes.normal!.getY(i)
  const fleck=Math.sin(13*x+19*z)*.036+.052*Math.sin(2*x+Math.cos(z*4))*Math.cos(z*2)
  shade.copy(grass).lerp(summit,ease(.25,4,y)).lerp(rock,ease(.13,.49,steep))
  if(id!=='sky')shade.lerp(sand,1-ease(-.41,-.17,y))
  if(id==='lava'){
   const vein=Math.abs(Math.sin(Math.atan2(z+2,x)*3+.37*Math.sin(y*1.7)+fleck))
   if(Math.hypot(x,z+2)<1.56||vein<.123&&y>.37)shade.copy(fire)
  }
  shade.multiplyScalar(1+fleck+.039*Math.sin(y*15))
  shade.toArray(rgb,3*i)
 }
 geo.setAttribute('color',new T.BufferAttribute(rgb,3))
 const land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.92}))
 land.receiveShadow=land.castShadow=true
 parent.add(land)
 const water=sea(id,geo,colors)

 parent.add(water)

 return (t:number)=>{water.material.uniforms.time!.value=t}
}
