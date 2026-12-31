import * as T from 'three'
import {tideLine} from '../../world/harbor/marina.ts'
import {deckY,jettyBack,jettyHalf,type Jetty} from '../../world/boats/moorings.ts'
import {wallSign} from '../shops/shop-room.ts'
import {yard} from './boat-form.ts'

const boards=[0xc99a62,0xd6aa72,0xbd8c55] as const,rope=0xe8cf9b,iron=0x2b4a63,cream=0xfff5dc,coral=0xea7a5c
/** A plain timber jetty with room for one boat on its left hand, looking out. */
export function jettyModel(j:Jetty,owner:string){
 const root=new T.Group(),y=yard(),w=jettyHalf*2,long=j.length-jettyBack,count=Math.round(long/.38),step=long/count
 root.name='own-jetty';root.position.set(j.x,deckY,j.z);root.rotation.y=j.yaw
 for(let i=0;i<count;i++)y.slab(boards[i*7%3]!,[.012*(i*5%3-1),-.05,jettyBack+(i+.5)*step],[w,.1,step-.035],.02)
 for(const s of [-1,1])y.slab(0x9b6a3f,[s*(jettyHalf-.16),-.18,jettyBack+long/2],[.16,.17,long-.1],.03)
 // Piles stand on the sea bed; only those in deep water rise over the boards.
 const rows=Math.ceil((j.length-2)/3.4)
 for(let i=0;i<=rows;i++){
  const z=1.6+(j.length-2)*i/rows,tall=i%2===0?.62:-.02
  y.slab(0x8a5a37,[0,-.3,z],[w+.06,.15,.16],.03)
  for(const s of [-1,1])y.lathe((_,h)=>tall>0&&h>tall-.12?cream:0x8a5a37,[[0,-5.6],[.13,-5.6],[.12,tall],[.05,tall+.07],[0,tall+.08]],[s*(jettyHalf+.02),0,z],undefined,10)
 }
 // Two cleats, a coil, a ring buoy on its post and the name of the owner.
 for(const z of [j.length-4.6,j.length-1])y.lathe(iron,[[0,0],[.12,0],[.09,.05],[.08,.15],[.13,.21],[.12,.26],[0,.29]],[jettyHalf-.2,0,z],undefined,12)
 for(const h of [.03,.085,.14])y.ring(rope,.2-h*.35,.032,[-.55,h,j.length-3.4],[Math.PI/2,0,0])
 const post=-(jettyHalf-.12),sign=1.9
 y.lathe(0x8a5a37,[[0,-.3],[.075,-.3],[.07,1.72],[0,1.78]],[post,0,sign],undefined,10)
 y.lathe(0x8a5a37,[[0,-.3],[.075,-.3],[.07,1.35],[0,1.41]],[post,0,j.length-6.4],undefined,10)
 y.ring((x,h)=>Math.cos(Math.atan2(h,x)*4)>.25?coral:cream,.24,.07,[post+.11,1.02,j.length-6.4],[0,Math.PI/2,0])
 const deck=y.launch(root,.75);deck.castShadow=deck.receiveShadow=true
 if(owner){
  const board=new T.Group();board.position.set(post,1.42,sign);board.rotation.y=-j.yaw;root.add(board)
  wallSign(board,owner+'의 선착장',1.5,.42,0,0,.09)
  const back=board.children[0]!.clone();back.rotation.y=Math.PI;back.position.z=-.09;board.add(back)
 }
 return root
}
/** Slack lines from a moored boat to the cleats, in the jetty's own frame. */
export function mooringLines(j:Jetty,side:number,ahead:number,length:number){
 const y=yard(),low=tideLine-deckY+.5
 for(const [z,v] of [[j.length-1,ahead+length*.18],[j.length-4.6,ahead-length*.36]] as const)
  y.tube(rope,Array.from({length:6},(_,i)=>{const q=i/5;return [jettyHalf-.2+(side-jettyHalf+.2)*q,.2+(low-.2)*q-.12*Math.sin(q*Math.PI),z+(v-z)*q] as const}),.018,5)
 const g=new T.Group();y.launch(g,.8);return g
}
