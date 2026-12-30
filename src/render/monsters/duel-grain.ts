import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
type Island=Exclude<Region,'home'>
const {floor,sin,cos,PI}=Math
const tau=2*PI

// Seamless, seeded grain. One repeat is a few metres across, so zooming in
// reveals pores, frost veins or the fine fibres between individual planks.
export function mineralGrain(g:T.BufferGeometry,id:Island){
 const n=256,rgba=new Uint8Array(n*n*4)
 const hash=new Float32Array(n*n)
 let state=Number(id.charCodeAt(1)*1237343)
 for(let i=0;i<hash.length;i++){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  hash[i]=state/4294967296
 }
 function noise(x:number,y:number,w:number,h=w){
  const a=x*w,b=y*h,i=floor(a),j=floor(b),u=a-i,v=b-j
  const l=i&(w-1),r=(i+1)&(w-1),p=(j&(h-1))*n,q=((j+1)&(h-1))*n
  const s=u*u*(3-2*u),t=v*v*(3-2*v)
  return (1-t)*((1-s)*hash[p+l]!+s*hash[p+r]!)+t*((1-s)*hash[q+l]!+s*hash[q+r]!)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i/n,z=j/n,k=j*n+i
  const macro=noise(x,z,4),fibre=noise(x,z,32),grain=hash[k]!
  let value=207+17*macro+12*fibre+15*grain
  if(id==='deep'||id==='squirrel'){
   const t=z+.036*macro+.017*sin(tau*x*2)+.002*fibre
   value+=19*(noise(x,t,4,64)-.59)+6*cos(50*t*tau)
  }else if(id==='ice'){
   const vein=noise(x+.04*macro,z,8,4)
   value+=Math.abs(vein-.55)<.019?19:7*sin(tau*vein)
  }else if(id==='desert'){
   value+=6*sin(tau*(10*z+.98*macro+.046*fibre))
  }else if(id==='moon'){
   value+=9*noise(x,z,16)-22*(grain>.975?1:0)
  }else if(id==='sky'){
   value+=7*sin(tau*(x+2*z+.487*macro))
  }else if(id==='amazon'){
   value-=23*noise(x,z,8)*fibre
  }else value-=grain<.107?31:12*noise(x,z,8)
  const tone=Math.max(0,Math.min(255,value))
  rgba[4*k]=tone
  rgba[4*k+1]=tone
  rgba[4*k+2]=tone
  rgba[4*k+3]=255
 }
 const p=g.getAttribute('position'),uv=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i++){
  uv[2*i]=p.getX(i)*.178
  uv[2*i+1]=p.getZ(i)*.178
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 const stamp=new T.DataTexture(rgba,n,n)
 stamp.name='arena-grain-'+id
 stamp.wrapS=stamp.wrapT=T.RepeatWrapping
 stamp.magFilter=T.LinearFilter
 stamp.minFilter=T.LinearMipmapLinearFilter
 stamp.generateMipmaps=true
 stamp.needsUpdate=true
 return stamp
}
