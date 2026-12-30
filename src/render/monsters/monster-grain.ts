import * as T from 'three'

// One small, tileable sheet for the whole bestiary. Keep the pattern in joint
// space so it doesn't swim during a turn. Short streaks for fur and feathers,
// irregular grains for rock, wood and shell.
function grain(streak:boolean){
 const n=64,rgba=new Uint8Array(n*n*4)
 let seed=717
 const noise=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const paper=Float32Array.from({length:n*n},noise)
 const get=(x:number,y:number)=>paper[(x+n)%n+n*((y+n)%n)]!
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let sample=0
  for(let j=-2;j<=2;j++)sample+=get(x+(streak?0:j),y+j)*.2
  const tone=Math.round(164+77*sample+14*noise())
  rgba.set([tone+6,tone+3,tone,255],(y*n+x)*4)
 }
 const map=new T.DataTexture(rgba,n,n)
 map.name=streak?'fur grain':'shell grain'
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.needsUpdate=true
 return map
}
const silk=grain(true),stone=grain(false)
export function surfaceGrain(geo:T.BufferGeometry,rough:number){
 const p=geo.getAttribute('position')
 const uv=new T.Float32BufferAttribute(new Float32Array(p.count*2),2)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  uv.setXY(i,1.24*x+.91*z,y*.89+z*.39+.034*Math.sin(9*x+6*y))
 }
 geo.setAttribute('uv',uv)
 return rough>=.68&&rough<.87||rough>.9?silk:stone
}
