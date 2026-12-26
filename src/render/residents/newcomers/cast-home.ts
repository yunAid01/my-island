import {soft,type Newcomer} from './kit.ts'
// The tenth neighbour of 꾸익섬 paints the sea and never finishes a picture.
export const home:readonly Newcomer[]=[
 {name:'윤슬',build:{top:0xf7f4ea,bottom:0x8fb8d8,shoe:0xd9a86a,style:'dress',legs:'socks',pose:'carry',girth:.9,tall:1.02,head:[.94,1.01]},
  face:{eyes:'jewel',iris:'#4f8fb8',brows:'up',mouth:'sweet',lips:'#e07a84',blush:'#f5a8a0'},
  wear(k){const c=0x6a4636;k.ears(.9);k.cap(c);k.waves(c,.98,.57);k.parted(c)
   // A wide straw hat with a sea-blue ribbon, and yesterday's paint.
   const s=0xefd394;k.hat.rings(s,soft([[.36,.96,.84,0,-.1],[.41,.98,.86,0,-.1],[.5,.68,.6,0,-.05],[.74,.56,.5,0,-.05],[.85,.03,.03,0,-.05]]),30,.96);k.hat.rings(0x7fb0dc,[[.48,.715,.625,0,-.05],[.52,.71,.62,0,-.05],[.6,.67,.58,0,-.05]],28,.94);for(const x of [-1,1])k.hat.bead(0x7fb0dc,.5+x*.1,.55,.42,.11,.08,.05)
   k.body.rings(0x7fb0dc,[[.3,.348,.278],[.36,.342,.272]],22,.86);for(const [x,y,p] of [[-.12,.5,0xf08a78],[.1,.44,0xf6d568],[.02,.6,0x7fb89a],[.16,.62,0x7fb0dc]] as const)k.body.bead(p,x,y,.225+.05*(.6-y),.035,.045,.02)
   k.tube(k.hand,0xb98650,[[-.05,-.12,.08],[-.05,.36,.12]],.022);k.hand.bead(0xd5d9e6,-.05,.38,.12,.028,.04,.028);k.hand.bead(0x4f8fb8,-.05,.45,.125,.035,.06,.035)}}
]
