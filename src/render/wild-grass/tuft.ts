// One folded tuft of grass.
import * as T from 'three'

export type Habit='sedge'|'plantain'|'foxtail'|'runner'|'plume'
// All dimensions here are in player units. Fold each blade along a lighter
// midrib, then curve its outer half away from the crown.
export function tuft(habit:Habit){
 const positions:number[]=[],colors:number[]=[],weights:number[]=[],indices:number[]=[]
 const runner=habit==='runner',plume=habit==='plume'
 const low=new T.Color(runner?0x287452:0x54883e),high=new T.Color(runner?0x78ceb2:habit==='plantain'?0xa7d95e:0xe2ee83)
 const straw=new T.Color(plume?0xffedbf:0xffdc87),tint=new T.Color()
 function vertex(x:number,y:number,z:number,light:number,fold:number,seed=false){
  positions.push(x,y,z)
  weights.push(Math.max(0,y)**1.8*(plume?.71:1))
  tint.copy(low).lerp(seed?straw:high,light).multiplyScalar(fold)
  colors.push(tint.r,tint.g,tint.b)
 }
 const broad=habit==='plantain'
 const profile=runner?[[0,.009],[.54,.014],[.68,.08],[.88,.093]] as const:
  broad?[[0,.022],[.42,.112],[.78,.107]] as const:[[0,.046],[.57,.054]] as const
 for(let i=0;i<(runner?5:broad?7:6);i++){
  const angle=i*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
  const reach=(broad?.42:.39)*(1-.091*i)
  const size=(runner?.135:plume?.82:broad?.36:.57)*(.76+.25*Math.cos(i*4.6)+.045*i)
  for(const [t,w] of profile){
   const k=weights.length,r=.02+reach*t*t,y=size*t+.29*reach*Math.sin(Math.PI*t)
   for(const edge of [-1,0,1]){
    vertex(dx*r-dz*w*edge,y+(edge?0:w*.41*t),dz*r+dx*w*edge,
     t*(.87-.22*(i%3)),edge===0?1.12:edge<0?.8:.98)
   }
   if(t)for(const j of [k,k+1])indices.push(j-3,j-2,j,j,j-2,j+1)
  }
  const k=weights.length
  vertex(dx*(reach+.02),size,dz*(reach+.02),.8-.11*(i%3),1)
  indices.push(k-3,k-2,k,k-2,k-1,k)
 }
 if(plume){
  // The two arched culms carry alternating spikelets rather than solid cones.
  for(const side of [-1,1]){
   const h=side<0?1.02:1.24
   for(const t of [0,.42,.7,.85,1]){
    const x=side*.205*t*t,z=side*.09*t,k=weights.length
    for(const edge of [-1,1])vertex(x+.014*edge,t*h,z,t,1,t>.7)
    if(t)indices.push(k-2,k-1,k,k,k-1,k+1)
   }
   for(let j=0;j<11;j++){
    const t=.68+j*.028,x=side*.205*t*t,z=side*.09*t,y=h*t,k=weights.length
    const a=j*2.4,dx=Math.cos(a)*(.107-j*.006),dz=Math.sin(a)*(.107-j*.006)
    vertex(x,y,z,.73,.93,true)
    vertex(x+dx*.6-dz*.32,y+.056,z+dz*.6+dx*.32,.91,1.08,true)
    vertex(x+dx,y+.14,z+dz,1,1,true)
    vertex(x+dx*.6+dz*.32,y+.056,z+dz*.6-dx*.32,.78,.95,true)
    indices.push(k,k+1,k+2,k,k+2,k+3)
   }
  }
 }
 if(habit==='foxtail'){
  // Three leaning stems, each with a short spindle of ripe seed.
  for(const side of [-1,0,1]){
   const h=.89-Math.abs(side)*.14+.064*side
   for(const [t,r] of [[0,.013],[.7,.014],[.83,.051],[.94,.037],[1,.004]] as const){
    const k=weights.length
    for(let j=0;j<4;j++){
     const a=Math.PI*j/2
     vertex(side*.24*t*t+r*Math.cos(a),h*t,t*side*.09+r*Math.sin(a),t,.94+.13*Math.cos(a),t>.7)
     if(t){
      const p=k+j,q=k+(j+1)%4
      indices.push(p-4,p,q,q,q-4,p-4)
     }
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('flex',new T.Float32BufferAttribute(weights,1))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}
