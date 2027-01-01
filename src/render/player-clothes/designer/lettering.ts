import * as T from 'three'

// "꾸익온천" in the hand of the drawing it came from: pen strokes traced in
// picture points, x to the right and y down.
type Stroke=readonly number[]
const pen=26,left=85,right=1240,middle=345
const strokes:readonly Stroke[]=[
 [108,218,200,212,240,240,236,290,225,330],[290,190,340,195,375,240,370,290,355,312],
 [135,462,260,425,385,392],[308,425,318,510,333,585],
 [440,250,490,270,500,320,470,365,430,365,428,310,440,250],[583,165,580,260,602,360],[450,475,520,470,590,445,625,455,628,520,624,575],
 [775,137,722,160,722,196,775,213,828,190,826,154,775,137],[798,255,775,380,768,480,785,545,830,558,900,535,955,505],[695,405,800,400,870,385,905,365],
 [997,112,1018,165],[945,220,1060,212],[1060,212,1020,300,955,388],[1020,300,1050,400],[1045,335,1100,330,1150,260],[1152,255,1160,420],
 [1050,475,1075,530,1120,540,1170,520,1220,495]
]
/** Flat triangles one unit wide, ready for `print`. */
export function bathLettering(){
 const faces:number[][]=[],unit=right-left
 const face=(...points:T.Vector2[])=>{
  const [a,b,c]=points as [T.Vector2,T.Vector2,T.Vector2],turn=b.clone().sub(a).cross(c.clone().sub(a))
  faces.push((turn>0?[a,b,c]:[a,c,b]).flatMap(q=>[q.x,q.y]))
 }
 for(const flat of strokes){
  const points=Array.from({length:flat.length/2},(_,i)=>new T.Vector2((flat[2*i]!-left)/unit-.5,(middle-flat[2*i+1]!)/unit))
  const line=new T.SplineCurve(points).getPoints((points.length-1)*3),r=pen/unit
  // Each joint is a round nib, so bends and ends come out soft.
  line.forEach((at,i)=>{
   const nib=Array.from({length:8},(_,j)=>new T.Vector2(Math.cos(j*Math.PI/4),Math.sin(j*Math.PI/4)).multiplyScalar(r).add(at))
   if(!i||i===line.length-1||i%3===0)for(let j=1;j<7;j++)face(nib[0]!,nib[j]!,nib[j+1]!)
   const next=line[i+1];if(!next)return
   const side=next.clone().sub(at).normalize().multiplyScalar(r),n=new T.Vector2(-side.y,side.x)
   const a=at.clone().add(n),b=at.clone().sub(n),c=next.clone().sub(n),d=next.clone().add(n)
   face(a,b,c);face(a,c,d)
  })
 }
 return faces
}
