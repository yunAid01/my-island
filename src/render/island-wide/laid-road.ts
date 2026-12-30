import * as T from 'three'
import {roadDeck} from '../../world/homestead/roads.ts'
import {districtLane} from '../../world/harbor/harbor-district.ts'
import {railNear} from '../../world/island-rail/line.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
import {kerbGeometry,kerbs,layPath,limestone,pathField,pathMaterial,type Field,type Spot,type Walk} from '../stone-path/stone-path.ts'

const material=pathMaterial(),stone=new T.MeshStandardMaterial({roughness:.86}),kerb=kerbGeometry()
const open=(x:number,z:number)=>roadDeck(x,z)===undefined&&(railNear(x,z)?.d??9)>2.5
// The dirt road of the outer island, laid on the very triangles of the lawn.
// `keep` leaves out what another road or a boardwalk already covers.
export function laidRoad(walks:readonly Walk[],rounds:readonly Field[],more:readonly Spot[]=[],keep:(x:number,z:number)=>boolean=()=>true){
 const root=new T.Group(),floor=terrainMesh(),field=pathField([...walks],[...rounds]),all=[...walks.flatMap(w=>[...w.line]),...more]
 const xs=all.map(p=>p[0]),zs=all.map(p=>p[1])
 const dry=(x:number,z:number)=>open(x,z)&&keep(x,z)
 const paved=layPath(field,{x0:Math.min(...xs)-3,x1:Math.max(...xs)+3,z0:Math.min(...zs)-3,z1:Math.max(...zs)+3},.42,dry),at:number[]=[],rim:number[]=[]
 const y=(x:number,z:number)=>floor(x,z)+.03
 for(const [x,z,inside] of paved.at){at.push(x,y(x,z),z);rim.push(inside)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('rim',new T.Float32BufferAttribute(rim,1));g.setIndex(paved.index);g.computeVertexNormals()
 const paving=new T.Mesh(g,material);paving.receiveShadow=true;root.add(paving)
 const edge=kerbs(paved.loops,.6).filter(k=>dry(k.x,k.z)&&!districtLane(k.x,k.z,1.15)),stones=new T.InstancedMesh(kerb,stone,edge.length),o=new T.Object3D(),c=new T.Color()
 edge.forEach((k,i)=>{o.position.set(k.x,y(k.x,k.z)-.02,k.z);o.rotation.y=-k.yaw;o.scale.set(k.length*.965,.09,.2);o.updateMatrix();stones.setMatrixAt(i,o.matrix);stones.setColorAt(i,c.setHex(limestone[i%limestone.length]!))})
 stones.receiveShadow=true;root.add(stones)
 return root
}
