import * as T from 'three'

// A single-valued analytic cloth surface. The pole edge is immovable (u=1),
// the free edge follows two waves moving away from it. No solver, per-frame
// allocation or wall-clock RNG; shared absolute time drives each weave.
export function runCloth(geometry:T.PlaneGeometry,width:number,height:number,lean:number,time:number,speed:number,fold=1){
 const p=geometry.getAttribute('position'),uv=geometry.getAttribute('uv'),w=width*fold
 const stride=T.MathUtils.clamp(speed,0,1),phase=time*5.2%(Math.PI*10)
 const shear=Math.tan(lean),sag=(.025+.055*(1-stride))*fold,amplitude=(.105+.12*stride)*fold
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i),s=1-u,free=s*s
  // Phase advances toward increasing slack, never toward the pole.
  const wave=Math.sin(phase-10*s+1.4*v),ripple=Math.sin(phase*1.6-19*s+2.6*v)
  const billow=free===0?0:free*(amplitude*(.45+wave*.8)+.055*fold*ripple)
  const y=(v-.5)*height+s*w*shear-free*sag+free*.026*fold*wave
  p.setXYZ(i,(u-.5)*w,y,billow)
 }
 p.needsUpdate=true;geometry.computeVertexNormals()
}
