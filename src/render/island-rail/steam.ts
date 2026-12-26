import * as T from 'three'

const count=14,life=3.4
// Round puffs that leave the chimney, drift with the train's own wind and
// melt away by shrinking, so they need no sorting and cost one draw.
export function steamPlume(){
 const g=new T.SphereGeometry(1,14,10),p=g.getAttribute('position')
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.09*Math.sin(x*5+z*3)+.08*Math.cos(y*6-x*2);p.setXYZ(i,x*r,y*r,z*r)}
 g.computeVertexNormals()
 const mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xfffaf0,emissive:0xfff3e2,emissiveIntensity:.28,roughness:1}),count)
 mesh.name='engine-steam';mesh.frustumCulled=false
 const m=new T.Matrix4(),at=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3(),turn=new T.Euler()
 return {mesh,
  // `speed` is metres a second forward; the plume lies back as it rises.
  tick(t:number,speed:number,from:T.Vector3){
   const pace=.45+Math.min(1,speed/5)*.55
   for(let i=0;i<count;i++){
    const age=((t*pace/life+i/count)%1),grow=Math.sin(Math.min(1,age*2.6)*Math.PI/2),fade=1-T.MathUtils.smoothstep(age,.55,1),drift=age*life
    at.set(from.x+.16*Math.sin(i*2.3+t*.7)*drift*.5,from.y+drift*.62+.12,from.z-speed*drift*.42)
    size.setScalar(Math.max(.0001,(.14+.42*grow*(.75+.25*Math.sin(i*4.1)))*fade))
    mesh.setMatrixAt(i,m.compose(at,q.setFromEuler(turn.set(i,i*2+t*.3,0)),size))
   }
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
