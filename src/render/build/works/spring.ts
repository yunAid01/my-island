import * as T from 'three'
import {railJoiner,hoop,turned} from '../../island-rail/parts.ts'
import {springShape} from '../../../world/build/works.ts'

const rocks=[0xb8b2a6,0xa7a196,0xc7c1b2,0x9d998f]
const {r,water}=springShape
let surface:T.MeshStandardMaterial|undefined
export const warm=()=>surface??=new T.MeshStandardMaterial({name:'spring-water',color:0x8fd8cf,roughness:.5,transparent:true,opacity:.78,depthWrite:false})
export function springModel(){
 const k=railJoiner(941),root=new T.Group()
 // Earth and stone under the rim, so nothing shows a gap on a gentle slope.
 turned(k,0x9d998f,0,0,0,[[r-.05,-.5],[r-.02,.12],[r-.3,.3],[r-.5,.3],[r-.55,.02],[0,.02]],24)
 for(let j=0;j<2;j++)for(let i=0;i<15;i++){
  const a=(i+j*.5)/15*Math.PI*2+.06*(k.roll()-.5),s=(j?.3:.42)*(.88+.3*k.roll()),d=r-.3-(j?.05:0)
  const g=new T.IcosahedronGeometry(1,1);g.scale(s*1.12,s*(j?.62:.8),s*.86)
  k.put(g,rocks[Math.floor(k.roll()*4)]!,d*Math.sin(a),j?.36:.08,d*Math.cos(a),{ry:a+(k.roll()-.5)*.7,rz:(k.roll()-.5)*.24},.05,(p,n)=>.86+.2*Math.max(0,n.y)+.05*Math.sin(p.x*9+p.z*7));g.dispose()
 }
 // Bamboo spout at the back, on its own stake beside a mossy boulder.
 const g=new T.IcosahedronGeometry(1,1);g.scale(.62,.72,.46);k.put(g,0xa7a196,0,.42,-(r-.22),undefined,.03,(_,n)=>n.y>.5?.95:1);g.dispose()
 for(const [x,y,z] of [[-.2,1.06,-2.08],[.16,1.1,-2.12],[.02,1.08,-1.96]] as const)k.ball(0x86ad5c,x,y,z,.2,.07,.17)
 k.pole(0xb9c06a,.02,1.24,-1.86,.06,.9,{rx:Math.PI/2+.22});k.pole(0x9fa856,.02,1.29,-2.05,.068,.05,{rx:Math.PI/2+.22})
 k.pole(0xc6cb78,.02,.75,-2.24,.055,1.3)
 k.tube(0xd8f3f0,.035,[[.02,1.15,-1.44],[.02,1,-1.32],[.02,.7,-1.27],[.02,water,-1.26]],6)
 // Wash bucket with a ladle and a folded towel on the flat stone in front.
 turned(k,0xdcae72,1.02,.52,r-.72,[[0,0],[.15,0],[.17,.2],[.14,.2],[.13,.05],[0,.05]],12);hoop(k,0x9a6640,1.02,.6,r-.72,.163,.014,{rx:Math.PI/2})
 k.box(0xc7c1b2,1.02,.45,r-.7,.62,.16,.5,undefined,.02)
 for(let i=0;i<3;i++)k.box([0xfff6e4,0xf3b7a8,0xfff6e4][i]!,-1.05,.55+i*.065,r-.72,.4-.02*i,.06,.27,{ry:.2},.02)
 k.box(0xc7c1b2,-1.05,.45,r-.7,.62,.16,.5,undefined,.02)
 root.add(k.bake('isle-work-spring'))
 const pool=new T.Mesh(new T.CircleGeometry(r-.42,28).rotateX(-Math.PI/2),warm());pool.position.y=water;pool.name='spring-pool';pool.renderOrder=2;root.add(pool)
 return root
}
