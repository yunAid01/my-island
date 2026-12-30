import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {surfaceLift,tideUniform} from '../sea/surf.ts'

type Pile=readonly [x:number,z:number,radius:number]
export function pileWash(root:T.Object3D,piles:Pile[],time:{value:number}){
 // All piles of one crossing share one draw. The positions stay at the pile
 // centres and the vertex shader spreads each wave at the current tide.
 const xyz:number[]=[],impact:number[]=[],indices:number[]=[]
 for(const [x,z,r] of piles){
  const depth=-.7-homeHeight(x/span,z/span)
  if(depth<.035)continue
  const n=24
  for(let layer=0;layer<3;layer++){
   const start=xyz.length/3
   for(let i=0;i<=n;i++){
    const a=Math.PI*2*i/n
    for(const edge of [0,1]){
     xyz.push(x,-.7*rise,z)
     impact.push(a,layer*2+edge,r,depth)
    }
    const j=start+2*i
    if(i<n)indices.push(j,j+1,j+2,j+2,j+1,j+3)
   }
  }
 }
 if(!indices.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('impact',new T.Float32BufferAttribute(impact,4))
 g.setIndex(indices);g.computeBoundingSphere();g.boundingSphere!.radius+=2
 const mat=new T.ShaderMaterial({
  uniforms:{time,tide:tideUniform(time)},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  vertexShader:`
   uniform float time;
   uniform vec4 tide;
   attribute vec4 impact;
   varying vec3 surf;
   void main(){
    vec2 point=position.xz/${span.toFixed(7)};
    float depthAt=impact.w;
    ${surfaceLift}
    float a=impact.x,layer=floor(impact.y*.5),edge=mod(impact.y,2.);
    vec2 dir=vec2(cos(a),sin(a));
    float phase=tide.x+bend;
    float crest=tide.y*(.5+.5*cos(phase)),wind=.5-.5*dot(dir,vec2(.889,.458));
    float chop=sin(5.*a+phase)+.6*sin(9.*a-phase*2.);
    float cycle=fract(phase/6.2831853+.5*layer);
    float shade=1.-smoothstep(20.,62.,length((modelViewMatrix*vec4(position,1.)).xyz));
    float spread=.025+cycle*(.59+.53*wind+.09*chop);
    float height=.055;
    float strength=(.36+.64*tide.y)*sin(cycle*3.14159)*(.42+.52*wind)*(.82+.18*chop);
    float radius=impact.z+spread+edge*(.08+.09*wind+.016*chop);
    if(layer>1.5){
     radius=impact.z-.025+edge*(.21+.15*wind+.055*chop);
     height+=edge*(.095+pow(crest,3.)*(.21+.37*wind)*(.8+.37*chop));
     strength=(.48+.45*crest)*(.72+.28*wind);
    }
    vec3 p=position+vec3(dir.x*radius,lift*${rise.toFixed(2)}+height,dir.y*radius);
    surf=vec3(edge,shade*strength,layer);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 surf;
   void main(){
    float alpha=surf.y*(1.-smoothstep(.48,1.,surf.x));
    if(surf.z<1.5)alpha*=smoothstep(0.,.25,surf.x);
    if(alpha<.03)discard;
    gl_FragColor=vec4(mix(vec3(.39,.93,.88),vec3(.95,1.,.96),surf.x+.3),alpha);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(g,mat);mesh.name='pile-wash';mesh.renderOrder=1;root.add(mesh)
}
