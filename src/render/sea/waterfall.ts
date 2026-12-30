import {spanFor} from '../../world/land/scale.ts'
import * as T from 'three'
import {rise} from '../../world/harbor/harbor.ts'
import {smooth} from '../../world/homes/home.ts'

export function waterfall(width:number,lip:number,h:number,time:{value:number},fromPool=false,skyTint=new T.Color(0xffffff),bank?:(x:number,z:number)=>number){
 // The island is scaled differently along Y. Measure distance in horizontal
 // island units so the bend stays circular and spray accelerates past the lip.
 const across=bank?56:24,run=bank?96:32,bend=12,fall=48
 const geo=new T.PlaneGeometry(2,1,across,run+bend+fall)
 const p=geo.attributes.position!
 const flow=new T.BufferAttribute(new Float32Array(p.count*2),2)
 // Metres from each point of the stream to a doorstep or a lane it must miss.
 const shore=new T.BufferAttribute(new Float32Array(p.count).fill(4),1)
 const radius=.25,ratio=rise/spanFor('sky'),arc=radius*Math.PI/2
 const travelTime=(s:number)=>2*s/(1+Math.sqrt(1+3*s))
 const top=.226,drop=(top+h+10)*ratio-radius
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),row=Math.floor(i/(across+1))
  const t=Math.min(row/run,1)
  const a=Math.min(1,Math.max(0,(row-run)/bend))*Math.PI/2
  const tail=Math.max(0,(row-run-bend)/fall)
  const d=drop*tail*(.4+.6*tail)
  const edge=lip+.038*Math.sin(5*u)
  const upstream=(t-1)*(edge-.32)
  const z=edge+upstream+radius*Math.sin(a)
  const y=top-(radius*(1-Math.cos(a))+d)/ratio
  // Roll the wet edges into the grass, then unfurl the sheet in free fall.
  const level=1-smooth(-.44,0,upstream)
  const x=width*(u*(1+.31*tail**2)+.1*Math.sin(t*7)*level)
  const side=.27*u**8*level,near=bank&&tail===0?Math.min(4,bank(x,z)):4
  shore.setX(i,near)
  p.setXYZ(i,x,y-side-.09*(1-smooth(0,3.4,near))+.012*Math.sin(9*u),z)
  flow.setXY(i,u,upstream+travelTime(radius*a+d))
 }
 geo.setAttribute('current',flow)
 geo.setAttribute('shore',shore)
 const mat=new T.ShaderMaterial({
  uniforms:{time,turn:{value:travelTime(arc)},inlet:{value:fromPool?.155:.036},skyTint:{value:skyTint}},
  side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  vertexShader:`
   attribute vec2 current;
   attribute float shore;
   varying float vShore;
   varying vec2 st;
   varying float row;
   uniform float time;
   void main(){
    st=current;vShore=shore;
    row=1.-uv.y;
    float phase=st.y*7.-time*3.4;
    float down=smoothstep(0.,.35,st.y);
    float wave=.012*sin(phase+st.x*4.)+.008*cos(phase*1.67-st.x*9.);
    vec3 p=position;
    p.x+=.034*sin(phase*.63+st.x*3.)*down;
    p.y+=wave*(1.-down);
    p.z+=wave*down;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 st;
   varying float row;
   varying float vShore;
   uniform float time,turn,inlet;
   uniform vec3 skyTint;
   void main(){
    float v=st.y-time*.49;
    float u=st.x+.019*sin(v*8.+st.x*7.)+.011*cos(v*14.-st.x*4.);
    float bank=smoothstep(.65,1.,abs(u));
    float down=smoothstep(-.12,turn+.12,st.y);
    float eddy=sin(7.*v+u*5.)+cos(12.*v-u*8.);
    float crest=1.-smoothstep(.045,.225,abs(st.y-.46*turn+.031*eddy));
    float stream=sin(29.*u+sin(4.*v))*.5+.5*cos(54.*u-3.*v);
    float thread=smoothstep(.52,.99,stream)*smoothstep(-.65,.7,eddy);
    float foam=smoothstep(.14,.8,sin(26.*v+1.4*eddy)+.56*stream);
    vec3 col=mix(vec3(.017,.54,.52),vec3(.029,.46,.79),down);
    col+=vec3(.08,.18,.14)*(bank+.23*eddy+.38*stream);
    col=mix(col,vec3(.71,.96,1.),smoothstep(.6,.97,row));
    float white=crest*(.44+.56*foam)+bank*(.32+.43*foam)
               +thread*(.31+.49*down)+.09*foam*(1.-down);
    col=mix(col,vec3(.98,1.,1.),clamp(white,0.,1.));
    // Water parts around homes and lanes behind a ruffled white lip.
    float lap=vShore+.09*sin(13.*st.x+time*1.3)+.07*sin(9.*st.y-time*1.7);
    col=mix(col,vec3(.98,1.,1.),(1.-smoothstep(.1,.42,lap))*.85);
    float edges=smoothstep(.0,.07,lap)*(1.-smoothstep(.93,1.04,abs(u)+.033*eddy*down));
    float mist=1.-smoothstep(.72,1.,row+.013*eddy+.026*stream);
    gl_FragColor=vec4(col*skyTint,edges*mist*smoothstep(0.,inlet,row)*.96);
    #include <colorspace_fragment>
   }`
 })
 return new T.Mesh(geo,mat)
}
