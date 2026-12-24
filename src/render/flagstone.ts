import * as T from 'three'
// Original, seam-free natural stone mosaic, generated once at scene creation.
// The entire path still has the same index buffer and collision rules: one
// repeating 256px texture, not thousands of individual stone objects.
const cells=6,size=256,tau=2*Math.PI
const wrap=(n:number)=>((n%cells)+cells)%cells
function hash(x:number,y:number,s:number){
 let n=Math.imul(wrap(x)+1,0x45d9f3b)^Math.imul(wrap(y)+1,0x119de1f3)^Math.imul(s+1,0x27d4eb2d)
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
const palette=[
 [158,162,150],[171,170,154],[184,181,163],[147,157,149],
 [173,177,168],[193,184,169],[164,164,158],[151,167,166]
] as const
let texture:T.DataTexture|undefined
export function flagstoneTexture(){
 if(texture)return texture
 const data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const px=x/size,py=y/size,
   u=px*cells+.13*Math.sin(tau*(py*2+px))+.08*Math.cos(tau*px*3),
   v=py*cells+.10*Math.cos(tau*(px*2-py))+.10*Math.sin(tau*py*3)
  const iu=Math.floor(u),iv=Math.floor(v)
  let best=Infinity,next=Infinity,bx=0,by=0,nx=0,ny=0,kx=0,ky=0
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   const cx=iu+i,cy=iv+j,sx=cx+.5+(hash(cx,cy,1)-.5)*.74,sy=cy+.5+(hash(cx,cy,2)-.5)*.74
   const d=(sx-u)**2+(sy-v)**2
   if(d<best){next=best;nx=bx;ny=by;best=d;bx=sx;by=sy;kx=cx;ky=cy}
   else if(d<next){next=d;nx=sx;ny=sy}
  }
  const edge=(next-best)/(2*Math.max(.01,Math.hypot(nx-bx,ny-by)))
  const grain=((Math.imul(x+1,92821)^Math.imul(y+1,68917))>>>0)%13-6
  const stone=palette[Math.floor(hash(kx,ky,3)*palette.length)]!
  const moss=hash(kx,ky,4)>.84&&Math.sin(u*5+v*3)>.25
  const joint=moss?[122,142,92]:[200,174,140]
  const rim=1-T.MathUtils.smoothstep(edge,.045,.125)
  const light=(nx-bx+ny-by)<0?18:-14
  const mix=T.MathUtils.smoothstep(edge,.03,.062)
  const off=(y*size+x)*4
  for(let c=0;c<3;c++)data[off+c]=Math.round(T.MathUtils.clamp(
   joint[c]!*(1-mix)+(stone[c]!+rim*light+grain*.66)*mix,0,255))
  data[off+3]=255
 }
 texture=new T.DataTexture(data,size,size,T.RGBAFormat,T.UnsignedByteType)
 texture.colorSpace=T.SRGBColorSpace
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 texture.name='hand-laid-flagstones'
 return texture
}