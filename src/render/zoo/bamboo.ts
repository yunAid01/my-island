import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

let stem:T.Mesh|undefined
/** A jointed stem with a few leaves, lying across the paw that holds it. */
export function bamboo(){
 if(!stem){
  const paint=(g:T.BufferGeometry,c:number)=>{const k=new T.Color(c),n=g.attributes.position!.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
  const parts=[0,1,2].flatMap(i=>[paint(new T.CylinderGeometry(.021,.024,.26,8).translate(0,-.3+i*.27,0),0x8fb24a),paint(new T.CylinderGeometry(.028,.028,.02,8).translate(0,-.17+i*.27,0),0xc9d68a)])
  for(const [y,a] of [[.3,.4],[.36,2.6],[.4,4.4],[.1,3.4]] as const)parts.push(paint(new T.SphereGeometry(1,8,5).scale(.028,.13,.008).translate(0,.13,0).rotateX(.95).rotateY(a).translate(0,y,0),0x6d9a3a))
  stem=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({name:'Zoo bamboo',vertexColors:true,roughness:.7}))
 }
 const one=stem.clone();one.rotation.set(.5,0,1.15);one.position.set(-.04,-.03,.1);return one
}
