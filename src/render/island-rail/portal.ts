import * as T from 'three'
import {portalRocks} from './portal-rocks.ts'
import {brass,cut,iron,panes,railJoiner} from './parts.ts'

const rock=[0xb0a698,0xa0978b,0xbdb3a3,0x8b837a],mossy=[0x7fa653,0x6b9548,0x94b863]
const wide=3.3,high=4.15
// The mouth of the cliff tunnel. The line runs along z and comes out toward +z;
// the arch stones bed into boulders, so it can be pushed into any slope.
export function tunnelMouth(seed=5){
 const root=new T.Group(),k=railJoiner(seed),glow=panes();root.name='tunnel-mouth'
 const face=new T.Shape();face.moveTo(-2.5,-.3);face.lineTo(-2.5,3.3)
 face.bezierCurveTo(-2.4,4.4,-1.2,5.05,0,5.1);face.bezierCurveTo(1.2,5.05,2.4,4.4,2.5,3.3);face.lineTo(2.5,-.3)
 const half=wide/2;face.lineTo(half,-.3);face.lineTo(half,high-half);face.absarc(0,high-half,half,0,Math.PI,false);face.lineTo(-half,-.3);face.closePath();cut(k,rock[1]!,face,-1.1,.88,.02)
 // A short recessed, front-facing arch shadow stays INSIDE the original
 // one-metre stone portal. The old 4m dark cylinder and box walls could
 // protrude through the sloped cliff, making a tall black slab from the side.
 // Passengers still see the separate full tunnelTube; this named mouth shadow
 // is hidden by railway.tick when they are aboard inside.
 const gloom=new T.Shape();gloom.moveTo(-half,-.3);gloom.lineTo(half,-.3);gloom.lineTo(half,high-half);gloom.absarc(0,high-half,half,0,Math.PI,false);gloom.closePath()
 const shade=new T.ShapeGeometry(gloom,24)
 // A softly darker crown gives depth behind the real dressed arch, not a
 // pitch-black solid outside the opening. A one-sided surface has no back
 // or side walls to bleed through the terrain.
 const points=shade.getAttribute('position'),colors=new Float32Array(points.count*3),darkest=new T.Color(0x141218),warm=new T.Color(0x343036),c=new T.Color()
 for(let i=0;i<points.count;i++)c.copy(darkest).lerp(warm,.55*(1-Math.min(1,Math.max(0,points.getY(i)/high)))).toArray(colors,i*3)
 shade.setAttribute('color',new T.BufferAttribute(colors,3))
 const dark=new T.Mesh(shade,new T.MeshBasicMaterial({vertexColors:true,side:T.FrontSide}))
 dark.position.z=-.74;dark.name='tunnel-dark'
 // Dressed arch stones round the opening, and boulders climb outward from them.
 const r=wide/2,spring=high-r,n=13
 for(const s of [-1,1])for(let j=0;j<5;j++)k.box(rock[(j+s+4)%3]!,s*(r+.24+(j%2)*.05),spring*(j+.5)/5,.02,.5+(j%2)*.12,spring/5-.03,.5,undefined,.07)
 for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI,key=i===6;k.box(key?0xe5d9bf:rock[i%3]!,Math.cos(a)*(r+(key?.32:.25)),spring+Math.sin(a)*(r+(key?.32:.25)),key?.08:.02,key?.72:.54,Math.PI*(r+.25)/n-.02,key?.62:.5,{rz:a},.07)}
 portalRocks(k)
 // Ivy hangs over the arch, each leaf on a stem that starts in the moss.
 for(const [x,l] of [[-1.35,1.1],[-.95,.62],[.75,.55],[1.2,.95],[1.62,1.5]] as const){
  const y=spring+Math.sqrt(Math.max(0,(r+.6)**2-x*x)),z=.34
  k.tube(0x5d8442,.018,[[x,y+.1,.05],[x+.03,y-.1,z],[x-.03,y-l*.6,z],[x+.02,y-l,z-.04]],4)
  for(let j=0;j<l*8;j++){const h=y-.05-j*.12;k.ball(mossy[j%3]!,x+(j%2?.08:-.08),h,z+.02,.085,.06,.025,{rz:j%2?.6:-.6})}
 }
 for(const s of [-1,1]){
  // A lantern on an iron bracket, either side of the mouth.
  k.box(iron,s*2.02,2.75,.26,.07,.4,.12);k.tube(iron,.022,[[s*2.02,2.9,.3],[s*2.02,3.02,.5],[s*2.02,2.92,.66]],5)
  k.cone(iron,s*2.02,2.86,.66,.17,.14);k.box(iron,s*2.02,2.44,.66,.22,.04,.22);k.pole(brass,s*2.02,2.95,.66,.03,.06);glow.box(s*2.02,2.62,.66,.17,.3,.17)
 }
 root.add(k.bake('tunnel-stone'),dark);glow.light(root)
 return root
}
