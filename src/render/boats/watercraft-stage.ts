import * as T from 'three'
import { waterBounds,type WatercraftKit } from '../../world/boats/watercraft.js'
import { watercraftSite } from '../../world/boats/watercraft-site.ts'
import { waterparkCabin,waterparkDeck } from '../../world/waterpark/waterpark.ts'
import { span,rise } from '../../world/harbor/harbor.ts'
import { group,box,oval,shape,batch } from '../pets/toys.ts'
type Wallet={miles:number,watercraft?:WatercraftKit}
type Host={
 state:()=>Wallet,save:()=>boolean,saveVariant?:()=>boolean,locked:()=>boolean,reset:()=>void,notice:(text:string)=>void,
 canLaunch:()=>boolean,role:()=>number,avatar:()=>string|undefined,wearing:()=>number,hat:()=>number|undefined,leave?:()=>void
}
const desc={raft:'노를 저어 천천히 바다를 한 바퀴',banana:'견인선에 이어진 통통 튀는 물놀이 보트',motorboat:'빠른 가속과 기민한 조종',yacht:'넓은 선실과 갑판, 가장 빠른 바다 산책'}
const miles=(n:number)=>n.toLocaleString('ko-KR')+'마일'
const cylinder=new T.CylinderGeometry(1,1,1,12)

// A small, original boat-club sign mounted on the actual cabin front.
// No new obstruction or shore walk tile is introduced.
export function watercraftSign(home:T.Object3D){
 const root=group(home,watercraftSite.x/span,(waterparkDeck.y+.9)/rise,(waterparkCabin.back-.08)/span)
 root.scale.set(1/span,1/rise,1/span);root.rotation.y=Math.PI
 root.name='watercraft-club'
 box(root,0xe7c993,0,1.22,0,1.25,.72,.16)
 box(root,0x207c83,0,1.22,.095,1.13,.60,.03)
 box(root,0xfff5d8,0,1.07,.117,.72,.09,.027)
 box(root,0xffdb70,-.06,1.27,.12,.055,.34,.027)
 const sail=shape(root,new T.ConeGeometry(.17,.29,3),0xfff7df,.11,1.29,.13,1,1,.15)
 sail.rotation.z=-.35
 batch(root);return root
}

function seaStage(){
 const scene=new T.Scene();scene.background=new T.Color(0xaddfe5);scene.fog=new T.Fog(0xaddfe5,34,88)
 scene.add(new T.HemisphereLight(0xfffaf0,0x75afc0,2.2))
 const sun=new T.DirectionalLight(0xfff1d8,2.1);sun.position.set(-8,14,8);scene.add(sun)
 const sea=new T.Mesh(new T.PlaneGeometry(180,180,70,70).rotateX(-Math.PI/2),new T.ShaderMaterial({
  fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{time:{value:0}}]),
  vertexShader:`
   #include <fog_pars_vertex>
   uniform float time;varying vec2 p;
   void main(){p=position.xz;vec3 v=position;
    v.y+=.11*sin(.21*p.x+.16*p.y-time*1.4)+.055*sin(-.3*p.x+.28*p.y-time*1.9);
    vec4 mvPosition=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   #include <fog_pars_fragment>
   uniform float time;varying vec2 p;
   void main(){
    float chop=sin(.7*p.x+.46*p.y-time*1.8)+.38*sin(-.64*p.x+.8*p.y+time*1.2);
    float fleck=.5+.5*sin(p.x*2.31-p.y*.93+sin(p.y*2.1+time*.43));
    float glint=pow(max(0.,sin(p.x*4.1+p.y*3.1+1.6*chop-time*2.4)),20.)*pow(fleck,3.);
    vec3 c=mix(vec3(.19,.68,.72),vec3(.08,.39,.56),smoothstep(-14.,23.,p.y));
    c+=.026*chop+glint*vec3(.15,.21,.22);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 }))
 sea.name='watercraft-sea';scene.add(sea)
 const shores=group(scene,0,-.32,-41)
 // Baked, distant coastal sandbank with a stepped stone beacon; the
 // recreational water bounds remain in front of the land.
 oval(shores,0xd8c392,0,0,0,24,.8,10)
 oval(shores,0x82bb83,0,.58,-1,21,1.2,8)
 shape(shores,cylinder,0xb0a185,-10,.4,1,2.1,1.0,2.1)
 shape(shores,cylinder,0xfff5d8,-10,2.55,1,1.25,3.7,1.25)
 shape(shores,cylinder,0xbd685c,-10,3.5,1,1.29,.56,1.29)
 shape(shores,cylinder,0x344e60,-10,4.7,1,1.4,.25,1.4)
 shape(shores,cylinder,0xf2c75f,-10,5.1,1,.72,.57,.72)
 shape(shores,new T.ConeGeometry(1.22,.77,12),0x397f89,-10,5.82,1)
 for(let i=0;i<8;i++){
  const x=-14+i*4.0,z=-1+Math.sin(i*4)*1.25
  shape(shores,cylinder,0x997045,x,1.36,z,.18,1.4,.18)
  for(const u of [-1,0,1])oval(shores,0x55976b,x+u*.52,2.15+.13*Math.cos(i*3),z,.7,.62,.75)
 }
 batch(shores)
 const buoys=group(scene)
 const add=(x:number,z:number,index:number)=>{
  const g=group(buoys,x,.02,z)
  oval(g,index%2?0xf4b54b:0xed735d,0,.06,0,.29,.24,.29)
  shape(g,cylinder,0xfff4dc,0,.28,0,.09,.34,.09)
  oval(g,0x305961,0,.46,0,.095)
 }
 let count=0
 for(let z=-waterBounds.z;z<=waterBounds.z;z+=5.5)for(const s of [-1,1])add(s*waterBounds.x,z,count++)
 for(let x=-waterBounds.x+5;x<waterBounds.x;x+=5)for(const s of [-1,1])add(x,s*waterBounds.z,count++)
 batch(buoys)
 // Short tapered foam strips open into a V behind the stern. Broken
 // segments drift and fade instead of drawing full circles on the sea.
 const wakePoints:number[]=[]
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const a=.13+i*.29,b=a+.21,xa=side*(.13+a*.72),xb=side*(.13+b*.72)
  wakePoints.push(xa-.046,0,-a,xa+.046,0,-a,xb,0,-b)
 }
 const wakeGeometry=new T.BufferGeometry();wakeGeometry.setAttribute('position',new T.Float32BufferAttribute(wakePoints,3))
 const wakes=Array.from({length:13},()=>{
  const m=new T.Mesh(wakeGeometry,new T.MeshBasicMaterial({color:0xdffff5,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
  m.visible=false;scene.add(m);return {mesh:m,born:-10}
 })
 return {scene,sea,wakes}
}
export {desc,miles,seaStage}
export type {Wallet,Host}
