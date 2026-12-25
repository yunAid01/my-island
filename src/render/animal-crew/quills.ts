// The hedgehog coat.
import * as T from 'three'

let quillGeometry:T.BufferGeometry|undefined
const quillPaint=new T.MeshStandardMaterial({name:'Crew quills',vertexColors:true,roughness:.8})
function quill(){
 const g=new T.ConeGeometry(.05,.19,6,1).translate(0,.065,0),p=g.getAttribute('position'),c=new Float32Array(p.count*3),shade=new T.Color()
 for(let i=0;i<p.count;i++)shade.setHex(p.getY(i)>.1?0xf3dcb8:0x6b4c40).toArray(c,i*3)
 g.setAttribute('color',new T.BufferAttribute(c,3));return g
}
export function quills(parent:T.Object3D,x:number,y:number,z:number,r:readonly [number,number,number],count:number,keep:(x:number,y:number,z:number)=>boolean){
 const slot=new T.Object3D(),up=new T.Vector3(0,1,0),n=new T.Vector3(),spots:T.Matrix4[]=[]
 for(let i=0;i<count;i++){
  const v=1-2*(i+.5)/count,q=Math.sqrt(1-v*v),a=i*2.39996
  n.set(q*Math.cos(a),v,q*Math.sin(a));if(!keep(n.x,n.y,n.z))continue
  slot.position.set(x+n.x*r[0],y+n.y*r[1],z+n.z*r[2])
  // They lie back and down a little, as when calm.
  slot.quaternion.setFromUnitVectors(up,n.add(new T.Vector3(0,-.25,-.45)).normalize());slot.updateMatrix();spots.push(slot.matrix.clone())
 }
 const many=new T.InstancedMesh(quillGeometry??=quill(),quillPaint,spots.length)
 spots.forEach((m,i)=>many.setMatrixAt(i,m));many.castShadow=true;parent.add(many)
}
