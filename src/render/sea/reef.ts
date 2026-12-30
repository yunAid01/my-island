import {spanFor,expeditionScale} from '../../world/land/scale.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import * as T from 'three'
import {height} from '../../world/land/terrain.ts'
import {rise} from '../../world/harbor/harbor.ts'
import {group,oval,box,batch} from '../pets/toys.ts'

export function reef(parent:T.Object3D,seed:number){
 const span=spanFor('deep')
 const roads=islandPaths('deep',seed)
 const village=group(parent)
 const ground=(x:number,z:number)=>height('deep',x/span,z/span,seed)*rise
 const pearl=0xfff3cd,gold=0xffbe57
 const roofs=[0xff7497,0x996bee,0x38d7ce,0xff966a]
 const dome=new T.SphereGeometry(1,32,20)
 const glass=new T.MeshPhongMaterial({color:0x96faff,opacity:.135,transparent:true,depthWrite:false,shininess:95})
 const halo=new T.TorusGeometry(1,.014,6,48)
 const rim=new T.MeshBasicMaterial({color:0x9afaff,transparent:true,opacity:.5})
 function bubble(x:number,y:number,z:number,r:number){
  const g=group(parent,x/span,y/rise,z/span)
  g.scale.set(r/span,r/rise,r/span)
  g.add(new T.Mesh(dome,glass),new T.Mesh(halo,rim))
 }
 function house(x:number,z:number,r:number,i:number){
  x*=expeditionScale;z*=expeditionScale
  if(roads.near(x,z,r*1.98+1.7)||roads.stops.some(s=>Math.hypot(x-s.marker.x,z-s.marker.z)<r*1.35+4))return
  const y=ground(x,z)
  const g=group(village,x/span,y/rise,z/span)
  g.scale.set(r/span,r/rise,r/span)
  const color=roofs[i%4]!
  oval(g,0x376785,0,-.42,0,1.3,.82,1.18)
  oval(g,pearl,0,.56,0,1,1.1,.92)
  for(let k=0;k<9;k++){
   const a=k*2*Math.PI/9
   oval(g,color,.44*Math.cos(a),1.31,.44*Math.sin(a),.57,.61,.57)
  }
  oval(g,gold,0,1.8,0,.37,.47,.37)
  oval(g,0xb3ffff,0,2.22,0,.22)
  oval(g,0x21607b,0,.41,.88,.29,.51,.127)
  for(const s of [-1,1]){
   oval(g,gold,s*.59,.77,.76,.208,.208,.09)
   oval(g,0x5debf0,s*.59,.77,.796,.159,.159,.08)
   for(let k=-1;k<2;k++)oval(g,0xff7194,s*1.08+k*.13,.47,0,.105,.73-.17*Math.abs(k),.1).rotation.z=-k*.49
  }
  box(g,0xffc893,0,.094,1.12,.91,.13,.36)
  bubble(x,y+.5*r,z,1.98*r)
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  house(31*Math.cos(a),29*Math.sin(a),2.24+.68*Math.cos(3*a),i)
 }
 for(const s of [-1,1]){
  house(19+s*7,40,2.35,s+1)
  house(s*8,-7,4.1,0)
  house(s*13,-11,3,1)
 }
 house(0,-11,6,2)
 const rays=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthWrite:false,depthTest:false,transparent:true,uniforms:{seconds:{value:0}},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;uniform float seconds;
   void main(){
    float x=st.x-.24*st.y+.013*sin(seconds*.48+st.y*4.);
    float shafts=pow(.5+.5*sin(31.*x+sin(65.*x+seconds*.44)+seconds*.26),4.);
    float edge=smoothstep(.25,.8,distance(st,vec2(.5,.59)));
    vec3 water=mix(vec3(.02,.15,.32),vec3(.17,.77,.85),st.y);
    gl_FragColor=vec4(water+vec3(.45,.5,.4)*shafts,.16+.31*edge+.25*st.y*shafts);
   }`
 }))
 rays.frustumCulled=false;rays.renderOrder=100
 parent.add(rays)
 batch(village)
 return (t:number)=>{rays.material.uniforms.seconds!.value=t}
}
