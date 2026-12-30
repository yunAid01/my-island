import * as T from 'three'
import {duskLevel} from '../parts/window-glow.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {tower} from '../../world/homestead/lighthouse.ts'

// What somebody resting on the deck looks out at: a painted sky over the open
// water, a low moon (or sun) ahead, and its light scattered down the waves.
// It fades in with the seat and is not drawn for anybody else.
const low=.19,noise=`
 float hash(vec2 p){p=fract(p*vec2(127.31,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);}
 float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float cloud(vec2 p){return .55*mist(p)+.3*mist(p*2.1+7.)+.15*mist(p*4.3+3.);}`
export function seascape(home:T.Object3D,at:{x:number,y:number,z:number}={x:tower.x,y:highlandLevel+tower.height,z:tower.z}){
 const night=duskLevel,time={value:0},show={value:0},root=new T.Group(),orb=new T.Vector3(0,0,1),way=new T.Vector2(0,1)
 const sky=new T.Mesh(new T.SphereGeometry(170,48,28),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{night,time,show,orb:{value:orb}},
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}`,
  fragmentShader:`uniform float night,time,show;uniform vec3 orb;varying vec3 dir;${noise}
  vec3 three(vec3 a,vec3 b,vec3 c){return night<.5?mix(a,b,night*2.):mix(b,c,night*2.-1.);}
  void main(){
   vec3 d=normalize(dir);float h=max(0.,d.y),near=max(0.,dot(d,orb));
   float dark=smoothstep(.75,1.,night);
   vec3 low=three(vec3(.80,.93,.97),vec3(1.,.70,.58),vec3(.35,.39,.68)),mid=three(vec3(.48,.76,.93),vec3(.70,.52,.78),vec3(.13,.17,.42)),high=three(vec3(.24,.55,.85),vec3(.30,.33,.66),vec3(.045,.06,.20));
   low=mix(low,vec3(.105,.145,.265),dark);mid=mix(mid,vec3(.052,.083,.175),dark);high=mix(high,vec3(.012,.025,.072),dark);
   vec3 c=mix(low,mid,smoothstep(0.,.22,h));c=mix(c,high,smoothstep(.16,.75,h));
   vec3 warm=three(vec3(1.,.96,.80),vec3(1.,.83,.58),vec3(1.,.95,.80));
   float halo=min(1.,(.24+.22*night)*pow(near,90.)+(.12+.10*night)*pow(near,14.));
   c=mix(c,warm,halo*(1.-.57*dark));
   float disc=smoothstep(.99855,.99885,near);vec2 face=(d-orb*near).xy*24.;
   c=mix(c,warm*(1.02-.10*night*cloud(face*1.4+2.)),disc);
   vec2 sheet=d.xz/(h+.16);float puff=smoothstep(.50,.80,cloud(sheet*1.15+vec2(time*.006,0.)))*smoothstep(.03,.16,h)*(1.-smoothstep(.55,.95,h));
   c=mix(c,mix(low,warm,.35+.5*pow(near,8.)),puff*(.62-.30*night)*(1.-disc*.6)*(1.-.60*dark));
   // Stars twinkle at their own pace, and a faint river of them crosses over.
   vec2 at=vec2(atan(d.x,d.z)*46.,asin(clamp(d.y,-1.,1.))*52.),cell=floor(at),q=fract(at)-.5;float r=hash(cell);
   vec2 off=(vec2(hash(cell+3.),hash(cell+9.))-.5)*.6;float band=exp(-pow((d.x*.5+d.y-.62+d.z*.35)*4.5,2.));
   float star=step(.80-.22*band,r)*smoothstep(.17,.0,length(q-off))*(.55+.45*sin(time*(1.+2.*r)+r*60.));
   c+=smoothstep(.55,1.,night)*(vec3(.95,.96,1.)*star*(.5+r)*smoothstep(.04,.2,h)*(1.-puff)*(1.-.25*dark)+vec3(.16,.15,.30)*band*cloud(d.xz*7.)*.55*(1.-.65*dark));
   gl_FragColor=vec4(c,show);
  }`}))
 sky.renderOrder=-20;sky.frustumCulled=false
 const water=new T.Mesh(new T.PlaneGeometry(1600,1600,1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,// Premultiplied source: at day/dusk alpha=0, identical additive water.
  // At full night this one existing reflection sheet also tones the sea below.
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  uniforms:{night,time,show,way:{value:way}},
  vertexShader:`varying vec2 at;void main(){at=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float night,time,show;uniform vec2 way;varying vec2 at;${noise}
  void main(){
   vec2 f=way;float far=dot(at,f),side=dot(at,vec2(f.y,-f.x)),r=length(at);
   float dark=smoothstep(.75,1.,night);
   vec3 warm=night<.5?mix(vec3(1.,.97,.86),vec3(1.,.74,.50),night*2.):mix(vec3(1.,.74,.50),vec3(1.,.91,.72),night*2.-1.);
   // Long low ripples break the light into dashes that ride the swell.
   vec2 w=vec2(side,far);float swell=cloud(w*vec2(.16,.62)+vec2(time*.10,-time*.42)),chop=mist(w*vec2(.75,2.7)+vec2(-time*.35,time*1.05));
   float dash=smoothstep(.56,.80,swell*.6+chop*.52),width=(4.+max(0.,far)*.15)*(1.-.31*dark);
   float path=exp(-pow(side/width,2.))*smoothstep(4.,26.,far);
   vec2 cell=floor(w*.9),q=fract(w*.9)-.5;float k=hash(cell),glint=step(.86,k)*smoothstep(.22,0.,length(q*vec2(1.,1.6)))*pow(.5+.5*sin(time*(1.2+2.4*k)+k*90.),7.);
   warm=mix(warm,vec3(.74,.83,1.),dark);
   vec3 c=warm*(path*(mix(dash,.42,smoothstep(120.,330.,r))*1.25+.16)*(1.-.45*smoothstep(200.,500.,r))+glint*(.35+.55*path)*smoothstep(150.,30.,r));
   c*=1.-.68*dark;
   c+=mix(vec3(.05,.16,.17),vec3(.03,.13,.24),night)*(.55+.45*swell)*smoothstep(9.,45.,r)*(1.-.87*dark);
   c+=mix(vec3(.30,.36,.36),vec3(.22,.24,.40),night)*smoothstep(80.,420.,r)*.8*(1.-.89*dark);
   // Keep the wave shape and subtle silver rather than a bright artificial band.
   float shade=.46*dark;
   gl_FragColor=vec4(show*(c+shade*vec3(.012,.032,.075)),show*shade);
  }`}))
 water.frustumCulled=false;water.renderOrder=6
 sky.position.set(at.x,at.y,at.z);water.position.set(at.x,-.75,at.z)
 root.add(sky,water);root.visible=false;root.name='seascape';home.add(root)
 // The moon keeps to the right of wherever the seat looks.
 return (t:number,amount:number,yaw:number)=>{const a=yaw-.1;orb.set(Math.sin(a)*Math.cos(low),Math.sin(low),Math.cos(a)*Math.cos(low));way.set(Math.sin(a),Math.cos(a));root.visible=amount>.01;time.value=t;show.value=amount}
}
