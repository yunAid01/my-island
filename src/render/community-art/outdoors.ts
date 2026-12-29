import {T,b,cyl,orb,beam,ground,deck,fence,bench,lamp,planter,gable,cream,wood,dark,blue,stone,brick,gold} from './parts.ts'
import {coastalPierDetails} from './coastal-details.ts'
export function fishingDeck(g:T.Group,roof:T.Group){
 ground(g,blue);b(g,0x7bb3b6,0,.31,0,5.7,.05,5.7)
 // Shore approach, timber pilings with deck table and rail gaps facing the water.
 b(g,stone,0,.39,-1.96,5.65,.13,1.67)
 for(const x of [-1.84,1.84])for(const z of [-1.25,.1,1.43,2.23])cyl(g,dark,x,.43,z,.12,.65)
 deck(g,0,.30,4.35,3.68,.70)

 for(const s of [-1,1])fence(g,s*2.12,-1.45,s*2.12,2.12,.81)
 fence(g,-2.12,-1.45,-.9,-1.45,.81);fence(g,.9,-1.45,2.12,-1.45,.81)
 for(const s of [-1,1]){bench(g,s*1.23,-.92,.81);b(g,wood,s*1.24,1.03,1.57,.52,.43,.40);b(g,cream,s*1.24,1.27,1.57,.57,.10,.43)}
 for(const x of [-1.78,1.78])for(const z of [-1.14,.08])b(g,wood,x,1.59,z,.12,1.59,.12)
 gable(roof,0,2.39,-.55,3.84,1.65,.56,blue)
 coastalPierDetails(g,roof)
}
export function runningPark(g:T.Group,_roof:T.Group){
 ground(g,0x96b67c);const outer=new T.Shape(),inner=new T.Path()
 outer.absellipse(0,0,2.58,2.24,0,Math.PI*2,false,0);inner.absellipse(0,0,1.45,1.12,0,Math.PI*2,true,0)
 outer.holes.push(inner)
 const track=new T.Mesh(new T.ShapeGeometry(outer,44),new T.MeshStandardMaterial({color:0xc17e69}))
 track.rotation.x=-Math.PI/2;track.position.y=.303;g.add(track)
 for(const [a,b0] of [[1.83,1.48],[2.20,1.86]] as const){
  for(let i=0;i<48;i++){const t=Math.PI*2*i/48,u=Math.PI*2*(i+1)/48
   beam(g,cream,[a*Math.cos(t),.317,b0*Math.sin(t)],[a*Math.cos(u),.317,b0*Math.sin(u)],.024)}
 }
 b(g,cream,0,.323,1.68,.09,.022,1.10)
 for(const s of [-1,1]){b(g,wood,s*.84,.88,-.25,.13,1.18,.13);b(g,blue,s*.84,1.42,-.25,.36,.24,.05)}
 b(g,blue,0,1.5,-.25,1.80,.19,.13)
 bench(g,0,-.62,.30);planter(g,-2.42,2.18);planter(g,2.42,2.18)
 for(const x of [-2.46,2.46])lamp(g,x,-2.26)
}
export function cinema(g:T.Group,_roof:T.Group){
 ground(g,0xadc39d)
 deck(g,0,-1.78,4.65,1.26,.40)
 for(const s of [-1,1])b(g,wood,s*1.88,1.48,-1.87,.16,2.0,.16)
 b(g,dark,0,1.80,-1.87,3.90,2.05,.12)
 b(g,cream,0,1.8,-1.78,3.62,1.80,.045)
 b(g,blue,0,2.86,-1.87,4.0,.13,.25)
 for(const z of [-.17,.74,1.65])for(const x of [-1.45,-.48,.48,1.45]){
  b(g,dark,x,.44,z,.48,.28,.44);b(g,blue,x,.62,z,.56,.11,.48);b(g,blue,x,.83,z-.20,.56,.41,.09)
 }
 b(g,wood,0,.88,2.46,.42,1.16,.42);b(g,dark,0,1.52,2.38,.47,.27,.36)
 const lens=cyl(g,blue,0,1.52,2.15,.10,.13);lens.rotation.x=Math.PI/2
 for(const x of [-2.42,2.42])lamp(g,x,.9)
}
export function spa(g:T.Group,roof:T.Group){
 ground(g,0xb5c79b);deck(g,.30,0,4.55,4.20,.42)
 // Basin floor and solid surrounding walls, water lies within them (not floating).
 b(g,stone,0,.53,-.18,3.65,.18,2.95)
 for(const s of [-1,1]){
  b(g,stone,s*1.72,.78,-.18,.22,.47,3.0);b(g,stone,0,.78,-.18+s*1.37,3.43,.47,.22)
 }
 b(g,0x75b4c2,0,.91,-.18,3.17,.045,2.49)
 for(let i=0;i<3;i++)b(g,stone,1.00,.59+i*.09,1.03-i*.25,.70,.16+i*.14,.30)
 for(const z of [-1.95,1.90])fence(g,-2.30,z,-.70,z,.51)
 for(const x of [-2.18,2.16])for(const z of [-1.85,1.85])b(g,wood,x,1.72,z,.13,2.48,.13)
 for(const z of [-1.85,1.85])beam(roof,wood,[-2.18,2.96,z],[2.16,2.96,z],.14)
 for(let i=0;i<11;i++)b(roof,wood,-2.16+i*.43,3.04,0,.14,.14,3.96)
 bench(g,-2.0,-.3,.51,wood);for(const x of [-1.65,2.30])planter(g,x,2.44)
}
export function camp(g:T.Group,_roof:T.Group){
 ground(g,0xa6bd88)
 for(const x of [-1.36,1.36]){
  const fabric=x<0?0xd89b67:0x789f9f
  b(g,wood,x,.33,-.84,2.15,.11,2.24)
  const w=1.87,r=1.32,a=Math.atan2(r,w/2)
  for(const s of [-1,1]){
   b(g,fabric,x+s*w*.25,1.02,-.84,Math.hypot(w/2,r),.07,2.1).rotation.z=-s*a
   beam(g,dark,[x,1.68,.21],[x+s*w/2,.38,.21],.055)
  }
  beam(g,wood,[x,1.68,-1.95],[x,1.68,.25],.09)
  for(const s of [-1,1])beam(g,dark,[x+s*.93,.40,.18],[x+s*1.1,.29,.53],.025)
  const tri=new T.Shape();tri.moveTo(-w*.5,0);tri.lineTo(w*.5,0);tri.lineTo(0,r);tri.closePath()
  const back=new T.Mesh(new T.ExtrudeGeometry(tri,{depth:.025,bevelEnabled:false}),new T.MeshStandardMaterial({color:fabric}))
  back.position.set(x,.38,-1.89);g.add(back)
  b(g,cream,x,.47,-.55,.67,.18,1.08);b(g,blue,x,.60,-.94,.55,.15,.37)
 }
 for(let i=0;i<10;i++){const a=i*Math.PI/5;orb(g,stone,.47*Math.cos(a),.39,1.28+.47*Math.sin(a),.17,.115,.14)}
 for(const s of [-1,1]){beam(g,dark,[-.26,.40,1.28+s*.21],[.26,.40,1.28-s*.21],.12)}
 orb(g,0xe6a058,0,.54,1.28,.20,.25,.18);orb(g,0xf5cb6f,0,.58,1.28,.10,.19,.09)
 for(const x of [-1.48,1.48]){bench(g,x,1.48,.30);lamp(g,x,2.44)}
}
export function theater(g:T.Group,roof:T.Group){
 ground(g,0xa4baa4);deck(g,0,-1.33,4.85,2.72,.53)
 b(g,brick,0,1.53,-2.53,4.7,1.88,.15)
 for(const s of [-1,1]){
  b(g,wood,s*2.27,1.70,-2.42,.17,2.26,.17)
  b(g,wood,s*2.27,1.70,-.12,.17,2.26,.17)
  b(g,brick,s*1.97,1.73,-.09,.57,2.22,.16)
  for(let i=0;i<5;i++)b(g,0xa85851,s*(1.73+i*.10),1.70,-.015,.05,2.08,.05)
 }
 gable(roof,0,2.89,-1.27,5.0,2.83,.90,blue)
 b(g,wood,0,2.75,-.03,4.60,.16,.25)
 for(let i=0;i<7;i++)cyl(g,gold,-1.8+i*.60,2.56,-.04,.08,.18)
 for(const x of [-.92,.92]){b(g,dark,x,.90,-2.03,.53,.64,.40);cyl(g,stone,x,1.04,-1.80,.17,.06).rotation.x=Math.PI/2}
 cyl(g,dark,0,1.14,-.82,.035,1.04);cyl(g,wood,0,.66,-.82,.19,.06);orb(g,dark,0,1.67,-.82,.09)
 for(const z of [1.02,2.05])for(const x of [-1.24,1.24])bench(g,x,z,.30)
 b(g,wood,0,.42,.17,1.38,.22,.49);b(g,wood,0,.34,.48,1.38,.09,.28)
}