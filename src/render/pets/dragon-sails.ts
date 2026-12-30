import * as T from 'three'
const mint=0x66daac,teal=0x1698a5,ivory=0xfff4a1,brass=0xffbb3e
const saddleBrown=0x673533,leather=0xa64832,red=0xd53c43
const {sin,PI}=Math
const sides=[-1,1] as const
const seat=2.1
const pulse=(x:number)=>Math.max(0,1-x*x)**2
const tube=(points:T.Vector3[],radius:number)=>new T.TubeGeometry(new T.CatmullRomCurve3(points),20,radius,7)

// The membrane hangs between five fingers. Sample the same radii for the
// ribs and the fabric, with extra sag between fingers and a scalloped edge.
function sails(){
 const wrist=new T.Vector3(.81,.13,.57)
 const tips=[
  [2.68,.024,-.78],[2.15,-.089,-1.14],[1.48,-.18,-1.54],
  [.71,-.137,-1.37],[-.05,-.11,-.98],[-.18,-.084,.26]
 ].map(([x,y,z])=>new T.Vector3(x,y,z))
 const bend=(v:T.Vector3,u:number)=>{
  const f=wrist.clone().lerp(v,u)
  f.y+=.105*sin(PI*u)
  f.z+=.084*sin(PI*u)
  return f
 }
 const positions:number[]=[],colors:number[]=[],indices:number[]=[]
 const gold=new T.Color(0xc6f7ae),turquoise=new T.Color(0x259eab)
 const n=10
 for(let i=0;i<=n*(tips.length-1);i++){
  const j=Math.min(Math.floor(i/n),tips.length-2),v=i/n-j
  const end=tips[j]!.clone().lerp(tips[j+1]!,v),fold=sin(PI*v)
  for(let k=0;k<=n;k++){
   const u=k/n
   const p=bend(end,u*(1-.087*fold*u))
   p.y-=.1*fold*sin(PI*u)
   positions.push(...p.toArray())
   colors.push(...turquoise.clone().lerp(gold,.09+.72*fold*u).toArray())
   const b=i*(n+1)+k
   if(i&&k)indices.push(b-1,b-n-2,b,b,b-n-2,b-n-1)
  }
 }
 const cloth=new T.BufferGeometry()
 cloth.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 cloth.setIndex(indices)
 cloth.computeVertexNormals()
 const fabric=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68})
 const fingers=tips.map((tip,i)=>tube([0,.27,.55,.8,1].map(u=>bend(tip,u)),i===0?.071:.032))
 const arm=tube([new T.Vector3(-.18,-.02,.06),new T.Vector3(.21,.061,.326),wrist],.111)
 return {cloth,fabric,fingers,arm,wrist}
}
export {mint,teal,ivory,brass,saddleBrown,leather,red,sides,seat,pulse,sails}
