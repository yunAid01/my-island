import * as T from 'three'
import {rise} from '../../world/harbor/harbor.ts'

// Weathered shore stones: an asymmetric, flattened slab profile in four
// cross-sections, not a sphere or regular polyhedron. Local bounds stay
// within the original unit ellipsoid envelope for existing rock placements.
export function shoreRockGeometry(seed:number,w=1,h=1,d=1){
 const xyz:number[]=[],faces:number[]=[],n=7,phase=seed*2.399
 const profile=[[-.83,.58],[-.44,.91],[.27,.87],[.72,.58]] as const
 for(const [j,[y,r]] of profile.entries()){
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n+.12*Math.sin(i*3.1+phase),bulge=.93+.07*Math.sin(a*3+phase)
   const x=Math.cos(a)*r*bulge+.085*j/3*Math.sin(phase),z=Math.sin(a)*r*bulge+.055*j/3*Math.cos(phase)
   // Tilt the bedding slightly without expanding the old local bound.
   const lift=T.MathUtils.clamp(y+.09*Math.sin(a+phase)+.035*Math.cos(a*3-phase),-.96,.96)
   xyz.push(w*x,h*lift,d*z)
   if(j){const k=j*n+i,next=j*n+(i+1)%n;faces.push(k-n,k,next-n,next-n,k,next)}
  }
 }
 const bottom=xyz.length/3;xyz.push(-.03*w,-.97*h,.04*d)
 const top=xyz.length/3;xyz.push(.06*w*Math.sin(phase),.94*h,.09*d*Math.cos(phase))
 for(let i=0;i<n;i++){const next=(i+1)%n;faces.push(bottom,i,next,top,3*n+next,3*n+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(faces);g.computeVertexNormals();g.computeBoundingBox()
 return g
}

// Match sea.ts's actual water surface (-.7 island Y units), not an arbitrary
// gradient around the stone's centre. Above the splash line, dry strata
// lighten softly. No moss on seawater rocks.
export function shoreRockShade(centerY:number,p:T.Vector3,rx=0,ry=0){
 const z=p.z*Math.cos(ry)-p.x*Math.sin(ry)
 const worldY=centerY+p.y*Math.cos(rx)-z*Math.sin(rx)
 const dry=T.MathUtils.smoothstep(worldY,-.7*rise-.18,-.7*rise+.64)
 const seam=.91+.11*Math.sin(p.y*9+p.x*2.5+.4*Math.sin(p.z*6))
 return (.57+.47*dry)*seam
}
