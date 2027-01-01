import * as T from 'three'
import {railJoiner,hoop,panes,cut,roundHead,star} from '../../island-rail/parts.ts'
import {slope} from '../../parts/house-kit.ts'
import {bark,sculptor,type Blob} from '../../trees/sculpt.ts'
import {treeShape} from '../../../world/build/works-more.ts'
import {strut} from './tower.ts'

const white=0xfff6e6,oak=0xb47a4b,pale=0xd9a56e,dark=0x7c523a,coral=0xe4705b,gold=0xf0b94a,mint=0x7fc0a8
const {deck,half,trunk,rail}=treeShape
let leaves:T.MeshStandardMaterial|undefined
const leafy=()=>leaves??=new T.MeshStandardMaterial({name:'works-leaves',vertexColors:true,roughness:.86,side:T.DoubleSide})
export function treehouseModel(){
 const k=railJoiner(1291),root=new T.Group(),glow=panes(),step=(half*2-.1)/11
 // The platform sits on four beams and four braces that grow out of the trunk.
 for(const s of [-1,1]){k.box(dark,s*.62,deck-.24,0,.18,.22,half*2-.1);k.box(dark,0,deck-.42,s*.62,half*2-.3,.2,.18)}
 for(const x of [-1,1])for(const z of [-1,1])strut(k,oak,[x*.34,1.75,z*.34],[x*(half-.3),deck-.3,z*(half-.3)],.17)
 for(let i=0;i<11;i++)k.box(i%2?pale:0xe2b27c,0,deck-.06,-half+.05+(i+.5)*step,half*2,.09,step-.02,undefined,.06)
 // Railing on all sides, open at the head of the ladder on the left.
 for(let i=0;i<4;i++)k.within(0,deck,0,{ry:i*Math.PI/2},()=>{
  const b=half-.07;k.pole(oak,-b,.5,b,.07,1.1);k.ball(gold,-b,1.1,b,.1)
  if(i===3){k.tube(oak,.04,[[-b,.9,b],[-.55,.9,b]],5);k.tube(oak,.04,[[.35,.9,b],[b,.9,b]],5);for(const x of [-.55,.35])k.pole(oak,x,.45,b,.05,.94);return}
  k.pole(oak,0,.92,b,.05,b*2,{rz:Math.PI/2});k.pole(oak,0,.2,b,.035,b*2,{rz:Math.PI/2});for(let j=-4;j<=4;j++)k.pole(pale,j*.38,.55,b,.03,.7)
 })
 // The cabin: boards, a round-topped door, a window on each side, shingled roof.
 k.within(0,deck,-.72,{},()=>{
  const w=1.18,d=.86,h=1.75
  k.boards(0xe9c48d,0,h,w,d,.26,0x8a5f3f);for(const x of [-1,1])for(const z of [-1,1])k.box(oak,x*w,h/2,z*d,.13,h+.04,.13)
  k.within(0,0,d+.02,{},()=>{cut(k,oak,roundHead(.82,1.5),0,.05);cut(k,mint,roundHead(.68,1.42),.03,.05);k.ball(gold,.22,.68,.11,.04)})
  glow.flat(roundHead(.34,.36),0,deck+.94,-.72+d+.105)
  for(const s of [-1,1])k.within(s*(w+.02),.62,0,{ry:s*Math.PI/2},()=>{k.box(white,0,.28,0,.72,.66,.05);k.box(oak,0,.28,.035,.05,.56,.03);k.box(oak,0,.28,.035,.6,.05,.03);k.box(oak,0,-.1,.08,.78,.08,.2);for(let j=-1;j<=1;j++)k.ball([coral,gold,0xf2a0b8][j+1]!,j*.22,0,.1,.09,.08,.07)})
  for(const s of [-1,1])for(const [u,v] of [[-.16,-.14],[.16,-.14],[-.16,.14],[.16,.14]] as const)glow.box(s*(w+.05),deck+.9+v,-.72-u,.02,.22,.25)
  k.gable({line:slope(1.28,1.05,5),y:h-.02,half:1.5,fill:0xe9c48d,wall:w-.02,trim:white,colors:[coral,0xd9604a,0xf08a72],tile:'round',step:.27,turn:true})
 })
 // A ladder up to the gap in the rail, its feet in the ground.
 k.within(-half,0,-.1,{ry:-Math.PI/2},()=>{const top=deck+.15,lean=.72;for(const s of [-1,1])k.tube(oak,.05,[[s*.3,-.35,lean+.05],[s*.3,top+.55,-.06]],5);for(let y=.25;y<top;y+=.36)k.pole(pale,0,y,lean+.02-(y+.35)*lean/(top+.9)*1.05,.035,.6,{rz:Math.PI/2})})
 // The front mailbox post is the solid one sees from the lawn: a sign with a star.
 k.box(dark,0,.7,half-.12,.14,1.9,.14);k.box(pale,0,1.55,half-.08,.9,.5,.09);k.within(0,1.55,half-.03,{},()=>cut(k,gold,star(.17,.5),0,.04));k.box(coral,0,1.86,half-.08,1.02,.09,.2)
 // Bulbs along the front rail, and a tyre swing that hangs still under the deck.
 for(let i=0;i<9;i++){const u=i/8*2-1;glow.add(new T.SphereGeometry(.06,7,5),u*(half-.15),deck+.78-.14*(1-u*u),half-.0)}
 k.pole(0xc7a56a,half-.45,deck-1.2,half-.6,.022,2.1);hoop(k,0x4a4650,half-.45,deck-2.55,half-.6,.3,.1)
 root.add(k.bake('isle-work-treehouse',true));glow.light(root,0xffd28a,.14,1.35)
 const s=sculptor(1297),skin=bark(0x8a5d42)
 s.limb([[0,-.55,0,trunk*1.5],[0,.1,0,trunk*1.3],[.03,.7,0,trunk*.98],[.02,2.3,.02,trunk*.82],[0,deck-.16,0,trunk*.8]],14,skin,0,.42)
 s.limb([[0,deck-1.3,-.3,.34],[0,deck-.7,-1.5,.3],[.05,deck+.9,-2.02,.27],[.1,deck+2.6,-1.95,.2]],9,skin)
 for(const [x,z] of [[-1,-.55],[1,-.5]] as const)s.limb([[x*.3,deck-1.1,z*.3,.3],[x*1.6,deck-.5,z*2,.26],[x*2.15,deck+1.1,z*3,.2],[x*1.7,deck+3.5,z*2.4,.13]],8,skin)
 // The crown grows behind and over the roof, so the balcony keeps its view.
 const blobs:Blob[]=[[0,deck+4.55,-1,1.9,1.15],[-1.55,deck+3.75,-1.25,1.35,1],[1.55,deck+3.7,-1.2,1.35,1],[-2,deck+2.2,-1.75,1.05,.95],[2,deck+2.15,-1.7,1.05,.95],[0,deck+3.2,-2.25,1.5,1.2],[-.75,deck+4.1,.25,1.05,.72],[.85,deck+4.05,.2,1.05,.72]]
 s.crown(blobs,{low:0x3f7d3a,mid:0x78b04c,high:0xc9db74,leaf:.86,wide:.84,density:1.2,point:.5})
 const tree=new T.Mesh(s.bake('isle-treehouse-tree'),leafy());tree.geometry.deleteAttribute('plantPart');tree.name='isle-treehouse-tree';tree.userData.ownGeometry=true;root.add(tree)
 return root
}
