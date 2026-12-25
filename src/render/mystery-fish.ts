import * as T from 'three'

// Every hooked fish looks the same until it is landed: one pale, see-through
// shape of one size, so neither outline, colour nor scale gives the catch away.
const flat=(points:readonly (readonly [number,number])[],thick:number)=>{
 const s=new T.Shape()
 points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y))
 const g=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,curveSegments:1})
 g.translate(0,0,-thick/2)
 return g
}
function body(){
 // A plump teardrop: round brow at +x, narrowing smoothly into the tail stem.
 const g=new T.SphereGeometry(1,28,18),p=g.attributes.position!
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),taper=x<0?1-.8*Math.pow(-x,1.35):1
  p.setXYZ(i,x*.58,(p.getY(i)*.33*taper)+.03*(1-x*x),p.getZ(i)*.2*taper)
 }
 g.computeVertexNormals()
 return g
}
const tail=[[-.5,.03],[-.66,.13],[-.9,.27],[-.83,.09],[-.8,0],[-.83,-.09],[-.9,-.25],[-.66,-.11],[-.5,-.03]] as const
const back=[[.2,.3],[.02,.47],[-.2,.44],[-.33,.22]] as const
const belly=[[.02,-.27],[-.12,-.43],[-.27,-.36],[-.24,-.2]] as const
function solid(parts:T.BufferGeometry[]){
 const position:number[]=[],normal:number[]=[]
 for(const part of parts){
  const g=part.index?part.toNonIndexed():part
  position.push(...g.attributes.position!.array);normal.push(...g.attributes.normal!.array)
  if(g!==part)g.dispose()
  part.dispose()
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.Float32BufferAttribute(position,3))
 out.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 return out
}
export function mysteryFish(){
 const shape=solid([body(),flat(tail,.05),flat(back,.05),flat(belly,.05)])
 const fish=new T.Group()
 fish.name='mystery-fish'
 // Fill the depth first, so overlapping fins do not show through as seams.
 const mask=new T.Mesh(shape,new T.MeshBasicMaterial({colorWrite:false}))
 mask.renderOrder=3
 const glow=new T.Mesh(shape,new T.MeshStandardMaterial({color:0xffffff,emissive:0xbfeef0,emissiveIntensity:.42,roughness:.5,transparent:true,opacity:.66,depthWrite:false,depthFunc:T.LessEqualDepth}))
 glow.renderOrder=4
 mask.castShadow=glow.castShadow=false
 fish.add(mask,glow)
 return fish
}
