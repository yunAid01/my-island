import * as T from 'three'

export type Pt=[number,number,number]
export type XY=[number,number]
export type Tones=[number,number,number,number]
export const oak=0x955033,honey=0xcc7740,espresso=0x533337,brass=0xffb545,ivory=0xffefbe
export const coal=0x302638,iron=0x514758,tin=0x8c95ac
export const sides=[-1,1],{sin,cos,PI}=Math
// Bake the static joinery, roof tiles and sign into a single vertex-painted
// mesh. Moving parts use the same tools in their own pivot coordinates.
export function mould(){
 const xyz:number[]=[],rgb:number[]=[],dye=new T.Color()
 function tri(c:number,a:Pt,b:Pt,d:Pt,light=1){
  xyz.push(...a,...b,...d)
  dye.setHex(c).multiplyScalar(light)
  for(let i=0;i<3;i++)rgb.push(dye.r,dye.g,dye.b)
 }
 function quad(c:number,a:Pt,b:Pt,d:Pt,e:Pt,gain=1){
  tri(c,a,b,d,gain);tri(c,a,d,e,gain)
 }
 function cut(c:number,z:number,d:number,path:XY[]){
  const cap=T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[])
  const face=(i:number,k:number):Pt=>[...path[i%path.length]!,z+k*d/2]
  for(const [a,b,f] of cap)for(const s of sides)tri(c,face(a!,s),face(b!,s),face(f!,s),s>0?1:.74)
  for(let i=0;i<path.length;i++)quad(c,face(i,1),face(i+1,1),face(i+1,-1),face(i,-1),.78)
 }
 function bar(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0,b=0){
  const corner=(i:number,j:number,k:number):Pt=>{
   const u=i*w/2,v=j*h/2,f=k*d/2
   const t=v*cos(a)+u*sin(a)
   return [x+u*cos(a)-v*sin(a),y+t*cos(b)-f*sin(b),z+t*sin(b)+f*cos(b)]
  }
  for(const s of sides){
   quad(c,corner(s,1,-1),corner(s,1,1),corner(s,-1,1),corner(s,-1,-1),.84)
   quad(c,corner(-1,s,1),corner(1,s,1),corner(1,s,-1),corner(-1,s,-1),s>0?1.14:.56)
   quad(c,corner(-1,1,s),corner(1,1,s),corner(1,-1,s),corner(-1,-1,s))
  }
 }
 function beam(c:number,x:number,y:number,u:number,v:number,z:number,w:number,d=w){
  bar(c,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),w,d,Math.atan2(v-y,u-x))
 }
 function turn(c:number,x:number,y:number,z:number,r:number,h:number,top:number,n=8,tilt=0){
  const p=(i:number,k:number):Pt=>{
   const angle=(i+.5)*2*PI/n,f=k?top:r
   return [x+f*cos(angle)+k*tilt,y+k*h,z+f*sin(angle)]
  }
  for(let i=0;i<n;i++){
   const a=p(i,0),b=p(i+1,0),l=p(i,1),m=p(i+1,1)
   tri(c,a,b,l,.86+.12*(i%2))
   if(top){
    tri(c,b,l,m,.86+.12*(i%2))
    tri(c,l,m,[x+tilt,y+h,z],1.07)
   }
  }
 }
 function gem(c:number,x:number,y:number,z:number,w:number,h:number,d:number){
  const a:Pt=[x,y,z+d],b:Pt=[x,y,z-d]
  for(const s of sides)for(const j of sides){
   tri(c,a,[x+s*w,y,z],[x,y+j*h,z],1+.17*j-.12*s)
   tri(c,b,[x+s*w,y,z],[x,y+j*h,z],.76)
  }
 }
 function star(c:number,x:number,y:number,z:number,r:number,n=4){
  const p=(i:number):Pt=>{
   const q=i%2?.42*r:r
   return [x+q*sin(i*PI/n),y+q*cos(i*PI/n),z]
  }
  for(let i=0;i<2*n;i++)tri(c,p(i),p(i+1),[x,y,z+.34*r],i%2?.71:1.25)
 }
 function cast(mat:T.Material,name:string){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  const piece=new T.Mesh(g,mat)
  piece.name=name
  piece.castShadow=true;piece.receiveShadow=true
  return piece
 }
 return {bar,cut,quad,tri,gem,turn,beam,star,cast}
}
export type Tooling=ReturnType<typeof mould>
