import {T,b,cyl,beam,ground,deck,bench,lamp,planter,cream,wood,dark,blue,stone,gold} from './parts.ts'
type Point=[number,number,number]
/** Original miniature tapered glass landmark, not a replica asset. */
export function skyTower(g:T.Group,_roof:T.Group){
 ground(g,0xa9c19b);cyl(g,stone,0,.47,0,2.16,.32);cyl(g,cream,0,.70,0,1.6,.20)
 const sections=[[.80,1.10],[2.0,.94],[3.25,.72],[4.42,.51],[5.08,.27],[5.33,.13]]
 const n=12,pts:number[]=[],idx:number[]=[]
 for(const [y,r] of sections)for(let i=0;i<n;i++){
  const a=2*Math.PI*i/n;pts.push(r!*Math.cos(a),y!,r!*Math.sin(a))
 }
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b0=j*n+(i+1)%n,c=b0+n,d=a+n;idx.push(a,d,b0,b0,d,c)
 }
 const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals()
 g.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0x86b9bf})))
 for(let i=0;i<n;i++){
  const a=2*Math.PI*i/n
  for(let j=0;j<sections.length-1;j++){
   const [y0,r0]=sections[j]!,[y1,r1]=sections[j+1]!
   beam(g,cream,[r0!*Math.cos(a),y0!,r0!*Math.sin(a)],[r1!*Math.cos(a),y1!,r1!*Math.sin(a)],.035)
  }
 }
 for(let y=.99;y<5.08;y+=.27){
  let j=sections.findIndex(v=>v[0]!>=y);if(j<1)j=1
  const [y0,r0]=sections[j-1]!,[y1,r1]=sections[j]!,r=r0!+(r1!-r0!)*(y-y0!)/(y1!-y0!)
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,k=(i+1)*2*Math.PI/n
   beam(g,0xafd1ce,[r*Math.cos(a),y,r*Math.sin(a)],[r*Math.cos(k),y,r*Math.sin(k)],.025)
  }
 }
 cyl(g,cream,0,4.32,0,.60,.16);cyl(g,blue,0,4.43,0,.57,.08)
 cyl(g,cream,0,5.35,0,.14,.12);beam(g,cream,[0,5.40,0],[0,5.66,0],.05)
 b(g,blue,0,1.11,1.05,.48,.62,.16);b(g,cream,0,.83,1.13,.56,.06,.14)
 for(const x of [-1.72,1.72]){bench(g,x,1.50,.64,wood);lamp(g,x,2.25)}
}
const corner=(x:number,z:number,r:number,y:number):Point=>[x*r,y,z*r]
/** Four-legged original lattice silhouette with observation decks and supported braces. */
export function latticeTower(g:T.Group,_roof:T.Group,kind:'paris'|'tokyo'){
 ground(g,kind==='paris'?0xb5c49c:0xa6c19a);deck(g,0,0,4.85,4.7,.39)
 const colors=kind==='paris'?[0x8b725c,0x9f856a]:[0xc66e55,cream]
 const layers=kind==='paris'?[[.49,1.7],[1.45,1.18],[2.37,.75],[3.36,.43],[4.58,.24],[5.23,.16]]:[[.49,1.6],[1.55,1.08],[2.52,.73],[3.37,.50],[4.35,.28],[5.21,.13]]
 const s=[[-1,-1],[-1,1],[1,1],[1,-1]]
 for(const [x,z] of s)b(g,stone,x!*1.65,.57,z!*1.65,.46,.27,.46)
 for(let j=0;j<layers.length-1;j++){
  const [y,r]=layers[j]!,[next,rr]=layers[j+1]!,col=colors[kind==='tokyo'?j%2:0]!
  for(let i=0;i<4;i++){
   const [x,z]=s[i]!,[u,v]=s[(i+1)%4]!,a=corner(x!,z!,r!,y!),a1=corner(x!,z!,rr!,next!),b0=corner(u!,v!,r!,y!),b1=corner(u!,v!,rr!,next!)
   beam(g,col,a,a1,j===0?.16:.11)
   // First level is an accessible arcade; all later levels cross-braced.
   if(j>0){beam(g,col,a,b1,.065);beam(g,col,b0,a1,.065)}
   beam(g,col,a1,b1,.085)
  }
 }
 if(kind==='paris'){
  for(let i=0;i<4;i++){
   const [x,z]=s[i]!,[u,v]=s[(i+1)%4]!
   let prev:Point=corner(x!,z!,1.62,.67)
   for(let k=1;k<=8;k++){
    const t=k/8,p:Point=[(x!*(1-t)+u!*t)*1.62,.67+.78*Math.sin(t*Math.PI),(z!*(1-t)+v!*t)*1.62]
    beam(g,colors[0]!,prev,p,.09);prev=p
   }
  }
 }
 for(const [y,r] of [[2.41,kind==='paris'?.84:1.02],[3.41,.57]]){
  b(g,colors[0]!,0,y!,0,r!*2.04,.18,r!*2.04)
  if(kind==='tokyo'){b(g,blue,0,y!+.16,0,r!*1.92,.21,r!*1.92);b(g,cream,0,y!+.31,0,r!*2.08,.09,r!*2.08)}
  else for(const z of [-r!,r!])beam(g,dark,[-r!,y!+.19,z],[r!,y!+.19,z],.06)
 }
 b(g,colors[1]!,0,5.25,0,.39,.25,.39)
 beam(g,colors[0]!,[0,5.30,0],[0,5.75,0],.065)
 cyl(g,gold,0,5.58,0,.08,.08)
 for(const x of [-2.06,2.06]){planter(g,x,2.30);lamp(g,x,-2.24)}
}