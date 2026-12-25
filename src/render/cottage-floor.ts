import * as T from 'three'

// One authored 512px tile covers the full cutaway floor. Long brushed grain,
// staggered joints and restrained knots replace thousands of bevel triangles.
const n=512
const palette=[0xd4a575,0xd9ad7b,0xc99a69,0xd1a16f]
const materials=new Map<boolean,T.MeshStandardMaterial>()
export function cottageFloorMaterial(night=false){
 const cached=materials.get(night)
 if(cached)return cached
 const pixels=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)/n,v=(j+.5)/n,x=u*10-5,z=(1-v)*8
  const row=Math.min(15,Math.floor(z*2)),f=z*2-row
  const split=(row*2.37)%6-3,side=x<split?0:1
  const color=palette[(row+side*2)%palette.length]!
  const phase=row*1.723+side*2.41
  const drift=.12*Math.sin(u*13+phase)+.062*Math.sin(u*27+phase*2)+.021*Math.sin(u*47+phase)
  const grain=Math.sin((f+drift)*37+phase)+.43*Math.sin((f+drift*.61)*91+u*7)
  const longGrain=.52*Math.sin(u*21+Math.sin(f*6+phase)*1.6+phase)
  const knotX=Math.sin(row*4.13+side*2.5)*.7+(side? .34:-.34)
  const knot=Math.hypot((x-knotX)*.7,(f-.52)*2.7)
  const ring=row%3===0?.085*Math.exp(-8*knot)*Math.sin(knot*43):0
  const edge=Math.min(f,1-f),join=Math.abs(x-split)
  const seam=(1-T.MathUtils.smoothstep(edge,.006,.037))*.28+
   (1-T.MathUtils.smoothstep(join,.006,.045))*.21
  const bevel=.037*Math.exp(-(((edge-.05)/.024)**2))
  // Wall lamps warm the rear boards while the open entry remains subdued.
  const bounce=night?Math.exp(-((Math.abs(x)-2.1)**2/3.8+(z-1.5)**2/3.5)):0
  const tone=1+.026*grain+.023*longGrain+ring+bevel-seam+.15*bounce-(night?.05*Math.min(1,z/7):0)
  const k=(j*n+i)*4
  pixels[k]=Math.min(255,Math.max(0,(color>>16)*(tone+.05*bounce)))
  pixels[k+1]=Math.min(255,Math.max(0,((color>>8)&255)*(tone+.015*bounce)))
  pixels[k+2]=Math.min(255,Math.max(0,(color&255)*(tone-.055*bounce)))
  pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,n,n)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 const material=new T.MeshStandardMaterial({name:'cottage-oiled-timber',map,roughness:.82})
 materials.set(night,material)
 return material
}
