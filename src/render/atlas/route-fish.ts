import * as T from 'three'

type Point=[number,number,number]
type Ring=[number,number,number]
// Original longitudinal mesh: pointed snout, broad shoulders, narrow tail
// peduncle, forked caudal fin plus sharp dorsal/pectoral/ventral silhouettes.
export function routeFish(deep:boolean){
 const xyz:number[]=[],rgb:number[]=[]
 const upper=new T.Color(deep?0x197ca5:0x477e73),belly=new T.Color(deep?0xdbf7ef:0xe6e8b0)
 const fin=new T.Color(deep?0x50b7c4:0x8cba78),eye=new T.Color(0x132c34)
 const tri=(a:Point,b:Point,c:Point,ca:T.Color,cb=ca,cc=ca)=>{
  xyz.push(...a,...b,...c);rgb.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b)
 }
 const rings:Ring[]=[[-.65,.048,.035],[-.48,.12,.1],[-.24,.245,.16],[.12,.31,.185],[.48,.23,.145],[.7,.095,.07],[.72,.025,.03]]
 const point=(r:Ring,j:number):Point=>{
  const a=j/12*Math.PI*2
  return [r[0],Math.sin(a)*r[1]*(deep?1.16:1),Math.cos(a)*r[2]]
 }
 const color=(j:number)=>belly.clone().lerp(upper,.5+.5*Math.sin(j/12*Math.PI*2))
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<12;j++){
  const a=point(rings[i]!,j),b=point(rings[i+1]!,j),c=point(rings[i+1]!,j+1),d=point(rings[i]!,j+1)
  tri(a,b,c,color(j),color(j),color(j+1));tri(a,c,d,color(j),color(j+1),color(j+1))
 }
 // Tail fork, dorsal fin, two pectorals and an anal fin.
 tri([-.6,0,0],[-1.01,.4,0],[-.92,0,0],fin)
 tri([-.6,0,0],[-.92,0,0],[-1.01,-.4,0],fin)
 tri([.28,.19,0],[-.12,deep?.63:.47,0],[-.41,.13,0],fin)
 tri([.17,-.22,0],[-.22,-.39,0],[-.42,-.12,0],fin)
 for(const side of [-1,1]){
  const z=side*.15
  tri([.29,-.06,z],[-.18,-.27,side*.44],[-.23,.03,z],fin)
  // Bright iris and dark pupil are actual low-poly facial geometry.
  const e:[number,number,number]=[.49,.095,side*.139]
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=(j+1)*Math.PI/4
   tri([e[0],e[1],e[2]+side*.015],[e[0]+.043*Math.cos(a),e[1]+.043*Math.sin(a),e[2]],[e[0]+.043*Math.cos(b),e[1]+.043*Math.sin(b),e[2]],eye)
  }
  tri([.50,.107,e[2]+side*.017],[.515,.107,e[2]+side*.017],[.507,.123,e[2]+side*.017],new T.Color(0xffffff))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 return g
}

// A leap rises from below the wave crest, peaks along its arc and dives back
// beneath it. The fish points along the velocity, rather than spinning.
export function routeFishPose(seconds:number,phase:number,deep:boolean,reversed:boolean,scale:number){
 const period=deep?5.8:4.8, a=seconds*2*Math.PI/period+phase
 const speed=deep?1.95:.8
 const crest=Math.max(0,Math.sin(a))
 const y=deep?-.35+Math.sin(a)*.42:-.35+crest*crest*(.8+scale*1.6)
 const dy=deep?.42*Math.cos(a)*2*Math.PI/period:Math.sin(a)>0?2*(.8+scale*1.6)*Math.sin(a)*Math.cos(a)*2*Math.PI/period:0
 const heading=reversed?Math.PI:0
 return {y,dx:(reversed?-1:1)*speed*seconds, yaw:heading+Math.sin(a*2)*.14,pitch:Math.atan2(dy,speed)*(reversed?-1:1),z:Math.sin(a)*.27}
}