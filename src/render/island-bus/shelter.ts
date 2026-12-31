import * as T from 'three'
import {lines} from '../../world/island-bus/lines/plan.ts'
import {shelterSize} from '../../world/island-bus/lines/shelters.ts'
import {panes,railJoiner} from '../island-rail/parts.ts'
import {signFace} from './sign.ts'

const cream=0xfff6e0,frame=0x3a82ba,wood=0xb8794a,cocoa=0x5b4033,glass=0xe4f4f3
const {half,back,front,bench}=shelterSize
/** The roof of a shelter: a soft arch striped in the colours of the lines that stop. */
function roof(k:ReturnType<typeof railJoiner>,colours:readonly number[]){
 const strips=10,wide=(half*2+.5)/strips,from=back-.16,to=front+.24,long=to-from
 for(let i=0;i<strips;i++){
  const c=i%2?cream:colours[(i>>1)%colours.length]!,x=-half-.25+(i+.5)*wide
  for(let j=0;j<4;j++){const z=from+(j+.5)*long/4,u=(j+.5)/2-1,y=2.4+.2*(1-u*u);k.box(c,x,y,z,wide,.07,long/4+.05,{rx:u*.42},0)}
  k.box(c,x,2.34,to+.0,wide,.16,.05,undefined,0)
 }
}
export function busShelter(seed:number,numbers:readonly number[]){
 const root=new T.Group(),k=railJoiner(960+seed),lamp=panes(),colours=numbers.map(i=>lines[i]!.body);root.name='bus-shelter'
 k.box(0xd8cbb2,0,0,-.02,half*2+.3,.09,1.24,undefined,.01)
 for(const s of [-1,1]){
  for(const z of [back,front])k.pole(frame,s*half,1.18,z,.045,2.32)
  k.box(frame,s*half,2.3,(back+front)/2,.07,.08,front-back,undefined,0)
  // A low side screen; one looks past it for the bus.
  k.box(glass,s*half,1.2,back+.24,.03,1.2,.42,undefined,0);k.box(frame,s*half,.58,back+.24,.05,.05,.46,undefined,0);k.box(frame,s*half,1.82,back+.24,.05,.05,.46,undefined,0);k.pole(frame,s*half,1.18,back+.47,.025,2.28)
 }
 for(const y of [.58,1.82,2.3])k.box(frame,0,y,back,half*2,.06,.06,undefined,0)
 for(const x of [-1,0,1])k.box(glass,x*half*2/3,1.2,back,half*2/3-.06,1.18,.03,undefined,0)
 for(const x of [-1,1])k.box(frame,x*half/3,1.2,back,.045,1.24,.05,undefined,0)
 // The bench for two, its seat as high as every other bench on the island.
 for(const z of [-.13,0,.13])k.box(wood,0,.49,bench+z,1.86,.055,.115,undefined,.06)
 for(const y of [.74,.9])k.box(wood,0,y,bench-.2,1.86,.1,.045,undefined,.06)
 for(const s of [-1,1]){k.box(cocoa,s*.74,.25,bench,.07,.44,.36,undefined,0);k.box(cocoa,s*.74,.7,bench-.215,.05,.52,.035,undefined,0)}
 roof(k,colours)
 // A box sign on the ridge: it reads from the road, from behind and from both ends.
 const ridge=(back+front)/2+.09,deep=.62
 k.box(cocoa,0,2.97,ridge,2.1,.5,deep,undefined,0);k.box(cream,0,3.24,ridge,2.2,.06,deep+.1,undefined,0)
 for(const e of [1,-1])for(const [text,w,x,z,yaw] of [['버스 정류장',2,0,e*(deep/2+.012),e>0?0:Math.PI],['버스',.54,e*1.062,0,e*Math.PI/2]] as const){
  const face=signFace(text,w,.41,'#ffd24d','#4d3426');face.position.set(x,2.97,ridge+z);face.rotation.y=yaw;root.add(face)
 }
 lamp.box(0,2.3,.05,1.3,.04,.1);lamp.light(root,0xffe9b0,.1,1)
 root.add(k.bake('bus-shelter'));return root
}
