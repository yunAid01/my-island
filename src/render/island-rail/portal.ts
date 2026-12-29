import * as T from 'three'
import {brass,cut,darkOak,iron,panes,railJoiner} from './parts.ts'

const rock=[0x9d95a0,0x8a8492,0xb1a8ad,0x7b7684],mossy=[0x7fa653,0x6b9548,0x94b863]
const wide=3.3,high=4.15
// The mouth of the cliff tunnel. The line runs along z and comes out toward +z;
// the arch stones bed into boulders, so it can be pushed into any slope.
export function tunnelMouth(seed=5){
 const root=new T.Group(),k=railJoiner(seed),glow=panes();root.name='tunnel-mouth'
 const face=new T.Shape();face.moveTo(-3.5,-.3);face.lineTo(-3.3,3.5)
 face.bezierCurveTo(-2.9,4.9,-1.4,5.55,0,5.6);face.bezierCurveTo(1.5,5.5,2.95,4.8,3.35,3.4);face.lineTo(3.5,-.3)
 const half=wide/2;face.lineTo(half,-.3);face.lineTo(half,high-half);face.absarc(0,high-half,half,0,Math.PI,false);face.lineTo(-half,-.3);face.closePath();cut(k,rock[1]!,face,-1.1,1,.02)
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
 // Dressed arch stones round the opening, then rough rubble climbing outward.
 const r=wide/2,spring=high-r,n=13
 for(const s of [-1,1])for(let j=0;j<5;j++)k.box(rock[(j+s+4)%3]!,s*(r+.24+(j%2)*.05),spring*(j+.5)/5,.02,.5+(j%2)*.12,spring/5-.03,.5,undefined,.07)
 for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI,key=i===6;k.box(key?0xe5d9bf:rock[i%3]!,Math.cos(a)*(r+(key?.32:.25)),spring+Math.sin(a)*(r+(key?.32:.25)),key?.08:.02,key?.72:.54,Math.PI*(r+.25)/n-.02,key?.62:.5,{rz:a},.07)}
 // The second row lies behind the first, over the crown of the brick barrel.
 for(let i=0;i<74;i++){
  const back=i>45,t=back?(i-46)/27:i/45,a=Math.PI*(1.08-1.16*t),out=back?2.35+.3*k.roll():2.55+.85*k.roll(),x=Math.cos(a)*out*1.12,y=Math.max(.1,spring*.72+Math.sin(a)*out*1.16),s=(back?.7:.42)+.42*k.roll()
  const g=new T.IcosahedronGeometry(1,1),p=g.getAttribute('position')
  for(let j=0;j<p.count;j++){const f=.86+.2*Math.sin(p.getX(j)*4+i)*Math.cos(p.getY(j)*3-i);p.setXYZ(j,p.getX(j)*f,p.getY(j)*f,p.getZ(j)*f)}
  g.computeVertexNormals();g.scale(s*1.15,s*.85,s);k.put(g,rock[i%4]!,x,y,back?-1.5-1.5*k.roll():-.35-.35*k.roll(),{ry:k.roll()*6,rz:k.roll()},.06,(_,m)=>m.y>.55?1.12:1);g.dispose()
  if(!back&&i%3===0)for(let j=0;j<3;j++)k.ball(mossy[(i+j)%3]!,x+(j-1)*s*.42,y+s*(.55-.16*Math.abs(j-1)),-.25+.12*j,s*.5,s*.34,s*.48,{rz:(1-j)*.5})
 }
 // Ivy hangs over the arch, each leaf on a stem that starts in the moss.
 for(const [x,l] of [[-1.35,1.1],[-.95,.62],[.75,.55],[1.2,.95],[1.62,1.5]] as const){
  const y=spring+Math.sqrt(Math.max(0,(r+.6)**2-x*x)),z=.34
  k.tube(0x5d8442,.018,[[x,y+.1,.05],[x+.03,y-.1,z],[x-.03,y-l*.6,z],[x+.02,y-l,z-.04]],4)
  for(let j=0;j<l*8;j++){const h=y-.05-j*.12;k.ball(mossy[j%3]!,x+(j%2?.08:-.08),h,z+.02,.085,.06,.025,{rz:j%2?.6:-.6})}
 }
 for(const s of [-1,1]){
  // A lantern on an iron bracket, either side of the mouth.
  k.box(iron,s*2.32,2.75,.3,.07,.4,.05);k.tube(iron,.022,[[s*2.32,2.9,.3],[s*2.32,3.02,.5],[s*2.32,2.92,.66]],5)
  k.cone(iron,s*2.32,2.86,.66,.17,.14);k.box(iron,s*2.32,2.44,.66,.22,.04,.22);k.pole(brass,s*2.32,2.95,.66,.03,.06);glow.box(s*2.32,2.62,.66,.17,.3,.17)
  k.box(darkOak,s*1.95,.16,.55,.5,.3,.5)
 }
 root.add(k.bake('tunnel-stone'),dark);glow.light(root)
 return root
}
