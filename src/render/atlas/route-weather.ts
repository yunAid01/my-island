import type {Region} from '../../world/land/terrain.ts'

const noise=`
float hash2(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float field(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),
  mix(hash2(i+vec2(0.,1.)),hash2(i+1.),f.x),f.y);
}
float layers(vec2 p){
 mat2 m=mat2(1.61,1.32,-1.32,1.61);
 return .54*field(p)+.28*field(m*p+7.1)+.13*field(m*m*p+3.2)+.05*field(m*m*m*p);
}`

export function atmosphere(id:Region){
 if(id==='moon')return noise+`
 varying vec3 dir;uniform float time;
 float stars(vec2 p,float size,float limit){
  vec2 key=floor(p);
  float seed=hash2(key);
  vec2 v=fract(p)-.19-.62*vec2(hash2(key+71.),hash2(key-31.));
  float radius=length(v)/size;
  float core=exp(-radius*radius*2.)+.14*exp(-radius*.7);
  float rays=exp(-abs(v.x*v.y)*8500.-length(v)*10.);
  return step(limit,seed)*(.77+.23*sin(3.4*time+seed*1402.))*(core+.53*rays*step(.972,seed));
 }
 void main(){
  vec2 p=dir.xy;
  p.x+=time*.009;
  float y=p.y-.39*p.x-.09*sin(p.x*3.1)-.145;
  float gas=layers(vec2(p.x*2.3,y*5.1)+time*.011);
  float cloud=layers(vec2(p.x*5.,y*14.)+gas*2.);
  float trail=exp(-abs(y+.2*(gas-.5))*5.8);
  vec3 glow=mix(vec3(.003,.004,.032),vec3(.022,.013,.124),gas);
  glow+=mix(vec3(.05,.14,.52),vec3(.48,.087,.49),gas)*trail*(.33+cloud);
  glow+=vec3(.62,.54,.99)*trail*trail*smoothstep(.28,.77,cloud);
  glow+=vec3(.11,.32,.58)*exp(-abs(y-.13)*6.)*gas*gas;
  glow*=1.-.56*smoothstep(.41,.67,cloud)*exp(-31.*abs(y-.052+.13*(gas-.5)));
  float pin=stars(p*108.,.138,.69)*(.14+trail*.91)+stars(p*43.,.087,.87);
  glow+=vec3(.76,.91,1.)*pin+vec3(1.64,1.18,.73)*stars(p*14.,.042,.946);
  gl_FragColor=vec4(glow,1.);
  #include <colorspace_fragment>
 }`
 return noise+`
 varying vec3 dir;uniform vec3 top,mist,skyTint;uniform float time;
 void main(){
  vec3 d=normalize(dir);
  vec2 plane=d.xz/max(.105,d.y+.13);
  vec2 uv=plane*.64+cameraPosition.xz*.021+vec2(time*.041,0.);
  vec3 sky=mix(mist,top,smoothstep(-.12,.56,d.y));
  float sun=max(dot(d,normalize(vec3(.85,.29,-.63))),0.);
  ${id==='deep'?`
   float shafts=layers(uv*vec2(1.,.24)+time*.062);
   sky=mix(vec3(.005,.022,.089),mist,smoothstep(-.52,.9,d.y));
   sky+=vec3(.04,.54,.58)*smoothstep(.46,.85,shafts)*smoothstep(-.37,.81,d.y);
  `:`
   sky+=vec3(1.,.76,.39)*(.52*pow(sun,13.)+smoothstep(.994,.996,sun));
   float n=layers(uv);
   float cloud=smoothstep(.4,.77,n)*smoothstep(-.06,.19,d.y);
   sky=mix(sky,mix(mist,vec3(1.,.98,.92),smoothstep(.5,.73,n)),cloud*.93);
   ${id==='ice'?'sky+=vec3(.09,.54,.39)*exp(-abs(d.y-.32-.15*sin(d.x*5.+time*.37))*16.)*n;':''}
   ${id==='lava'?'sky=mix(sky,vec3(.235,.115,.15),smoothstep(.42,.78,n)*smoothstep(.0,.6,d.y));':''}
  `}
  gl_FragColor=vec4(sky*skyTint,1.);
  #include <colorspace_fragment>
 }`
}

const surfaces={
 desert:`
  float wind=sin(p.y*3.5+sin(p.x*1.4)+5.*n+time*.48);
  sea=mix(vec3(.63,.235,.072),vec3(1.,.721,.327),n+.034*wind);
  sea+=.12*smoothstep(.52,.8,layers(p*vec2(.042,.49)-vec2(time*.64,.0)));`,
 sky:`
  float n2=layers(p*.189+vec2(time*.032,0.));
  sea=mix(vec3(.20,.5,.87),vec3(.79,.85,1.),smoothstep(.22,.63,n));
  sea=mix(sea,vec3(1.,.979,.92),smoothstep(.41,.74,n2*.37+n*.71));`,
 deep:`
  float caustic=abs(layers(p*.57+time*.085)-.5);
  sea=mix(vec3(.006,.033,.091),vec3(.028,.25,.29),n);
  sea+=vec3(.05,.34,.36)*exp(-44.*caustic)*n;`,
 lava:`
  float vein=abs(layers(.18*p+n*2.6)-.52);
  sea=mix(vec3(.044,.018,.039),vec3(.24,.061,.041),n);
  sea+=vec3(1.5,.23,.018)*exp(-47.*vein)*(.74+.26*sin(time+n*21.))*smoothstep(3.,68.,p.x);`,
 ice:'sea=mix(sea,vec3(.78,.965,1.),smoothstep(.59,.62,n));',
 amazon:'sea=mix(sea,vec3(.014,.127,.091),smoothstep(.25,.74,n)*.69);',
 moon:'',home:'',squirrel:'sea+=vec3(.57,.211,.045)*smoothstep(.31,.82,n);'
}
export function below(id:Region){
 return noise+`
 uniform float time;uniform float back;uniform vec3 tint,mist,skyTint;varying vec3 point;
 void main(){
  vec2 p=point.xz;p.x=mix(p.x,118.-p.x,back);
  float n=layers(.094*p+vec2(0.,time*.016));
  float ripples=field(vec2(p.x*.81,p.y*2.42)+n*6.+vec2(-.6,.21)*time);
  vec3 sea=tint*(.62+.84*n)+vec3(.043,.185,.17)*ripples;
  sea+=.49*smoothstep(.819,.972,ripples);
  ${surfaces[id]}
  gl_FragColor=vec4(skyTint*mix(sea,mist,smoothstep(21.,89.,distance(cameraPosition,point))),1.);
  #include <colorspace_fragment>
 }`
}
