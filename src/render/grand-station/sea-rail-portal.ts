import * as T from 'three'
import {joiner} from '../parts/house-kit.ts'
import {arch} from './kit.ts'
import {expressGate as gate,expressGatePoint,expressGateYaw,expressWorld} from '../../world/homestead/west-express.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {span,rise} from '../../world/harbor/harbor.ts'

const obsidian=0x323f59,ash=0x586679,brass=0xcbb47c,glow=0x9bf4ff
// Original dungeon-gate vocabulary: stone voussoirs, fluted piers, brass
// inlay and a compass-like crystal. A railway clearance arch, not a doorway
// scaled up blindly. Open water pier spans all the way to the seabed.
export function seaRailPortal(parent:T.Group,site:{x:number,z:number}){
 const root=new T.Group();root.name='west-express-portal';parent.add(root)
 const [u,v]=expressGatePoint,p=expressWorld(site,[u,v]),k=joiner(827)
 root.position.set(u,0,v);root.rotation.y=expressGateYaw
 const {innerRadius:r,spring:h,deck:y,outerRadius:R,plinthHalf:w,depth:d}=gate
 const floor=homeHeight(p.x/span,p.z/span)*rise-highlandLevel,bottom=floor-.3
 k.box(ash,0,.215,0,w*2,.43,d)
 k.box(obsidian,0,-.25,0,6.3,.5,1.85)
 for(const s of [-1,1]){
  const x=s*(r+.35)
  k.box(ash,x,(bottom-.45)/2,0,1.45,-.45-bottom,1.65)
  k.box(obsidian,x,bottom+.2,0,1.85,.4,2)
  k.box(ash,x,-.57,0,2,.3,2.1)
  k.box(obsidian,x,(h+y)/2,0,.7,h-y,1.24)
  k.box(ash,x,y+.18,0,1.04,.36,1.55)
  k.box(brass,x,y+.42,0,.86,.13,1.45)
  k.box(ash,x,h-.11,0,.92,.25,1.43)
  for(const side of [-1,1]){
   k.box(ash,x+side*.24,2,0,.12,2.48,1.36)
   k.box(brass,x+side*.24,2,-.70,.055,1.92,.04)
  }
  for(let i=0;i<3;i++)k.box(i%2?brass:ash,x,1+i*.84,-.71,.32,.14,.05,{rz:i%2?Math.PI/4:0})
 }
 arch(k,obsidian,0,h,0,(r+R)/2,R-r,20,ash,1.28)
 // Small crown with a supported crystal; no hovering masonry.
 k.box(ash,0,h+R-.09,0,1,.41,1.2)
 k.box(brass,0,h+R+.14,0,.78,.12,.7)
 k.box(obsidian,0,h+R+.27,0,.55,.14,.54)
 const stone=k.bake('west-portal-stone');root.add(stone)
 const gem=new T.Mesh(new T.OctahedronGeometry(.39),new T.MeshStandardMaterial({color:glow,emissive:0x4bc5de,emissiveIntensity:1.5,roughness:.3}))
 gem.position.y=h+R+.72;gem.scale.y=1.25;root.add(gem)
 // Shape the light to the arch exactly. Single unlit shader with a soft
 // center, animated-looking radial rings and pinprick stars; no scene bloom.
 const pane=new T.Shape();pane.moveTo(-r,y);pane.lineTo(r,y);pane.lineTo(r,h);pane.absarc(0,h,r,0,Math.PI,false);pane.closePath()
 const geom=new T.ShapeGeometry(pane,32)
 // ShapeGeometry UVs are coordinates in metres, normalize in shader.
 const field=new T.Mesh(geom,new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{radius:{value:r},spring:{value:h},base:{value:y},time:{value:0}},
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float radius,spring,base,time;varying vec2 p;
  void main(){
   vec2 q=vec2(p.x/radius,(p.y-(spring+base)*.5)/(spring+radius-base)*2.);
   float r=length(q),a=atan(q.y,q.x+.0001);
   float ed=max(abs(p.x)/radius,length(vec2(p.x,max(0.,p.y-spring)))/radius);
   float band=.5+.5*sin(5.*a+15.*r-time*.52+.7*sin(a*3.+time*.18));
   float rings=1.-smoothstep(.015,.045,abs(r-.71));
   float marks=step(.45,cos(26.*a+time*.15))*rings;
   float star=pow(max(0.,cos(a*8.+r*15.)),24.)*pow(max(0.,sin(r*39.)),10.);
   vec3 c=mix(vec3(.018,.025,.12),vec3(.075,.38,.55),band*.7);
   c+=vec3(.15,.87,1.)*(marks*.5+star*.7+smoothstep(.80,1.,ed)*.8);
   c+=vec3(.75,.9,1.)*exp(-r*r*10.)*.52;
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 field.position.z=-.025;field.name='west-portal-field';root.add(field)
 const rimPath=[new T.Vector3(-r,y,-.12),new T.Vector3(-r,h,-.12)]
 for(let i=1;i<=32;i++){const a=Math.PI-i*Math.PI/32;rimPath.push(new T.Vector3(r*Math.cos(a),h+r*Math.sin(a),-.12))}
 rimPath.push(new T.Vector3(r,y,-.12))
 // Thin visible light edge. Tube follows the exact boundary; use a polyline
 // curve to avoid smoothing the tangent differently from the stone.
 const curve=new T.CurvePath<T.Vector3>()
 rimPath.slice(1).forEach((p,i)=>curve.add(new T.LineCurve3(rimPath[i]!,p)))
 const edge=new T.Mesh(new T.TubeGeometry(curve,48,.05,5,false),new T.MeshBasicMaterial({color:glow}));root.add(edge)
 return (t:number)=>{field.material.uniforms.time!.value=t;gem.rotation.y=t*.25}
}
