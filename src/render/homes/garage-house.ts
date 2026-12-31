import * as T from 'three'
import {garageSize} from '../../world/homes/home-garage.ts'
import {joiner,slope,type Joiner} from '../parts/house-kit.ts'
import {wallSign} from '../shops/shop-room.ts'

// A small open garage under a tiled gable, and a dressing corner under an
// awning on its right: a rail of clothes, a mirror, hats and shoes.
const {half:w,back,front,nook,nookBack}=garageSize,wall=2.42,middle=(back+front)/2,deep=(front-back)/2
const milk=0xfff1d6,honey=0xe0a560,oak=0xa9713f,dark=0x6d4630,stone=0xd9ccb8
const looks=[{roof:[0x4f9d94,0x5aaca1,0x458d86],cloth:0x57b59a},{roof:[0xe58a6b,0xee9b79,0xd97b5e],cloth:0xe5636b},{roof:[0x6f8fc9,0x7f9dd3,0x6282bb],cloth:0x6f8fc9},{roof:[0xb58bc4,0xc19bcf,0xa67bb6],cloth:0xb58bc4},{roof:[0xe0a94a,0xeab75c,0xd39a3c],cloth:0xe0a94a}] as const
function bay(k:Joiner,roof:readonly number[]){
 k.box(stone,0,.03,middle,w*2+.2,.1,deep*2+.2);k.paving(0xe3d8c4,.03,front+1.1,w*2-.3,2.1,5,.72)
 for(const s of [-1,1]){
  const x=s*(w-.05)
  k.box(0xe9cf9f,x-s*.05,wall/2+.05,middle-.1,.05,wall-.05,deep*2-.35)
  for(let i=0;i<9;i++)k.box(milk,x,wall/2+.06,back+.25+(i+.5)*(deep*2-.5)/9,.07,wall-.06,(deep*2-.5)/9-.014,undefined,.045)
  k.stones(stone,x,.05,middle,.2,.36,deep*2-.24,2,.4)
  for(const z of [back+.08,front-.1]){k.box(oak,x,wall/2+.05,z,.2,wall,.2);k.box(stone,x,.12,z,.32,.24,.32)}
  k.box(oak,x,wall+.02,middle,.17,.16,deep*2+.12)
  // Braces carry the beam over the doorway.
  k.box(oak,s*(w-.42),wall-.3,front-.1,.75,.11,.11,{rz:s*-.78})
 }
 k.box(0xe9cf9f,0,wall/2+.05,back+.12,w*2-.2,wall-.05,.05)
 for(let i=0;i<8;i++)k.box(milk,(i-3.5)*(w*2-.2)/8,wall/2+.06,back+.06,(w*2-.2)/8-.014,wall-.06,.07,undefined,.045)
 k.box(oak,0,wall+.04,front-.1,w*2+.1,.2,.18);k.box(oak,0,wall+.02,back+.08,w*2,.16,.17)
 // Tools on their board, a shelf of tins and two spare tyres at the back.
 k.box(0xc98f55,-.55,1.5,back+.18,1.3,.62,.04)
 for(const [x,c] of [[-1,0x4c8f97],[-.72,0xe5636b],[-.44,0xf0c14f],[-.16,0x4c8f97]] as const){k.box(oak,x,1.42,back+.23,.05,.36,.04);k.box(c,x,1.63,back+.23,.15,.1,.05)}
 k.box(oak,.95,1.32,back+.28,.85,.05,.28);for(const [x,c] of [[.7,0xe5636b],[.95,0xf0c14f],[1.2,0x57b59a]] as const)k.pole(c,x,1.44,back+.28,.085,.19)
 k.within(-w+.24,.42,back+.55,{ry:Math.PI/2},()=>{const g=new T.TorusGeometry(.26,.095,8,18);k.put(g,0x4d4a50,0,0,0);k.put(g,0x5a565d,.1,.02,.17);g.dispose()})
 const line=slope(w+.36,1.12,6,.1)
 k.within(0,0,middle,{},()=>k.gable({line,y:wall+.1,half:deep+.3,fill:milk,wall:deep-.12,trim:honey,colors:roof,tile:'round',step:.3}))
}
function dressing(k:Joiner,cloth:number){
 const l=w+.06,r=nook,x=(l+r)/2,size=r-l,z=nookBack,tall=2.2
 k.box(stone,x,.03,(z+front)/2+.02,size+.1,.1,front-z+.24)
 for(let i=0;i<7;i++)k.box(i%2?0xd9a062:0xcf9455,l+(i+.5)*size/7,.095,(z+front)/2,size/7-.012,.03,front-z,undefined,.05)
 for(let i=0;i<6;i++)k.box(0xf6dfb4,l+(i+.5)*size/6,tall/2+.08,z,size/6-.014,tall,.08,undefined,.045)
 for(const q of [z,front-.08]){k.box(oak,r-.05,tall/2+.05,q,.13,tall+.04,.13);k.box(stone,r-.05,.12,q,.24,.2,.24)}
 k.box(oak,x,tall+.08,front-.08,size,.12,.12)
 // An open wardrobe: sides, shelf, a brass rail and what hangs from it.
 const a=l+.1,b=r-.62,c=(a+b)/2,cz=z+.32
 for(const q of [a,b])k.box(honey,q,.98,cz,.07,1.76,.52)
 k.box(honey,c,1.86,cz,b-a+.14,.08,.58);k.box(honey,c,.42,cz,b-a,.06,.5);k.box(honey,c,.15,cz,b-a,.07,.5)
 k.pole(0xd9ab4a,c,1.66,cz,.022,b-a,{rz:Math.PI/2})
 const wear=[0xe5636b,0x5aa6d6,0xffd55c,cloth,0xfff8ea,0x8a78c4]
 wear.forEach((tone,i)=>{const q=a+.16+i*(b-a-.32)/5
  k.box(tone,q,1.16,cz+.02,.15,.66-.1*(i%2),.36,undefined,.03);k.box(tone,q,1.44,cz+.02,.13,.12,.46);k.pole(dark,q,1.57,cz,.012,.18)})
 for(const [q,tone] of [[a+.22,0xe5636b],[a+.5,0x5aa6d6],[b-.24,0x8a5a3c]] as const)for(const s of [-1,1])k.ball(tone,q+s*.055,.24,cz+.1,.045,.05,.1)
 k.pole(0xffe08a,a+.3,1.93,cz,.19,.03);k.ball(0xffe08a,a+.3,1.96,cz,.11,.1,.11);k.ball(0x5aa6d6,b-.3,1.96,cz,.13,.1,.13);k.box(0x5aa6d6,b-.3,1.91,cz+.14,.2,.02,.14)
 for(const q of [.62,.72])k.box(q>.7?0xfff8ea:cloth,c+.25,q-.12,cz,.42,.09,.34)
 // Mirror, stool and a round rug.
 k.within(r-.33,0,z+.34,{ry:-.3},()=>{k.box(honey,0,1.02,0,.5,1.62,.06,{rx:-.06});k.box(0xcfeaf2,0,1.02,.035,.4,1.5,.02,{rx:-.06},0);k.box(0xf3fbff,-.07,1.2,.05,.05,.8,.01,{rx:-.06,rz:-.12},0);for(const s of [-1,1])k.box(oak,s*.2,.17,0,.06,.16,.34)})
 k.pole(cloth,x-.1,.125,front-.55,.46,.02);k.pole(milk,x-.1,.13,front-.55,.33,.02)
 // The striped awning leans on the garage wall and hangs in scallops.
 const n=8,step=(size+.24)/n,run=front-z+.62,tilt=.24
 for(let i=0;i<n;i++)k.box(i%2?milk:cloth,l+(i+.5)*step-.02,tall+.4-run/2*Math.sin(tilt)+.12,(z+front)/2+.08,step+.004,.06,run,{rx:tilt},.02)
 k.valance([cloth,milk],x+.09,tall+.52-run*Math.sin(tilt)-.02,(z+front)/2+.08+run/2*Math.cos(tilt),size+.24,n,.26)
 k.pot(0xd97d58,0x6aa851,0xff9fb0,r+.02,front+.3,1.05)
}
export function garageHouse(role:number,name:string){
 const root=new T.Group(),k=joiner(431+role),look=looks[role%looks.length]!
 root.name='home-garage-'+role
 bay(k,look.roof);dressing(k,look.cloth);root.add(k.bake('home-garage'))
 wallSign(root,name?name+'의 차고':'차고',1.95,.46,0,wall+.42,front+.12)
 return root
}
