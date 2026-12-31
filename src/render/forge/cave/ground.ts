import * as T from 'three'
import type {Stand} from '../../../world/shops/shop-interiors.ts'
import {glowing} from './glow.ts'
import {blocks,fromTrack,puddles,ripple} from './plan.ts'

const earth=new T.MeshStandardMaterial({name:'cave-earth',vertexColors:true,roughness:.94})
const {smoothstep:smooth}=T.MathUtils
// One tiny, shared monochrome gravel tile. Colour and large-scale strata still
// come from the ground vertices; the tile only gives the dirt visible grains.
function gravelTile(){
 const size=128,data=new Uint8Array(size*size*4),hash=(x:number,y:number)=>((Math.sin(x*127.1+y*311.7+31)*43758.5453)%1+1)%1
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const at=(y*size+x)*4,v=236+19*hash(x,y);data[at]=data[at+1]=data[at+2]=v;data[at+3]=255
 }
 // Irregular scattered chips instead of a visible debugging-style grid.
 for(let i=0;i<195;i++){
  const cx=Math.floor(size*hash(i,1)),cy=Math.floor(size*hash(i,7)),r=.7+2.3*hash(i,19),a=hash(i,29)*Math.PI
  const stretch=.55+.6*hash(i,43),tone=198+35*hash(i,51),reach=Math.ceil(r*1.8)
  for(let y=-reach;y<=reach;y++)for(let x=-reach;x<=reach;x++){
   const u=x*Math.cos(a)+y*Math.sin(a),v=-x*Math.sin(a)+y*Math.cos(a),d=Math.hypot(u*stretch,v)
   if(d>r+.3)continue
   const at=(((cy+y+size)%size)*size+(cx+x+size)%size)*4,edge=1-T.MathUtils.smoothstep(d,r-.5,r+.3)
   const value=Math.round(T.MathUtils.lerp(data[at]!,T.MathUtils.clamp(tone+8*u+5*v,164,255),edge))
   data[at]=data[at+1]=data[at+2]=value
  }
 }
 const tile=new T.DataTexture(data,size,size)
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(8,6);tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;tile.generateMipmaps=true;tile.needsUpdate=true
 return tile
}
// How far a spot lies outside its puddle; below 1 is under water.
const pool=(x:number,z:number)=>puddles.reduce((best,p)=>{const a=Math.atan2(z-p.z,x-p.x);return Math.min(best,Math.hypot(x-p.x,(z-p.z)*1.35)/(p.r*(1+.13*Math.sin(a*3+p.x)+.07*Math.sin(a*5+p.z))))},9)
export function caveGround(x:number,z:number,stands:readonly Stand[]){
 // Behind it reaches into the tunnel, in front it runs on into the dark.
 const back=3.4,front=6.5,g=new T.PlaneGeometry(x*2+2,z*2+back+front,92,88).rotateX(-Math.PI/2).translate(0,0,(front-back)/2)
 const p=g.getAttribute('position'),rgb:number[]=[],c=new T.Color()
 const rock=new T.Color(0x747484),damp=new T.Color(0x3b3d4b),soil=new T.Color(0x7d6758),ballast=new T.Color(0x453c3a)
 earth.map??=gravelTile()
 for(let i=0;i<p.count;i++){
  const px=p.getX(i),pz=p.getZ(i),edge=Math.max(Math.abs(px)/x,-pz/z),h=ripple(px*.8,pz*.7,px*.3)
  const slab=blocks(px*.52+.2*Math.sin(pz),pz*.6,29),rail=fromTrack(px,pz),wet=1-smooth(pool(px,pz),.9,1.5)
  let shade=0
  for(const s of stands)shade=Math.max(shade,1-smooth(Math.hypot((px-s.x)/(s.w+.35),(pz-s.z)/(s.d+.35)),.52,1.35))
  p.setY(i,-.03+.02*h+.012*slab.seam-.024*wet+.10*Math.max(0,Math.min(1.1,edge)-.93))
  // Trodden earth down the middle and along the track, bare slabs elsewhere.
  const trodden=Math.max(Math.exp(-(((px-.7*Math.sin(pz*.55))/2.1)**2)),.8*Math.exp(-((rail/1.1)**2)))
  c.copy(rock).lerp(damp,.2+.5*slab.tone).multiplyScalar(.5+.5*slab.seam).lerp(soil,.75*trodden).lerp(ballast,.7*(1-smooth(rail,.42,.85)))
  c.multiplyScalar((.88+.16*h)*(1-.36*shade)*(1-.55*wet)*(1-.55*smooth(edge,.8,1.02))*(1-smooth(-pz,z-.2,z+2.2))*(1-smooth(pz,z-1.2,z+2.4)))
  rgb.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 const floor=new T.Mesh(g,earth);floor.receiveShadow=true;floor.name='cave-floor';return floor
}
// Still water lies level in the hollows; its edge is where the ground comes up.
export function caveWater(){
 const at:number[]=[],rgb:number[]=[],deep=new T.Color(0x0b1c26),sheen=new T.Color(0x3d6a78),c=new T.Color()
 for(const p of puddles){const n=28,rim=(i:number)=>{const a=i/n*Math.PI*2,r=p.r*1.08*(1+.13*Math.sin(a*3+p.x)+.07*Math.sin(a*5+p.z));return [p.x+Math.cos(a)*r,0,p.z+Math.sin(a)*r/1.35]};
  // The far bank mirrors the lit wall, the near side shows the dark bottom.
  const tone=(i:number)=>{const a=i/n*Math.PI*2;c.copy(deep).lerp(sheen,.75*Math.max(0,-Math.sin(a+.35))**1.5+.1);return [c.r,c.g,c.b]}
  for(let i=0;i<n;i++){at.push(p.x,0,p.z,...rim(i+1),...rim(i));c.copy(deep);rgb.push(c.r,c.g,c.b,...tone(i+1),...tone(i))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 const water=new T.Mesh(g,glowing('cave-water',.55,.14))
 water.position.y=-.01;water.name='cave-water';return water
}
