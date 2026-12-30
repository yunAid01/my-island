import * as T from 'three'
import type {Stand} from '../../world/shops/shop-interiors.ts'

const stone=new T.MeshStandardMaterial({name:'cave-strata',vertexColors:true,roughness:.96,side:T.DoubleSide})
const earth=new T.MeshStandardMaterial({name:'cave-earth',vertexColors:true,roughness:1})
const dark=new T.Color(0x373446),slate=new T.Color(0x817f94),warm=new T.Color(0x877164)
const noise=(a:number,b:number,c:number)=>Math.sin(a*1.7+c*1.3)*.5+Math.sin(b*2.3-a*.9+1.1)*.3+Math.sin(c*3.1+a*2.7+b)*.2
const layer=(a:number,y:number)=>y+Math.sin(a*.36)*.43+Math.sin(a*.88+.6)*.18+.09*Math.sin(a*2.3)
function shell(x:number,z:number){
 const corner=2.6,path=new T.CurvePath<T.Vector3>(),v=(a:number,b:number)=>new T.Vector3(a,0,b),e=.25
 path.add(new T.LineCurve3(v(-x-e,z+1.2),v(-x-e,-z+corner)));path.add(new T.QuadraticBezierCurve3(v(-x-e,-z+corner),v(-x-e,-z-e),v(-x+corner,-z-e)))
 path.add(new T.LineCurve3(v(-x+corner,-z-e),v(x-corner,-z-e)));path.add(new T.QuadraticBezierCurve3(v(x-corner,-z-e),v(x+e,-z-e),v(x+e,-z+corner)))
 path.add(new T.LineCurve3(v(x+e,-z+corner),v(x+e,z+1.2)))
 const nx=216,ny=31,lip=7,rows=ny+lip+1,at=path.getSpacedPoints(nx),length=path.getLength(),positions:number[]=[],rgb:number[]=[],faces:number[]=[],c=new T.Color()
 for(let i=0;i<=nx;i++){
  const p=at[i]!,q=at[Math.min(nx,i+1)]!,r=at[Math.max(0,i-1)]!,tx=q.x-r.x,tz=q.z-r.z,l=Math.hypot(tx,tz),normalX=-tz/l,normalZ=tx/l,a=length*i/nx
  const high=4.9+.58*Math.sin(a*.46)+.28*Math.sin(a*1.44+.6),crease=.5+.5*Math.sin(a*.79+Math.sin(a*.26)*2)
  for(let j=0;j<rows;j++){
   const t=Math.min(1,j/ny),y=t*high,band=layer(a,y),ledge=Math.sin(band*8),seam=1-T.MathUtils.smoothstep(Math.abs(ledge),.06,.46)
   const rib=Math.abs(Math.sin(a*.43+.5*Math.sin(y*.63)))**3
   const corrugation=.24*noise(a*.66,y*.69,a*.3)+.18*Math.sin(a*1.45+Math.sin(y*.8)*1.4)+T.MathUtils.smoothstep(y,1.8,3.8)*(.48*rib+.21*ledge)
   // Limit ground-level geometry to the established collision envelope.
   // Above head height, tilted strata become a shallow dark roof cutaway.
   const over=T.MathUtils.smoothstep(y,2.1,high)*(.65+.43*crease)
   // Rock fins taper down from the vaulted lip. They are sculpted into the
   // continuous surface, not detached cones whose bases might float.
   let fins=0
   if(p.z<-z+.6)for(const [cx,drop,wide] of [[-6.3,1.35,.65],[-3.6,1.6,.88],[-.8,1.15,.53],[2.1,1.55,.72],[5.7,1.4,.85]] as const){
    const f=T.MathUtils.smoothstep(y,high-drop,high),w=.06+wide*f
    fins+=1.05*f*Math.exp(-(((p.x-cx)/w)**2))
   }
   const out=-.37+corrugation-.095*seam+.18*Math.exp(-y*3)+over+fins
   const roof=Math.max(0,j-ny)/lip
   const rear=p.z<-z+.6,arch=(p.x/1.92)**2+((y-1.35)/2.15)**2
   const recess=rear?(1-T.MathUtils.smoothstep(arch,.65,1.16))*(1-T.MathUtils.smoothstep(y,2.7,3.65)):0
   // A shadowed continuation at the end of the working chamber, beyond walkable ground.
   const d=out-roof*(1.55+.32*Math.sin(a*.55))-.87*recess-.22*Math.sin(a*.52)*T.MathUtils.smoothstep(y,1.2,3.4)
   positions.push(p.x+normalX*d,y-.06+roof*(.35+.2*Math.sin(a*.92)),p.z+normalZ*d)
   const mottled=.5+.5*noise(a*.64,y*1.3,a*.22)
   const stripe=.5+.5*Math.sin(band*5.2+.5*Math.sin(a*.6))
   c.copy(dark).lerp(slate,.32+.46*mottled+.15*stripe).lerp(warm,.16+.19*(1-t))
   c.multiplyScalar((1-.34*seam)*(1-.25*Math.exp(-y*2.8))*(1-.34*roof)*(1-.79*recess))
   rgb.push(c.r,c.g,c.b)
   if(i&&j){const f=(i-1)*rows+j-1;faces.push(f,f+rows,f+1,f+1,f+rows,f+rows+1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(faces);g.computeVertexNormals()
 const wall=new T.Mesh(g,stone);wall.name='cave-wall';wall.receiveShadow=true
 return wall
}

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
function ground(x:number,z:number,stands:readonly Stand[]){
 const g=new T.PlaneGeometry(x*2+2,z*2+3,72,48).rotateX(-Math.PI/2),p=g.getAttribute('position'),rgb:number[]=[],c=new T.Color(),soil=new T.Color(0x987a61),wet=new T.Color(0x686171),sand=new T.Color(0xb39a7a),slab=new T.Color(0x746c75),track=new T.Color(0x66544b)
 const cart=stands.find(s=>s.id==='cart')
 earth.map??=gravelTile()
 for(let i=0;i<p.count;i++){
  const px=p.getX(i),pz=p.getZ(i),edge=Math.max(Math.abs(px)/x,-pz/z),h=noise(px*.8,pz*.7,px*.3)
  // Ground colour describes shallow stone beds and trampled soil, not raised
  // obstacles. The darker ballast follows the existing cart rail curvature.
  const trail=Math.exp(-(((px-.7*Math.sin(pz*.55))/2.7)**2))
  const grain=px*.53+pz*.66+.28*Math.sin(pz*.8)+.25*Math.sin(px*.9)
  const strata=T.MathUtils.smoothstep(Math.sin(grain*3.4),.35,.86)
  const patch=T.MathUtils.smoothstep(noise(px*.62,pz*.6,px*.44),-.1,.65)
  const grit=noise(px*3.8,pz*4.2,px*1.6)
  let shade=0
  for(const s of stands){
   const d=Math.hypot((px-s.x)/(s.w+.35),(pz-s.z)/(s.d+.35))
   shade=Math.max(shade,1-T.MathUtils.smoothstep(d,.52,1.35))
  }
  const reach=cart?pz-cart.z:0,curve=cart?cart.x-.95*T.MathUtils.smoothstep(reach,2.6,5.8):0
  const ballast=cart?(1-T.MathUtils.smoothstep(Math.abs(px-curve)+.12*h,.46,.84))*T.MathUtils.smoothstep(reach,-3,-2.4)*(1-T.MathUtils.smoothstep(reach,5.8,6.15)):0
  p.setY(i,-.045+.021*h+.10*Math.max(0,edge-.93))
  c.copy(soil).lerp(wet,T.MathUtils.smoothstep(edge,.46,.99)*.92).lerp(sand,.22*trail)
  c.lerp(slab,.58*strata*patch*(1-.55*trail)).lerp(track,.62*ballast).multiplyScalar((.90+.18*h+.09*grit)*(1-.28*shade))
  rgb.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 const floor=new T.Mesh(g,earth);floor.receiveShadow=true;floor.name='cave-floor';return floor
}

export function mineCavern(x:number,z:number,stands:readonly Stand[]=[]){return [shell(x,z),ground(x,z,stands)]}
