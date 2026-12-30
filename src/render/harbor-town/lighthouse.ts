import * as T from 'three'
import {causeway,lighthouse as site} from '../../world/harbor-town/lighthouse.ts'
import {joiner} from '../parts/house-kit.ts'
import type {Kit} from '../shops/shop-room.ts'
import {ball,both,limb,melt,sculpt} from '../parts/soft-form.ts'
import {duskLevel} from '../parts/window-glow.ts'
import {shoreRockGeometry,shoreRockShade} from '../land/shore-rock.ts'
import {archShape,archTrim,blue,brass,dome,lampPost,railing,stone,turned,type Lamps} from './masonry.ts'

const hallTop=3.3,shaft=9.2,gallery=hallTop+shaft,lampY=gallery+1.35
const radius=(h:number)=>1.32+.86*(1-h/shaft)**1.9
const round=(n:number,build:(a:number,i:number)=>void,from=0)=>{for(let i=0;i<n;i++)build(from+i*Math.PI*2/n,i)}
const facing=(k:Kit,a:number,r:number,y:number,build:()=>void)=>k.within(Math.sin(a)*r,y,Math.cos(a)*r,{ry:a},build)
function hoop(k:Kit,c:number,r:number,y:number,thick:number){const g=new T.TorusGeometry(r,thick,6,48);g.rotateX(Math.PI/2);k.put(g,c,0,y,0);g.dispose()}

