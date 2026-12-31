import * as T from 'three'
import {highlandLevel,highlandOutside,highlandTrees} from '../../world/homestead/highland.ts'
import type {Berth} from '../../world/cruise/route.ts'
import {seaLevel} from '../../world/cruise/route.ts'
import {terminal} from '../grand-station/index.ts'
import {kit} from '../city/city-kit.ts'
import {liner} from './liner.ts'

// The hill of 꾸익섬 behind the departing ship: its real outline as a cliff,
// with the very same terminal and pier the island shows. World metres are
// turned so that the ship at `from` lies at the origin and heads along +x.
export function homeCoast(scene:T.Scene,from:Berth,other:Berth){
 const root=new T.Group(),land=new T.Group(),k=kit();root.name='voyage-coast';root.rotation.y=Math.PI;root.add(land);land.position.set(-from.x,0,-from.z);scene.add(root)
 const rim:T.Vector2[]=[],n=128
 for(let i=0;i<n;i++){
  const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);let lo=10,hi=170
  // The headland of the courts swings out beside some rays: take the farthest lawn on each.
  for(let r=168;r>10;r-=2)if(highlandOutside(c*r,-109+s*r)<0){lo=r;break}
  hi=lo+2
  for(let j=0;j<6;j++){const r=(lo+hi)/2;if(highlandOutside(c*r,-109+s*r)<0)lo=r;else hi=r}
  rim.push(new T.Vector2(c*lo,-109+s*lo))
 }
 const layers=[[0,highlandLevel,0x7fb452],[.35,highlandLevel-.35,0xb98058],[1.1,4.6,0xcf9a6c],[1.5,2.6,0xb98058],[2.4,.6,0xd2a474],[5.5,-.9,0xe9d7a8],[10,seaLevel-.6,0xe9d7a8]] as const
 const p:number[]=[],c:number[]=[],tint=new T.Color(),at=(i:number,l:number)=>{const q=rim[(i+n)%n]!,[out,y]=layers[l]!,d=Math.hypot(q.x,q.y+109);return [q.x*(1+out/d),y,-109+(q.y+109)*(1+out/d)] as const}
 const tri=(color:number,...v:(readonly number[])[])=>{tint.setHex(color);for(const e of v){p.push(...e);c.push(tint.r,tint.g,tint.b)}}
 for(let i=0;i<n;i++){
  tri(layers[0][2],[0,highlandLevel,-109],at(i+1,0),at(i,0))
  for(let l=1;l<layers.length;l++){const [a,b,d,e]=[at(i,l-1),at(i+1,l-1),at(i+1,l),at(i,l)];tri(layers[l]![2],a,b,d,a,d,e)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 const hill=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}));hill.name='voyage-hill';land.add(hill)
 for(const [i,[x,z]] of highlandTrees.entries()){
  k.cyl(0x8a5f3c,x,highlandLevel+1,z,.24,2,7,.7)
  for(const [u,v,w,r] of [[0,2.7,0,1.45],[.8,2.3,.4,1],[-.8,2.4,-.3,1.05]] as const)k.ball([0x6fae4a,0xe07a3a,0x86ba4e][i%3]!,x+u,highlandLevel+v,z+w,r,r*.86,r,9)
 }
 land.add(k.mesh('voyage-trees'))
 // Clones share shapes and paints with the island, so nothing is built twice.
 const shared=new T.Group();land.add(shared)
 if(terminal.root){const t=terminal.root.clone();t.position.set(-50,highlandLevel,-100);t.scale.setScalar(1);shared.add(t)}
 const second=liner('voyage-second');second.position.set(other.x,-2.16,other.z);second.rotation.y=other.yaw;shared.add(second)
 return {
  tick(t:number,x:number){root.visible=x<330;second.position.y=-2.16+.1*Math.sin(t*.7+2)},
  release(){shared.removeFromParent()}
 }
}
