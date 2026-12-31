import * as T from 'three'
import {blocks,ripple,tunnel} from './plan.ts'

const stone=new T.MeshStandardMaterial({name:'cave-strata',vertexColors:true,roughness:.86,side:T.DoubleSide})
const dark=new T.Color(0x2c2f3d),slate=new T.Color(0x767b90),warm=new T.Color(0x7d6a5e),moss=new T.Color(0x3f6c68)
const {smoothstep:smooth,lerp}=T.MathUtils
// One continuous skin of broken rock round three sides of the room. It rises
// into the dark at the back and opens into a tunnel there.
export function caveShell(x:number,z:number){
 const corner=2.6,path=new T.CurvePath<T.Vector3>(),v=(a:number,b:number)=>new T.Vector3(a,0,b),e=.25
 path.add(new T.LineCurve3(v(-x-e,z+1.2),v(-x-e,-z+corner)));path.add(new T.QuadraticBezierCurve3(v(-x-e,-z+corner),v(-x-e,-z-e),v(-x+corner,-z-e)))
 path.add(new T.LineCurve3(v(-x+corner,-z-e),v(x-corner,-z-e)));path.add(new T.QuadraticBezierCurve3(v(x-corner,-z-e),v(x+e,-z-e),v(x+e,-z+corner)))
 path.add(new T.LineCurve3(v(x+e,-z+corner),v(x+e,z+1.2)))
 const nx=210,ny=36,lip=5,rows=ny+lip+1,at=path.getSpacedPoints(nx),length=path.getLength(),positions:number[]=[],rgb:number[]=[],faces:number[]=[],c=new T.Color()
 for(let i=0;i<=nx;i++){
  const p=at[i]!,q=at[Math.min(nx,i+1)]!,r=at[Math.max(0,i-1)]!,tx=q.x-r.x,tz=q.z-r.z,l=Math.hypot(tx,tz),inX=-tz/l,inZ=tx/l,a=length*i/nx
  const rear=smooth(-p.z,1.5,z-.4),high=lerp(4.7,7.4,rear)+.5*Math.sin(a*.46)+.25*Math.sin(a*1.44+.6)
  for(let j=0;j<rows;j++){
   const y=Math.min(1,j/ny)**1.12*high,roof=Math.max(0,j-ny)/lip
   const big=blocks(a*.62+.16*Math.sin(y*1.3),y*.74+.2*Math.sin(a*.7),3),small=blocks(a*1.55,y*1.7,11)
   // Close to the ground the rock keeps to the line where walkers stop.
   const free=smooth(y,1.5,3.1),bulk=.16+.5*free
   const brow=(.5+.75*rear)*Math.exp(-(((y-4.25-.3*Math.sin(a*.9))/.85)**2))+.9*smooth(y,3.9,high)
   const arch=((p.x-tunnel.x)/tunnel.half)**2+(Math.max(0,y-1.2)/(tunnel.high-1.2))**2
   const mouth=p.z<-z+.6?1-smooth(arch,.9,1.35):0
   const out=lerp(-.5+bulk*big.seam+(.35+1.1*free)*big.tilt+.09*small.seam+.12*small.tilt+.12*ripple(a*.6,y*.6,a*.3)+.2*Math.exp(-y*3)+brow*(.8+.3*Math.sin(a*1.3)),-.35,mouth)-roof*1.7-tunnel.deep*mouth
   positions.push(p.x+inX*out,y-.06+roof*(.35+.2*Math.sin(a*.92)),p.z+inZ*out)
   const mottled=.5+.5*ripple(a*.64,y*1.3,a*.22),damp=smooth(ripple(a*.5,y*.22,2),.15,.75)*(1-smooth(y,2.2,4.4))
   c.copy(dark).lerp(slate,.2+.34*mottled+.34*big.tone).lerp(warm,.3*(1-smooth(y,0,2.6))).lerp(moss,.34*damp)
   // Cracks and the foot of the wall hold the shade, and it is night up there.
   c.multiplyScalar((.3+.7*big.seam)*(.72+.28*small.seam)*(1-.4*Math.exp(-y*2.8))*(1-.72*smooth(y,3.6,6.6))*(1-roof)*(1-.96*mouth))
   rgb.push(c.r,c.g,c.b)
   if(i&&j){const f=(i-1)*rows+j-1;faces.push(f,f+rows,f+1,f+1,f+rows,f+rows+1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(faces);g.computeVertexNormals()
 const wall=new T.Mesh(g,stone);wall.name='cave-wall';wall.receiveShadow=true
 return wall
}
// The point of the wall nearest to a spot, for whatever has to grow out of it.
export function onWall(wall:T.Mesh,x:number,y:number,z:number){
 const p=wall.geometry.getAttribute('position'),want=new T.Vector3(x,y,z),at=new T.Vector3(),best=new T.Vector3();let least=Infinity
 for(let i=0;i<p.count;i++){const d=at.fromBufferAttribute(p,i).distanceToSquared(want);if(d<least){least=d;best.copy(at)}}
 return best
}
