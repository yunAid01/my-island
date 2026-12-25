import * as T from 'three'
import {annex,annexSurface,expansionMetric,expansionBridge,bridgeEnd,bridgeSurface,expansionPlots,expansionPlaza,annexStops,expansionGround} from '../../world/island-rail/expansion.ts'
import {bufferedRoute} from '../../world/footpath.ts'
import {box,group,batch} from '../toys.ts'
import {wallSign} from '../shop-room.ts'
export function expansionIsland(root:T.Group){
 const geo=new T.PlaneGeometry(annex.rx*2.1,annex.rz*2.1,64,74).rotateX(-Math.PI/2)
 geo.translate(annex.x,0,annex.z)
 const p=geo.attributes.position!,rgb=new Float32Array(p.count*3),color=new T.Color(),grass=new T.Color(0x8cbf72),sand=new T.Color(0xe5c899)
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=expansionMetric(x,z);p.setY(i,annexSurface(x,z));color.copy(grass).lerp(sand,Math.max(0,Math.min(1,(d-.84)/.18))).multiplyScalar(.97+.035*Math.sin(x*1.6+z*.8));color.toArray(rgb,i*3)}
 geo.setAttribute('color',new T.BufferAttribute(rgb,3));geo.computeVertexNormals()
 const land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93}));land.receiveShadow=true;land.name='new-rail-island';root.add(land)
 const bridge=group(root);bridge.name='new-rail-bridge'
 const b=expansionBridge,n=Math.ceil((bridgeEnd-b.from)/.43),w=(bridgeEnd-b.from)/n
 for(let i=0;i<n;i++){
  const a=b.from+(i+.5)*w,y=bridgeSurface(a),dy=bridgeSurface(a+w/2)-bridgeSurface(a-w/2)
  box(bridge,[0xd5ac7d,0xe0bd91,0xcba274][i%3]!,a,y-.08,b.z,Math.hypot(w,dy)+.015,.16,b.half*2).rotation.z=Math.atan2(dy,w)
 }
 for(const side of [-1,1])for(let x=b.from;x<bridgeEnd;x+=1.2){
  const y=bridgeSurface(x),z=b.z+side*b.half,end=Math.min(x+1.2,bridgeEnd),dy=bridgeSurface(end)-y
  box(bridge,0x567e75,x,y+.48,z,.11,.96,.11)
  box(bridge,0x567e75,(x+end)/2,y+dy/2+.84,z,Math.hypot(end-x,dy),.10,.12).rotation.z=Math.atan2(dy,end-x)
 }
 for(let x=b.from+4;x<bridgeEnd;x+=7)for(const z of [b.z-1.5,b.z+1.5]){
  const y=bridgeSurface(x);box(bridge,0x9c9e90,x,(y-6)/2,z,.52,y+6,.52)
 }
 batch(bridge)
 const paths=group(root),clear=(x:number,z:number)=>Number.isFinite(expansionGround(x,z))
 const routes=[...annexStops.map(s=>s.goal),...expansionPlots.map(p=>({x:p.x,z:p.z+3.9})),{x:bridgeEnd,z:b.z}]
 for(const goal of routes){
  const points=[expansionPlaza,...bufferedRoute(expansionPlaza,goal,clear)]
  for(let j=1;j<points.length;j++){
   const a=points[j-1]!,q=points[j]!,d=Math.hypot(q.x-a.x,q.z-a.z),count=Math.ceil(d/.7),yaw=Math.atan2(q.x-a.x,q.z-a.z)
   for(let i=0;i<count;i++){
    const u=(i+.5)/count,x=a.x+(q.x-a.x)*u,z=a.z+(q.z-a.z)*u,h=expansionGround(x,z)
    if(h==null)continue
    box(paths,[0xe0cd9e,0xe6d6b0,0xdcc695][(i+j)%3]!,x,h+.025,z,1.28,.045,d/count+.05).rotation.y=yaw
   }
  }
 }
 paths.name='rail-walking-lanes';batch(paths)
 // Low, irregular meadow clumps on the shoreline; no collision footprint or
 // new gatherable IDs. One instanced draw instead of scattered single meshes.
 const blooms=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.95}),100),dummy=new T.Object3D(),tint=new T.Color()
 let plants=0
 for(let i=0;i<100;i++){
  const a=i*2.39996,r=.87+.06*Math.sin(i*1.71),x=annex.x+annex.rx*r*Math.cos(a),z=annex.z+annex.rz*r*Math.sin(a),h=expansionGround(x,z)
  if(h==null||h<-.7||Math.abs(z-b.z)<3&&x<bridgeEnd+4)continue
  dummy.position.set(x,h+.08,z);dummy.rotation.y=a;dummy.scale.set(.16+.08*Math.sin(i)**2,.09,.12);dummy.updateMatrix()
  blooms.setMatrixAt(plants,dummy.matrix);blooms.setColorAt(plants++,tint.setHex([0x5e9a62,0x90bd6e,0xd8c888,0xf2dfa9][i%4]!))
 }
 blooms.count=plants;blooms.computeBoundingSphere();root.add(blooms)
 const plaza=group(root,expansionPlaza.x,annex.y,expansionPlaza.z);plaza.name='rail-plaza'
 const ring=new T.Mesh(new T.CylinderGeometry(4.1,4.25,.12,44),new T.MeshStandardMaterial({color:0xe7d8b9,roughness:.9}));ring.position.y=-.035;ring.receiveShadow=true;plaza.add(ring)
 const steps=new T.Mesh(new T.TorusGeometry(3.35,.045,6,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xbca884}));steps.position.y=.035;plaza.add(steps)
 for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const u=Math.sin(a),v=Math.cos(a);box(plaza,0x6b9b89,u*2,.038,v*2,.14,.02,1.6).rotation.y=a}
 const colors=[0xe28b67,0x639b91,0xf1a7c3,0x91b656]
 for(const p of expansionPlots){
  const plot=group(root,p.x,annex.y,p.z);plot.name='future-plot-'+p.role
  box(plot,0xc4b18c,0,.035,0,6.25,.08,5.85)
  for(const side of [-1,1]){
   for(let i=0;i<7;i++)box(plot,colors[p.role]!,side*3.05,.42,(i-3)*.91,.15,.84,.15)
   for(let i=0;i<7;i++)box(plot,colors[p.role]!,(i-3)*1.01,.42,side*2.87,.15,.84,.15)
   for(const h of [.26,.62]){
    box(plot,0xead7b6,side*3.05,h,0,.1,.09,5.8)
    box(plot,0xead7b6,0,h,side*2.87,6.1,.09,.10)
   }
  }
  box(plot,0x8b7458,0,.74,2.91,.12,1.48,.12)
  wallSign(plot,'보존 예정지 '+(p.role+1),1.6,.47,0,1.28,3.03)
  batch(plot)
 }
 return land
}