// A round island of dressed stone, with rocks heaped on its weather side.
function island(k:Kit){
 const R=site.island
 turned(k,stone.shade,0,0,0,[[R-.15,-3.2],[R-.15,-.06],[0,-.06]],48)
 for(let j=0;j<5;j++)round(30,(a,i)=>facing(k,a+(j%2)*.105,R-.06+.05*k.roll(),-.48-j*.56,()=>k.box(j<2?[stone.white,stone.warm,stone.cool][i%3]!:j<3?stone.wet:stone.deep,0,0,0,R*.205,.53,.32,undefined,.06)))
 round(32,a=>facing(k,a,R-.12,-.08,()=>k.box(stone.white,0,0,0,R*.194,.24,.56,undefined,.03)))
 for(const [r,n] of [[3.35,30],[3.95,36]] as const)round(n,(a,i)=>facing(k,a,r,-.045,()=>k.box(i%2?stone.warm:stone.white,0,0,0,r*Math.PI*2/n-.03,.1,.57,undefined,.05)))
 round(48,(a,i)=>facing(k,a,4.4+.07*Math.sin(a*12),.0,()=>k.box(i%6?blue.roof:brass,0,0,0,.42,.03,.15,{ry:.2*Math.cos(a*12)},.05)))
 // Retain the original seeded shoreline rock centres and size stream.
 for(let i=0;i<34;i++){
  const a=Math.PI*(.62+.76*i/33),out=R+.35+1.5*k.roll(),s=.45+.55*k.roll(),g=shoreRockGeometry(i+37,s*1.2,s*.8,s)
  const y=-1.75+.35*k.roll()-.35*(out-R),rx=(k.roll()-.5)*.28,ry=k.roll()*6
  k.put(g,[0x8d938f,0x7b827f,0xa19f95][i%3]!,Math.sin(a)*out,y,Math.cos(a)*out,{rx,ry},.1,p=>shoreRockShade(y,p,rx,ry));g.dispose()
 }
 // Railing round the edge, open where the causeway arrives.
 const from=.31+Math.PI/2,to=Math.PI*2.5-.31,n=15,point=(i:number)=>{const a=from+(to-from)*i/n;return [Math.sin(a)*(R-.2),Math.cos(a)*(R-.2)] as const}
 for(let i=0;i<n;i++)railing(k,...point(i),...point(i+1))
 for(const s of [-1,1])railing(k,s*3.05,-1.45,s*4.5,-1.45)
}
function bridge(k:Kit){
 const l=causeway.left-site.x+.5,r=-1.9-site.x,w=r-l,s=new T.Shape()
 s.moveTo(-w/2,-3.3);s.lineTo(-w/2,-.1);s.lineTo(w/2,-.1);s.lineTo(w/2,-3.3)
 s.lineTo(w/2-.6,-3.3);for(let i=0;i<=16;i++){const a=i*Math.PI/16;s.lineTo((w/2-.6)*Math.cos(a),-2.2+1.55*Math.sin(a))}s.lineTo(-w/2+.6,-3.3);s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:2.5,bevelEnabled:false});g.translate((l+r)/2,0,-1.25);k.put(g,stone.warm,0,0,0,undefined,.02);g.dispose()
 for(const side of [-1,1]){for(let i=0;i<9;i++){const a=(i+.5)*Math.PI/9;k.box(i===4?brass:stone.white,(l+r)/2+(w/2-.48)*Math.cos(a),-2.2+1.67*Math.sin(a),side*1.27,.26,.62,.1,{rz:a})}railing(k,l+.15,side*1.2,r-.1,side*1.2)}
 for(let i=0;i<8;i++)k.box(i%2?stone.white:stone.warm,l+(i+.5)*w/8,-.05,0,w/8-.03,.12,2.55,undefined,.05)
}
// The keeper's hall: eight arches under a balcony, a buttress between each.
function hall(k:Kit,glow:Lamps){
 const R=site.hall-.15
 turned(k,stone.white,0,0,0,[[R+.22,0],[R+.22,.3],[R+.06,.42],[R,hallTop-.5],[R+.12,hallTop-.42],[R+.36,hallTop-.2],[R+.36,hallTop],[0,hallTop]],64)
 round(8,(a,i)=>facing(k,a,R,.3,()=>{
  archTrim(k,i%2?stone.warm:stone.white,1.16,2.2,.06,.17,.22)
  const recess=new T.ShapeGeometry(archShape(1.16,2.2),12);k.put(recess,i===1?0x7c4c30:blue.deep,0,0,.035,undefined,0);recess.dispose()
  if(i===1){for(let j=-2;j<=2;j++)k.box(j%2?0x9a6640:0x8a5836,j*.21,.88,.07,.2,1.7-.08*j*j,.06);for(const y of [.5,1.3])k.box(brass,0,y,.12,1,.07,.03);k.ball(brass,.3,.92,.15,.065);k.box(stone.white,0,-.2,.38,1.7,.2,.7)}
  else{for(const x of [-.19,.19])k.box(stone.white,x,1,.07,.05,2,.05);for(const y of [.62,1.25])k.box(stone.white,0,y,.07,1.1,.05,.05);glow.arch(1.02,2.08,site.x+Math.sin(a)*(R+.05),.34,site.z+Math.cos(a)*(R+.05),a)}
 }))
 round(8,a=>facing(k,a,R+.12,0,()=>{k.box(stone.white,0,.75,.16,.46,1.5,.62);k.box(stone.warm,0,1.78,.08,.38,.8,.42);k.box(blue.roof,0,1.56,.17,.54,.12,.7,{rx:.18});k.box(blue.roof,0,2.24,.09,.44,.1,.5,{rx:.2});k.box(stone.white,0,2.62,.02,.3,.6,.3)}),Math.PI/8)
 round(16,a=>facing(k,a,R+.2,hallTop,()=>{k.box(stone.white,0,.32,0,.2,.64,.2);k.ball(brass,0,.72,0,.075)}))
 for(const y of [.34,.6])hoop(k,y>.5?blue.roof:brass,R+.2,hallTop+y,.045)
}
function tower(k:Kit,glow:Lamps){
 const rows=Array.from({length:15},(_,i)=>[radius(i*shaft/14),hallTop+i*shaft/14] as const)
 turned(k,stone.white,0,0,0,[[radius(0)+.28,hallTop],[radius(0)+.28,hallTop+.22],[radius(0)+.04,hallTop+.34],...rows.slice(1)],56)
 // Single stones stand a little proud, so the shaft reads as masonry.
 for(let i=0;i<86;i++){const h=.6+(shaft-1.3)*i/85,a=i*2.4+.3*k.roll();facing(k,a,radius(h)-.045,hallTop+h,()=>k.box([stone.warm,stone.cool,stone.white][i%3]!,0,0,0,.34+.2*k.roll(),.2,.14,undefined,.07))}
 // One wide wave of blue tiles climbs twice round the tower to the lamp.
 const n=132
 for(let i=0;i<n;i++)for(const row of [-1,0,1]){const h=.55+(shaft-1.25)*i/(n-1),r=radius(h),a=.4+i/n*Math.PI*4,w=Math.PI*4/n*r+.03;facing(k,a,r+.012,hallTop+h+row*.3,()=>k.box(row?[blue.roof,blue.deep,blue.light][(i+row+3)%3]!:i%4?blue.roof:brass,0,0,0,w,.285,.1,{rz:Math.atan((shaft-1.25)/(Math.PI*4*r))},.06))}
 for(let i=0;i<5;i++){
  const h=1.55+i*1.55,a=[0,1.2,-.9,.35,1.7][i]!,r=radius(h+.5)
  facing(k,a,r,hallTop+h,()=>{archTrim(k,stone.white,.5,1.05,.09,.12,.2);k.box(stone.white,0,-.06,.14,.86,.12,.3);k.box(blue.deep,0,.02,.12,.03,1.9,.03)})
  glow.arch(.5,1.05,site.x+Math.sin(a)*(r+.09),hallTop+h,site.z+Math.cos(a)*(r+.09),a)
 }
}
function lantern(k:Kit){
 turned(k,stone.white,0,gallery,0,[[1.32,-.62],[1.5,-.5],[1.62,-.3],[2.1,-.1],[2.2,-.06],[2.2,.1],[0,.1]],56)
 round(14,a=>{facing(k,a,1.5,gallery-.42,()=>k.box(blue.roof,0,0,.12,.16,.52,.56,{rx:.5}));facing(k,a,2.06,gallery+.1,()=>{k.pole(blue.deep,0,.36,0,.032,.72);k.ball(brass,0,.75,0,.055)})})
 for(const [y,c] of [[.32,blue.deep],[.55,blue.deep],[.82,brass]] as const)hoop(k,c,2.06,gallery+y-.02,.028)
 turned(k,stone.white,0,gallery+.1,0,[[1.18,0],[1.18,.42],[1.26,.48],[1.26,.56],[0,.56]],40)
 round(8,a=>facing(k,a,1.1,gallery+.62,()=>k.box(blue.deep,0,.78,0,.08,1.6,.09)));for(const y of [1.12,1.72])hoop(k,brass,1.1,gallery+y,.026)
 turned(k,stone.white,0,gallery+2.18,0,[[1.1,0],[1.42,.06],[1.46,.16],[1.3,.26],[0,.26]],40)
 dome(k,0,gallery+2.4,0,1.3,0,.22,.92)
 round(8,a=>facing(k,a,1.36,gallery+2.46,()=>k.ball(brass,0,0,0,.07)))
 // A small brass whale turns with the wind above the dome.
 const whale=sculpt([{form:melt(.07,ball(.12,0,0,.46,.2,.17),limb([[-.2,.02,0],[-.55,.1,0],[-.74,.28,0]],[.13,.07,.04]),both(ball(.13,-.1,.2,.1,.035,.14))),paint:brass,cell:.045},{form:melt(.03,limb([[-.72,.26,0],[-.86,.42,-.2]],[.05,.025]),limb([[-.72,.26,0],[-.86,.42,.2]],[.05,.025])),paint:brass,cell:.03}])
 k.pole(brass,0,gallery+4.55,0,.03,.9);k.put(whale,brass,0,gallery+5.15,0,{ry:.35},0);whale.dispose()
}
// Glass, lens and two slow beams. The beams are only drawn after dusk.
const beamMaterial=()=>new T.ShaderMaterial({
 uniforms:{level:duskLevel},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:'varying float u;varying vec3 n,v;void main(){u=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform float level;varying float u;varying vec3 n,v;void main(){float soft=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(1.,.86,.55,level*.34*soft*pow(u,1.7));\n#include <colorspace_fragment>\n}'
})
export function greatLighthouse(parent:T.Object3D,glow:Lamps){
 const k=joiner(977),root=new T.Group();root.position.set(site.x,0,site.z);root.name='great-lighthouse'
 island(k);bridge(k);hall(k,glow);tower(k,glow);lantern(k);root.add(k.bake('lighthouse-stone'))
 const posts=joiner(983);for(const [x,z] of [[3.4,2.7],[-3.4,2.7]] as const)lampPost(posts,glow,site.x+x,site.z+z)
 parent.add(posts.bake('lighthouse-lamps'))
 const lens=new T.LatheGeometry(Array.from({length:19},(_,i)=>new T.Vector2((.3+.24*Math.sin(i/18*Math.PI))*(i%2?1:.86),-.6+i/15)),24)
 glow.add(lens,site.x,lampY+.05,site.z);lens.dispose()
 const glass=new T.Mesh(new T.CylinderGeometry(1.07,1.07,1.6,32,1,true),new T.MeshStandardMaterial({color:0xcdeef7,transparent:true,opacity:.24,roughness:.08,depthWrite:false,side:T.DoubleSide}))
 glass.position.y=gallery+1.42;glass.name='lantern-glass';root.add(glass)
 const beams=new T.Group(),long=26,cone=new T.CylinderGeometry(.3,2.7,long,28,1,true).translate(0,-long/2-.4,0).rotateZ(Math.PI/2+.05),material=beamMaterial()
 beams.name='lighthouse-beams';beams.position.y=lampY+.1;beams.visible=false;root.add(beams)
 for(const ry of [0,Math.PI]){const m=new T.Mesh(cone,material);m.rotation.y=ry;m.renderOrder=9;beams.add(m)}
 parent.add(root)
 return (t:number)=>{beams.visible=duskLevel.value>.01;beams.rotation.y=t*.32}
}
