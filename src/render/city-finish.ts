import type * as T from 'three'

// What a part of the city is made of. Everything static is one painted mesh,
// so the stuff each piece is made of travels with it as one number, and the
// joints, grain and bevels are drawn per pixel in metres: no textures at all.
export const made={paint:0,slabs:1,asphalt:2,lawn:3,deck:4,timber:5,brick:6,gravel:7,ashlar:8,tiles:9,leaves:10,pavers:11,water:12,stone:13,tactile:14,roof:15} as const
export type Made=typeof made[keyof typeof made]

const library=`
varying vec3 vFaceUp;varying float vMade;
vec3 lean=vec3(0.);float sheen=0.;
float grainH(vec2 p){return fract(sin(dot(mod(p,vec2(913.,827.)),vec2(127.1,311.7)))*43758.5453);}
float grainN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grainH(i),grainH(i+vec2(1,0)),f.x),mix(grainH(i+vec2(0,1)),grainH(i+vec2(1,1)),f.x),f.y);}
// Blocks laid in courses: x is the block's own number, y how much is joint.
// Their shoulders are rounded off, which is what tilts the light.
vec2 coursed(vec2 p,vec2 size,float gap,float soft,float px,out vec2 tilt){
 vec2 q=p/size;q.x+=.5*mod(floor(q.y),2.);
 vec2 cell=floor(q),f=(fract(q)-.5)*size,e=size*.5-abs(f);
 float d=min(e.x,e.y),aa=clamp(px*.7,.003,.1),far=1.-smoothstep(.12,.5,px/min(size.x,size.y));
 float joint=(1.-smoothstep(gap-aa,gap+aa,d))*far,lip=(1.-smoothstep(gap,gap+soft+aa,d))*(1.-joint)*far;
 tilt=(e.x<e.y?vec2(sign(f.x),0.):vec2(0.,sign(f.y)))*lip;
 return vec2(mix(.5,grainH(cell+3.7),far),joint);
}
void surfaceOf(vec3 w,vec3 n,vec3 fw,inout vec3 c){
 vec2 p,t=vec2(0.);vec3 U=vec3(1.,0.,0.),V=vec3(0.,1.,0.);float px;
 bool up=n.y>.55;
 if(up){p=w.xz;V=vec3(0.,0.,1.);px=length(fw.xz);}else if(abs(n.x)>abs(n.z)){p=w.zy;U=vec3(0.,0.,1.);px=length(fw.zy);}else{p=w.xy;px=length(fw.xy);}
 float close=1.-smoothstep(.012,.07,px),mid=1.-smoothstep(.05,.3,px);
 float broad=grainN(p*.17+7.)-.5,patchy=grainN(p*1.3)-.5,speck=(grainH(floor(p*34.))-.5)*close;
 float m=floor(vMade+.5),k=1.+broad*.1;vec3 hue=vec3(1.);vec2 b;
 if(m<.5||m>14.5){
  // Paint: a hint of brushwork and grime at the foot; a flat roof gets pavers.
  k+=patchy*.05+speck*.04;
  if(!up)k*=.86+.14*smoothstep(.05,.7,w.y);
  else if(m>14.5){b=coursed(p,vec2(.8),.018,.05,px,t);k*=(.93+.12*b.x)*(1.-.22*b.y)*(1.-.12*smoothstep(.1,.3,patchy));}
 }else if(m<1.5){
  // The squares: big warm flags in panels, framed by two courses of small setts.
  vec2 g=mod(p+3.6,7.2);bool frame=min(g.x,g.y)<.8;
  b=frame?coursed(p,vec2(.4),.022,.07,px,t):coursed(p+vec2(0.,.2),vec2(1.6,.8),.02,.075,px,t);
  hue=frame?mix(vec3(.74,.69,.64),vec3(.84,.79,.73),b.x):mix(vec3(1.07,1.,.9),vec3(.9,.92,.93),fract(b.x*7.3));
  k*=(.9+.17*b.x+patchy*.1+speck*.1)*(1.-.36*b.y);
 }else if(m<2.5){
  // Asphalt: pale chips in dark tar, old seams, dusty edges.
  float chip=step(.86,grainH(floor(p*21.)))*close;
  k*=1.+speck*.3+chip*.2+patchy*.12+broad*.12;hue=mix(vec3(1.),vec3(1.05,1.01,.94),grainN(p*.3));
 }else if(m<3.5){
  // The island's own lawn: meadow patches, clumps, blades and printed leaves.
  float meadow=grainN(p*.31)*.65+grainN(p*.77+7.3)*.35;vec2 q=mat2(.87,.5,-.5,.87)*p;
  hue=mix(vec3(.86,.96,.92),vec3(1.12,1.06,.78),meadow);
  k+=-.13*smoothstep(.55,.85,grainN(p*1.9+3.1))+.16*(grainN(vec2(q.x*11.,q.y*2.4))-.5)*mid;
  vec2 lc=p*6.6;lc.x+=.5*mod(floor(lc.y),2.);vec2 li=floor(lc);float ls=grainH(li),la=6.283*grainH(li+17.);
  vec2 lp=fract(lc)-.5;lp=mat2(cos(la),sin(la),-sin(la),cos(la))*lp;lp.x=abs(lp.x)-.13;lp.y-=.75*lp.x;
  float leaf=(1.-smoothstep(0.,.035,length(lp*vec2(1.,1.75))-.15*(.75+.5*ls)))*smoothstep(.2,.55,grainN(p*.9+21.))*close;
  k+=leaf*mix(-.16,.2,step(.42,ls));
 }else if(m<4.5){
  // Boardwalk: long planks, each its own shade, with a pair of nails at the ends.
  b=coursed(p,vec2(3.2,.3),.012,.035,px,t);
  float ring=grainN(vec2(p.x*1.3+b.x*31.,p.y*30.))-.5;
  k*=(.8+.36*b.x+ring*.22*mid)*(1.-.5*b.y);hue=mix(vec3(1.04,.97,.88),vec3(.94,.98,1.02),fract(b.x*5.7));
 }else if(m<5.5){
  k*=1.+(grainN(vec2(p.x*3.,p.y*34.))-.5)*.26*close+patchy*.12+speck*.05;
 }else if(m<6.5){
  b=coursed(p,vec2(.42,.19),.011,.03,px,t);
  hue=mix(vec3(1.1,.95,.88),vec3(.88,.92,.96),fract(b.x*9.1));k*=.84+.27*b.x+speck*.1;
  c=mix(c*hue*k,vec3(.72,.66,.58)*(1.+speck*.1),b.y*.75);k=1.;hue=vec3(1.);
 }else if(m<7.5){
  vec2 q=p*7.,cell=floor(q);float id=grainH(cell);vec2 o=fract(q)-.5-.22*(vec2(id,grainH(cell+9.))-.5);
  float bead=1.-smoothstep(.3+.12*id-.08,.3+.12*id+.08,length(o));
  t=o*bead*1.6*close;k*=mix(1.,mix(.7,.86+.32*id,bead),close)+patchy*.1;
 }else if(m<8.5){
  if(up)b=coursed(p,vec2(1.1,.7),.016,.05,px,t);else b=coursed(p,vec2(.98,.46),.018,.06,px,t);
  hue=mix(vec3(1.05,1.,.93),vec3(.95,.97,.99),fract(b.x*6.1));k*=(.9+.16*b.x+patchy*.08+speck*.1)*(1.-.34*b.y);
  if(!up)k*=.8+.2*smoothstep(0.,.8,w.y);
 }else if(m<9.5){
  // Fish-scale roof tiles, each row lapping over the next.
  vec2 q=p/vec2(.42,.36);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float id=grainH(floor(q));
  float rim=length(vec2((f.x-.5)*1.7,max(0.,f.y-.45)*1.55));
  k*=mix(1.,(.78+.34*f.y+.2*(id-.5))*(1.-.4*smoothstep(.8,.92,rim)),mid);t=vec2((f.x-.5)*.6,.3)*mid;
 }else if(m<10.5){
  // Clipped leaves: lit tips over dark hollows.
  float lump=grainN(p*3.1+w.y)*.6+grainN(p*7.7-w.y*2.)*.4,tip=grainN(p*19.)-.5;
  k*=.72+.5*lump+tip*.34*mid;hue=mix(vec3(.86,.98,1.02),vec3(1.12,1.06,.72),lump);
  t=vec2(grainN(p*6.)-.5,grainN(p*6.+41.)-.5)*1.3*mid;
 }else if(m<11.5){
  b=coursed(p,vec2(.4,.2),.01,.032,px,t);float band=step(mod(p.x,3.2),.4);
  hue=mix(vec3(1.05,1.,.94),vec3(.9,.92,.95),step(.62,b.x)*(1.-smoothstep(.1,.4,px)));k*=(.88+.18*fract(b.x*8.3)+speck*.12+patchy*.08)*(1.-.34*b.y)*(1.-.07*band);
 }else if(m<12.5){
  vec2 q=p*1.7+vec2(sin(p.y*2.1),cos(p.x*1.7))*.3;float ripple=sin(q.x*2.3+q.y)+sin(q.y*3.1-q.x*.8);
  k*=1.+.06*ripple+.3*smoothstep(1.55,1.95,ripple);t=vec2(cos(q.x*2.3+q.y),cos(q.y*3.1))*.16*mid;sheen=1.;
 }else if(m<13.5){
  k*=1.+patchy*.14+speck*.2;hue=mix(vec3(1.03,1.,.95),vec3(.96,.98,1.),grainN(p*.6));if(!up)k*=.82+.18*smoothstep(0.,.5,w.y);
 }else{
  vec2 o=fract(p/.15)-.5;float r=length(o),dome=1.-smoothstep(.22,.34,r);t=o*dome*2.4*close;k*=mix(1.,mix(.9,1.1,dome),close)*(1.+patchy*.1);
 }
 c*=hue*k;lean=(U*t.x+V*t.y)*.85;
}`

const names='attribute float made;varying vec3 vFaceUp;varying float vMade;'
export function finish<M extends T.MeshStandardMaterial>(m:M,cutawayEnabled:boolean){
 const cut=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{
  cut.call(m,s,r)
  if(!cutawayEnabled){
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCutWorld;').replace('#include <project_vertex>','#include <project_vertex>\nvCutWorld=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCutWorld;')
  }
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+names).replace('#include <project_vertex>','#include <project_vertex>\nvMade=made;vFaceUp=mat3(modelMatrix)*normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+library)
   .replace('#include <color_fragment>','#include <color_fragment>\nsurfaceOf(vCutWorld,vFaceUp,fwidth(vCutWorld),diffuseColor.rgb);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,sheen);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+mat3(viewMatrix)*lean);')
 }
 m.customProgramCacheKey=()=>'city-finish-'+(cutawayEnabled?'cutaway':'solid')
 return m
}
