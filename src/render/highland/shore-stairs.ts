import {pierOutfit} from './pier-outfit.ts'
import {pileWash} from '../island-wide/pile-wash.ts'
import {BoxGeometry,type Object3D} from 'three'
import {coastBed,coastRocks,coastPierPileBottom} from './shore-stairs-rocks.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {boardwalks} from '../../world/homestead/long-shore.ts'
import {coastDescent,descentTreads,descentGradeY,hillPier,hillShelter} from '../../world/homestead/hill-park.ts'
const granite=[0xb9b5aa,0xc8c2b5,0xaaa99f,0xd0c8b6],stone=0x9d9a90,wood=0xa46943,oak=0xc18b57,iron=0x5d645b
function core(k:Joiner,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const g=new BoxGeometry(w,h,d);k.put(g,c,x,y,z,undefined,.04);g.dispose()
}
export function shoreDescent(k:Joiner,root?:Object3D,tide={value:0}){
 const {x,half,top,end}=coastDescent
 for(const [i,t] of descentTreads.entries()){
  const z=(t.top+t.end)/2,run=t.top-t.end,depth=Math.max(.36,t.y-t.lower+.20)
  // Flat capstones with exposed risers, staggered masonry seams and solid base.
  core(k,stone,x,t.y-depth/2-.04,z,half*2+.4,depth,run+.015)
  for(let j=0;j<3;j++)k.box(granite[(i+j*3)%4]!,x+(j-1)*1.26,t.y-.075,z,1.245,.15,run+.015,undefined,.045)
  for(const side of [-1,1])k.box(granite[(i+2)%4]!,x+side*(half+.23),t.y-.13,z,.45,.33,run+.01,undefined,.055)
 }
 // Stone retaining cheeks and broad dressed piers carry the wood rails.
 for(const side of [-1,1]){
  const u=x+side*(half+.24)
  for(let i=0;i<descentTreads.length;i+=2){
   const a=descentTreads[i]!,b=descentTreads[Math.min(i+1,descentTreads.length-1)]!,z=(a.top+b.end)/2
   const base=Math.min(coastBed(u,z)-.3,descentGradeY(z)-.9)
   const h=Math.max(.45,a.y-base)
   core(k,stone,u,base+h/2,z,.48,h,a.top-b.end-.02)
   k.box(granite[(i+1)%4]!,u,a.y+.09,z,.58,.18,a.top-b.end+.03,{rx:-Math.atan2(a.y-b.lower,a.top-b.end)})
  }
  const posts=[top,-140.5,-143,-145.5,-147.3,-150,-152.5,-155,-157.4,end]
  for(const [i,z] of posts.entries()){
   const y=descentGradeY(z)
   k.box(stone,u,y+.06,z,.63,.84,.66,undefined,.04)
   k.box(oak,u,y+.65,z,.20,.71,.21,undefined,.03)
   k.box(oak,u,y+1.04,z,.29,.13,.30,undefined,.04)
   const next=posts[i+1]
   if(next!==undefined){const low=descentGradeY(next);for(const level of [.53,1.04])k.tube(level>.8?wood:iron,level>.8?.077:.044,[[u,y+level,z],[u,low+level,next]],6)
    for(let j=1;j<=2;j++){const t=j/3;k.pole(iron,u,y+(low-y)*t+.785,z+(next-z)*t,.044,.54)}
   }
  }

 }
 coastRocks(k)
 const piles:[number,number,number][]=[]
 fishingPier(k,piles)
 if(root){pierOutfit(root);pileWash(root,piles,tide)}
}
function fishingPier(k:Joiner,piles:[number,number,number][]){
 const d=hillPier,w=d.right-d.left,l=d.back-d.front,cx=(d.left+d.right)/2,cz=(d.front+d.back)/2,y=d.y
 // Piles, cross-bracing, joists and individually laid decking.
 for(const z of [d.back-.6,cz,d.front+.6])for(const x of [d.left+.55,cx,d.right-.55]){
  piles.push([x,z,.25])
  const bottom=coastPierPileBottom(x,z)
  k.pole(0x755e48,x,(y-.13+bottom)/2,z,.25,y-.13-bottom)
  k.box(oak,x,y-.22,z,.62,.39,.62)
 }
 for(const x of [d.left+.55,cx,d.right-.55])k.box(0x856345,x,y-.34,cz,.26,.28,l)
 const planks=[0xd8ab77,0xb78455,0xc79361,0xd6a16a,0xc39668]
 for(let i=0;i<26;i++){
  const split=cx+(i%3-1)*1.6,v=d.front+(i+.5)*l/26
  for(const [a,b] of [[d.left,split],[split,d.right]] as const)
   core(k,planks[(i+(a===d.left?0:2))%5]!, (a+b)/2,y-.065,v,b-a-.015,.13,l/26-.014)
 }
 const edge=(a:number,b:number,c:number,e:number)=>{
  const len=Math.hypot(c-a,e-b),n=Math.max(1,Math.round(len/1.4))
  for(let i=0;i<=n;i++){const t=i/n;k.box(wood,a+(c-a)*t,y+.42,b+(e-b)*t,.16,.84,.16)}
  for(const h of [.42,.86])k.tube(wood,.065,[[a,y+h,b],[c,y+h,e]],6)
 }
 // The side rails open where the boardwalks leave for the low beaches.
 for(const b of boardwalks){
  const u=b.from===d.left?d.left+.07:d.right-.07
  edge(u,d.back,u,b.z+b.half);edge(u,b.z-b.half,u,d.front)
 }
 edge(d.left+.07,d.back,coastDescent.x-coastDescent.half,d.back)
 edge(coastDescent.x+coastDescent.half,d.back,d.right-.07,d.back)
 // The seaward edge remains entirely open for casting, with low wheel stops.
 k.box(wood,cx,y+.04,d.front+.04,w,.08,.09)
 const {x,z,w:sw,d:sd}=hillShelter
 // Small open-sided shelter, with windbreak and bench rather than a fake door.
 for(const a of [-1,1])for(const b of [-1,1]){
  k.box(stone,x+a*sw*.43,y+.14,z+b*sd*.42,.31,.28,.31)
  k.box(wood,x+a*sw*.43,y+1.37,z+b*sd*.42,.21,2.48,.21)
 }
 for(const a of [-1,1]){
  for(let i=0;i<9;i++){const u=(i+.5)/9,xx=x+a*u*(sw/2+.28),yy=y+3.03-u*.60
   k.box(i%2?0x557c79:0x618e86,xx,yy,z,(sw/2+.28)/9+.04,.13,sd+.44,{rz:-a*.30})}
  k.box(wood,x+a*(sw/2+.2),y+2.40,z,.13,.22,sd+.40)
 }
 k.box(wood,x,y+3.08,z,.19,.17,sd+.44)
 for(let i=0;i<8;i++)k.box(oak,x+sw*.41,y+.34+i*.21,z,.09,.19,sd*.84)
 k.box(oak,x+sw*.18,y+.51,z,.49,.14,sd*.76)
 for(const b of [-1,1])k.box(wood,x+sw*.18,y+.23,z+b*sd*.27,.16,.46,.19)
 k.box(0xe4d6a7,x+sw*.41,y+1.68,z,.11,.24,.32)
}
