import * as T from 'three'
import {petClothes,type PetOutfit} from '../../world/pets/pet-clothes.ts'
import {sewn,yarn} from '../player-clothes.ts'
import {seasonCoat,seasonHat} from '../wardrobe/season-cuts.ts'
import {bead,cord,deeper,leafBlade,mix,motif,paler,petal,petSized,stamp,thread} from '../wardrobe/season-motifs.ts'
import {petForms} from './pet-forms.ts'
import {petTeamCuts} from './pet-team-cuts.ts'
import {petHeadFit} from './pet-head-fit.ts'
import {group,shape} from './toys.ts'
import type {DressId} from '../../world/pets/pet-looks.ts'
import type {PetRig,PetSuit} from './pet-model.ts'

// The islanders' patterns, cut to the measure of each pet. Cloth is sewn once
// and shared by every friend who wears it: one draw for the hat, one for the
// coat, one each for the two sleeves, and wings that beat on the ruby sets.
const {sin,cos,PI}=Math,tau=2*PI
type Fit={band:number,bandY:number,hat:number,hatY:number,hatZ:number,coat:readonly [number,number,number],coatZ:number,sleeve?:readonly [number,number,number],sleeveY?:number}
const pup:Fit={band:.465,bandY:.045,hat:.575,hatY:-.015,hatZ:.03,coat:[.83,.66,.94],coatZ:.034}
const fits:Partial<Record<DressId,Partial<Fit>>>={
 nyang:{hatY:.02,coat:[.88,.66,.99]},tosil:{hatY:.06,bandY:.09,coat:[.97,.66,1.1],sleeve:[1.1,1,1.1]},mongsil:{hatY:.03,coat:[.97,.66,1.1],sleeve:[1.1,1,1.1]},
 tiger:{coat:[.89,.66,.96]},wawa:{coat:[.75,.66,.88]},
 dragon:{band:.4,bandY:.1,hat:.47,hatY:.04,hatZ:.02,coat:[.76,.7,.86],coatZ:.02},
 // A wide head and a pear-shaped tummy, measured from the ground up.
 siru:{band:.52,bandY:.09,hat:.63,hatY:.03,hatZ:.03,coat:[1.05,.84,1.29],coatZ:.03,sleeve:[1.18,1.2,1.16],sleeveY:0}
}
// Open circlets sit where the crown of the head is as wide as they are.
const open=new Set(['headband','tiara','crown','leafcrown','ayam'])
const bare=new Set(['overall','apron','vest','tutu','cape','poncho','gown','mermaid','tiered','puffdress'])
type Moving={at:'head'|'coat',build:(p:T.Group,o:PetOutfit)=>void,x:number,y:number,z:number,side:number,beat:(o:T.Object3D,t:number,side:number)=>void}
// Feathers in three overlapping rows, longest outside.
const feathered=(p:T.Group,o:PetOutfit)=>{for(const [n,len,z,c] of [[7,.62,0,o.trim],[6,.46,.03,o.color],[5,.3,.06,paler(o.accent,.55)]] as const)for(let i=0;i<n;i++){const a=.35+i/(n-1)*1.75,g=group(p,.05+.025*i,.04*i,z);g.rotation.z=-a;shape(g,petal(),i%2?c:deeper(c,.05),0,0,0,.115,len*1.4*(1-.045*i),.05)}}
const butterfly=(p:T.Group,o:PetOutfit)=>{for(const [a,len,wide,c,d] of [[.75,.98,.4,o.color,o.accent],[1.95,.66,.32,o.accent,o.second]] as const){const g=group(p);g.rotation.z=-a;shape(g,petal(),deeper(c,.12),0,0,0,wide,len,.03);shape(g,petal(),c,0,.04,.018,wide*.82,len*.88,.03);shape(g,petal(),paler(d,.3),0,.16,.036,wide*.46,len*.6,.03);for(let i=-1;i<=1;i++)bead(g,thread.cream,i*wide*.42,len*(.86-.08*i*i),.045,.026,.026,.012)}}
const flap=(slow:number,open:number,reach:number)=>(m:T.Object3D,t:number,side:number)=>{m.rotation.y=side*(open+reach*sin(t*slow));m.rotation.z=side*.06*sin(t*slow-.7)}
const wings=(build:Moving['build'],slow:number,open:number,reach:number):Moving[]=>[-1,1].map(side=>({at:'coat',build,x:side*.12,y:.66,z:-.42,side,beat:flap(slow,open,reach)}))
const ring=(r:number,wide:number)=>new T.TorusGeometry(r,wide,8,30)
type Special={hat?:(p:T.Group,o:PetOutfit)=>void,coat?:(p:T.Group,o:PetOutfit)=>void,plain?:boolean,own?:boolean,sleeve?:(p:T.Group,o:PetOutfit)=>void,moving?:readonly Moving[]}
const special:Record<string,Special>={
 ...petTeamCuts,
 sharkbite:{hat(p,o){const fin=group(p,0,.72,-.08);fin.rotation.x=-.5;shape(fin,leafBlade(),deeper(o.color,.06),0,0,0,.09,.5,.8);for(let i=-3;i<=3;i++)stamp(group(p,.83*sin(i*.2),.25,.83*.9*cos(i*.2)-.01),'triangle',o.trim,0,0,0,.075,-.085,.1)}},
 princess:{
  // Three layers of drawn-up tulle with a rose at every gather.
  coat(p,o){for(const [y,r,drop,c] of [[.36,.58,.1,o.trim],[.27,.64,.11,paler(o.color,.4)],[.17,.7,.12,o.trim]] as const){const n=9;for(let i=0;i<n;i++){const a=i*tau/n,b=a+tau/n,at=(k:number,d:number)=>[r*sin(a+(b-a)*k),y-d,r*.84*cos(a+(b-a)*k)-.04] as [number,number,number];cord(p,c,.045,[at(0,0),at(.25,drop*.75),at(.5,drop),at(.75,drop*.75),at(1,0)],7);if(y<.3){const g=group(p,...at(0,-.01));g.rotation.y=a;motif(g,'rose',i%2?o.accent:paler(o.accent,.4),.06)}}}}
 },
 angel:{
  coat(p,o){for(let j=0;j<2;j++)for(let i=0;i<17;i++){const a=i*tau/17+j*.18,r=.6-.05*j;shape(group(p,r*sin(a),.4+j*.06,r*.84*cos(a)-.04),petal(),i%2?o.trim:0xffffff,0,0,0,.085,-.2,.07).rotation.set(0,a,0)}},
  moving:[...wings(feathered,3.1,.34,.3),{at:'head',side:1,x:0,y:1.12,z:-.02,build(p,o){shape(p,ring(.42,.05),o.accent,0,0,0).rotation.x=PI/2;shape(p,ring(.42,.02),paler(o.accent,.7),0,.045,0).rotation.x=PI/2;for(let i=0;i<5;i++)motif(group(p,.42*sin(i*tau/5),.03,.42*cos(i*tau/5)),'star',paler(o.accent,.45),.07)},beat:(m,t)=>{m.position.y=1.12+.045*sin(t*2.1);m.rotation.y=t*.7}}]
 },
 shortcake:{
  plain:true,
  // A sponge with cream between, piped rosettes, and one very large berry.
  hat(p,o){
   const layer=(c:number,y:number,r:number,h:number)=>shape(p,new T.CylinderGeometry(r,r*1.02,h,40),c,0,y,-.02,1,1,.92)
   layer(o.second,.42,.8,.16);layer(o.color,.52,.82,.07);layer(0xf0c284,.62,.79,.15);layer(o.color,.73,.81,.1)
   shape(p,new T.SphereGeometry(.8,32,8,0,tau,0,PI/2),o.color,0,.77,-.02,1,.1,.92)
   for(let i=0;i<11;i++){const a=i*tau/11;for(let k=0;k<3;k++)bead(p,k?o.color:paler(o.color,.6),.66*sin(a),.83+k*.055,.61*cos(a)-.02,.115-.032*k,.05,.115-.032*k);shape(p,petal(),o.trim,.815*sin(a+.28),.75,.75*cos(a+.28)-.02,.1,-.17-.05*(i%2),.06).rotation.y=a+.28}
   for(let i=0;i<8;i++){const a=i*tau/8+.2,x=.8*sin(a),z=.735*cos(a)-.02;const g=group(p,x,.52,z);g.rotation.y=a;stamp(g,'heart',o.accent,0,0,.0,.075,.075,.06);bead(g,paler(o.accent,.65),0,-.005,.022,.035,.04,.012)}
   const berry=group(p,.02,.86,.04);berry.rotation.set(.12,0,-.1)
   const g=new T.SphereGeometry(1,24,18),v=g.attributes.position as T.BufferAttribute;for(let i=0;i<v.count;i++){const y=v.getY(i),k=(.62+.38*Math.min(1,(y+1)*.85))*1.02;v.setXYZ(i,v.getX(i)*k,y,v.getZ(i)*k)}g.computeVertexNormals()
   const body=shape(berry,g,o.accent,0,.3,0,.27,.31,.27);body.rotation.x=PI
   for(let j=0;j<4;j++)for(let i=0;i<9;i++){const h=.44-j*.115,a=i*tau/9+j*.35,q=(h-.3)/.31,r=.27*Math.sqrt(1-q*q)*(.62+.38*Math.min(1,(1-q)*.85))*1.02;bead(berry,0xffe08a,r*sin(a),h,r*cos(a),.012,.02,.012)}
   for(let i=0;i<6;i++){const s=group(berry,0,.03,0);s.rotation.y=i*tau/6;shape(s,leafBlade(),thread.leaf,0,0,.05,.06,.17,.06).rotation.x=1.15}
  },
  coat(p,o){for(let i=0;i<13;i++){const a=i*tau/13;for(let k=0;k<2;k++)bead(p,k?0xffffff:o.color,.55*sin(a),.25+k*.05,.46*cos(a)-.04,.085-.03*k,.05,.085-.03*k)}for(let i=0;i<5;i++){const a=(i-2)*.52,g=group(p,.6*sin(a),.4,.5*cos(a)-.02);g.rotation.y=a;stamp(g,'heart',o.accent,0,0,0,.075,.08,.09);for(const [x,y] of [[-.02,.02],[.024,.012],[0,-.024]] as const)bead(g,0xffe08a,x,y,.026,.006,.009,.004)}}
 },
 unicorn:{
  hat(p,o){
   const turns=26,path=Array.from({length:turns},(_,i)=>{const t=i/(turns-1),r=.125*(1-t)+.012,a=t*17;return [r*sin(a),.72+.62*t,.42+.28*t+r*cos(a)] as [number,number,number]})
   shape(p,new T.ConeGeometry(.115,.72,18),0xffeec2,0,1.03,.56).rotation.x=.42;cord(p,thread.gold,.022,path,6)
   for(const s of [-1,1]){const e=group(p,s*.5,.72,.02);e.rotation.z=-s*.34;shape(e,leafBlade(),o.color,0,0,0,.14,.4,.18);shape(e,leafBlade(),o.accent,0,.04,.05,.08,.28,.12)}
   // The mane falls in soft locks, each its own pastel.
   for(let j=0;j<9;j++)for(const s of [-1,1]){const c=[o.accent,o.trim,o.second][(j+(s>0?1:0))%3]!,y=.9-.05*j,z=.32-.15*j;cord(p,c,.075,[[s*.03,y,z],[s*.14,y+.05,z-.1],[s*(.24+.02*j),y-.12,z-.16],[s*(.2+.02*j),y-.3,z-.2]],7);bead(p,c,s*(.2+.02*j),y-.31,z-.2,.055,.075,.055)}
  },
  moving:[{at:'coat',side:1,x:0,y:.36,z:-.48,build(p,o){for(let i=0;i<6;i++){const s=(i-2.5)*.045,c=[o.accent,o.trim,o.second][i%3]!;cord(p,c,.055,[[s*.4,0,0],[s*1.6,.12,-.16],[s*2.2,-.06,-.34],[s*1.5,-.26,-.36]],7);bead(p,c,s*1.5,-.27,-.36,.04,.07,.04)}},beat:(m,t)=>{m.rotation.y=.34*sin(t*3.4);m.rotation.x=.08*sin(t*1.7)}}]
 },
 mermaid:{
  moving:[{at:'coat',side:1,x:0,y:.24,z:-.5,build(p,o){for(const s of [-1,1]){const g=group(p,0,0,-.18);g.rotation.set(-.95,0,-s*.62);shape(g,petal(),o.color,0,0,0,.2,.58,.05);shape(g,petal(),paler(o.accent,.25),0,.08,.02,.12,.44,.05);for(let i=-1;i<=1;i++)cord(g,paler(o.color,.55),.01,[[0,.06,.05],[i*.07,.28,.06],[i*.12,.5,.04]],4)}shape(p,petal(),mix(o.color,o.second,.12),0,.04,.05,.17,-.3,.14).rotation.x=1.35},beat:(m,t)=>{m.rotation.x=.24*sin(t*2.6);m.rotation.y=.12*sin(t*1.3)}}]
 },
 fairyqueen:{
  hat(p,o){for(const s of [-1,1]){cord(p,thread.gold,.018,[[s*.2,.72,.4],[s*.3,1.02,.46],[s*.46,1.16,.4],[s*.52,1.06,.36]],6);bead(p,o.accent,s*.52,1.05,.36,.055)}},
  moving:wings(butterfly,4.4,.3,.46)
 }
}
type Pattern={hat:T.BufferGeometry,coat:T.BufferGeometry,sleeve?:T.BufferGeometry,moving:{geometry:T.BufferGeometry,plan:Moving}[],wearers:number}
const patterns=new Map<number,Pattern>(),spare=8
function pattern(n:number){
 let p=patterns.get(n)
 if(!p){
  const o=petClothes[n]!,extra=special[o.id]
  p=petSized(()=>({
   hat:sewn(g=>{if(!extra?.plain)seasonHat(g,o);extra?.hat?.(g,o)}),
   coat:sewn(g=>{if(!extra?.own)seasonCoat(g,o);extra?.coat?.(g,o)}),
   ...(bare.has(o.coat.split(' ')[0]!)?{}:{sleeve:sewn(g=>{if(extra?.sleeve)return extra.sleeve(g,o);shape(g,petForms.sleeve,o.color,0,-.092,0,1.15,.9,1.17);const cuff=new T.TorusGeometry(.083,.027,8,20);shape(g,cuff,o.trim,0,-.18,.004).rotation.x=PI/2})}),
   moving:(extra?.moving??[]).map(plan=>({plan,geometry:sewn(g=>plan.build(g,o))})),wearers:0
  }))
 }
 patterns.delete(n);patterns.set(n,p)
 p.wearers++
 return p
}
// Sets nobody wears stay a while for the next try-on, then leave the GPU too.
function putAway(){
 let idle=[...patterns].filter(([,p])=>!p.wearers)
 for(const [n,p] of idle.slice(0,Math.max(0,idle.length-spare))){patterns.delete(n);for(const g of [p.hat,p.coat,p.sleeve,...p.moving.map(m=>m.geometry)])g?.dispose()}
}
const piece=(parent:T.Object3D,g:T.BufferGeometry,name:string)=>{const m=new T.Mesh(g,yarn);m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m}
export function sewPetSuit(rig:PetRig,id:DressId,n:number):PetSuit{
 const cutting=pattern(n),f={...pup,...fits[id]},style=petClothes[n]!.hat.split(' ')[0]!,circlet=open.has(style),roots:T.Object3D[]=[]
 // Short pricked ears are tucked beneath closed caps, never half hidden
 // through the cloth. Open crowns and small summit ornaments leave them out.
 rig.coverEars?.(!circlet&&style!=='jokduri')
 const hat=group(rig.head,0,circlet?f.bandY:f.hatY,f.hatZ),coat=group(rig.body,0,0,f.coatZ);roots.push(hat,coat)
 hat.scale.setScalar(circlet?f.band:f.hat).multiply(petHeadFit(id))
 // Anchor the collar to each animal's shoulders and fit the hem to the
 // available leg clearance, including the lowest stitched detail of a gown.
 if(!cutting.coat.boundingBox)cutting.coat.computeBoundingBox()
 const shoulder=id==='siru'?.84:id==='dragon'?.26:.25
 const floor=id==='siru'?.085:id==='dragon'?-.34:-.29
 const y=Math.min(id==='siru'?.94:id==='dragon'?.80:.78,(shoulder-floor)/Math.max(.05,.85-cutting.coat.boundingBox!.min.y))
 coat.scale.set(f.coat[0],y,f.coat[2]);coat.position.y=shoulder-.85*y
 piece(hat,cutting.hat,'pet-hat');piece(coat,cutting.coat,'pet-coat')
 if(cutting.sleeve&&id!=='dragon')for(const arm of rig.arms){const cloth=piece(arm,cutting.sleeve,'pet-sleeve');if(f.sleeve)cloth.scale.set(...f.sleeve);cloth.position.y=f.sleeveY??0;roots.push(cloth)}
 const moving=cutting.moving.map(({geometry,plan})=>{const pivot=group(plan.at==='head'?hat:coat,plan.x,plan.y,plan.z),m=piece(pivot,geometry,'pet-charm');if(plan.side<0)m.scale.x=-1;return {pivot,plan}})
 return {remove(){rig.coverEars?.(false);for(const r of roots)r.removeFromParent();cutting.wearers--;putAway()},tick(t){for(const {pivot,plan} of moving)plan.beat(pivot,t,plan.side)}}
}
