import {type Yard,type Build,navy,steel,cream,oak,rubber,gold,red,teal,still,piece,glows,cushion} from './parts.ts'

const plate=(y:Yard,c:number,x:number,h:number,z:number,r:number,thick:number)=>
 y.lathe((px,_h,pz)=>{const q=Math.hypot(px,pz)/r;return q<.2?steel:q>.62&&q<.76?cream:c},[[0,-thick/2],[r*.2,-thick/2],[r*.2,-thick*.62],[r*.3,-thick*.62],[r*.34,-thick*.36],[r*.62,-thick*.36],[r*.76,-thick*.36],[r*.84,-thick/2],[r*.97,-thick/2],[r,-thick*.36],[r,thick*.36],[r*.97,thick/2],[r*.84,thick/2],[r*.76,thick*.36],[r*.62,thick*.36],[r*.34,thick*.36],[r*.3,thick*.62],[r*.2,thick*.62],[r*.2,thick/2],[0,thick/2]],[x,h,z],[0,0,Math.PI/2],26)
export const benchPress:Build=(model,c)=>{
 piece(model,'frame',y=>{
  y.slab(rubber,[0,.018,0],[2.3,.036,2],.017)
  for(let i=0;i<12;i++)y.slab(0x4a515b,[-1.02+i*.185,.038,0],[.035,.006,1.9],.003)
  // Upright posts on splayed feet, a cross brace and cups for the bar.
  for(const s of [-1,1]){
   y.tube(navy,[[s*.56,.06,-.86],[s*.56,.08,-.52]],.05);y.tube(navy,[[s*.56,.06,-.86],[s*.56,1.42,-.74]],.05)
   y.slab(navy,[s*.56,1.29,-.62],[.1,.06,.2],.025);y.slab(gold,[s*.56,1.35,-.53],[.1,.12,.04],.018)
   for(const h of [.6,.8,1])y.lathe(steel,[[0,0],[.022,0],[.022,.012],[0,.012]],[s*.56,h,-.72],[Math.PI/2,0,0],8)
  }
  y.tube(navy,[[-.56,.5,-.82],[.56,.5,-.82]],.04)
  y.tube(navy,[[0,.42,-.8],[0,.42,.74]],.055);y.tube(navy,[[0,.42,.68],[0,.06,.82]],.05);y.tube(navy,[[-.34,.06,.82],[.34,.06,.82]],.05)
  cushion(y,c,[0,.56,0],[.56,.17,1.62]);y.tube(cream,[[-.27,.58,-.72],[-.27,.58,.72]],.012,5);y.tube(cream,[[.27,.58,-.72],[.27,.58,.72]],.012,5)
  cushion(y,cream,[0,.665,-.6],[.42,.07,.32])
  // A towel left over the brace and a water bottle by the foot.
  y.slab(0x9fd0cf,[.86,.13,.72],[.34,.09,.24],.04);y.lathe((_,h)=>h>.25?navy:h>.1&&h<.17?cream:0x74bfd2,[[0,0],[.07,0],[.075,.03],[.075,.1],[.075,.17],[.07,.22],[.04,.25],[.045,.26],[.045,.31],[0,.32]],[-.88,.036,.7],undefined,14)
 })
 const bar=piece(model,'barbell',y=>{
  y.tube(steel,[[-1.14,0,0],[1.14,0,0]],.024)
  for(const s of [-1,1]){plate(y,red,s*.8,0,0,.34,.085);plate(y,c===red?teal:teal,s*.9,0,0,.27,.075);plate(y,gold,s*.98,0,0,.2,.06);y.lathe(navy,[[0,-.03],[.045,-.03],[.045,.03],[0,.03]],[s*1.05,0,0],[0,0,Math.PI/2],10)}
 },[0,1.36,-.62],.42)
 return (u,t)=>{const lift=.5-.5*Math.cos(t*2.1);bar.position.y=1.36+u*(-.42+.4*lift)+.55*Math.sin(u*Math.PI);bar.position.z=-.62+u*(1.62-.04*lift)}
}
export const treadmill:Build=(model,c)=>{
 piece(model,'frame',y=>{
  y.slab(navy,[0,.13,.02],[1.02,.2,2.2],.07);y.slab(rubber,[0,.225,.1],[.7,.03,1.86],.012)
  for(const s of [-1,1]){
   y.slab(c,[s*.44,.235,.05],[.17,.07,2.06],.03);y.slab(steel,[s*.44,.275,.35],[.1,.014,1.1],.006)
   y.tube(cream,[[s*.46,.24,-.82],[s*.47,.8,-.93],[s*.44,1.36,-.86]],.055)
   y.tube(navy,[[s*.44,1.12,-.92],[s*.47,1.16,-.5],[s*.47,1.05,-.2]],.038)
  }
  y.slab(c,[0,.3,-.95],[1,.2,.36],.08);y.slab(cream,[0,1.4,-.86],[1.06,.44,.13],.06,[-.32,0,0]);y.slab(navy,[0,1.42,-.795],[.62,.27,.03],.015,[-.32,0,0])
  for(const s of [-1,1])for(const h of [0,1])y.lathe([red,gold,teal,oak][(s>0?2:0)+h]!,[[0,0],[.038,0],[.036,.02],[0,.026]],[s*.42,1.35+h*.12,-.788-h*.04],[Math.PI/2-.32,0,0],12)
 })
 const screen=piece(model,'run-screen',y=>{for(let i=0;i<7;i++)y.slab(0xa9f0d2,[-.22+i*.073,-.05+(.03+.08*Math.abs(Math.sin(i*1.3)))/2,0],[.045,.05+.13*Math.abs(Math.sin(i*1.3)),.012],.005)},[0,1.41,-.773])
 screen.rotation.x=-.32;const lit=glows(screen,0x6ff0c0)
 const belt=piece(model,'belt',y=>{for(let i=0;i<6;i++)y.slab(0x59626d,[0,0,-.76+i*.3],[.6,.008,.05],.003)},[0,.244,.1])
 let way=0
 return (u,t,dt)=>{way=(way+u*dt*1.9)%.3;belt.position.z=.1+way;lit.emissiveIntensity=u*(.9+.2*Math.sin(t*6))}
}
function dumbbell(y:Yard,c:number,x:number,h:number,z:number,r:number){
 y.tube(steel,[[x,h,z-.16],[x,h,z+.16]],.022,8)
 for(const s of [-1,1])y.lathe((_x,q)=>Math.abs(q)>.0545?steel:c,[[0,-.055],[r*.55,-.055],[r*.86,-.05],[r,-.03],[r,.03],[r*.86,.05],[r*.55,.055],[0,.055]],[x,h,z+s*.2],[Math.PI/2,Math.PI/6,0],6)
}
export const rack:Build=(model,c)=>{
 piece(model,'frame',y=>{
  for(const s of [-1,1]){y.tube(navy,[[s*.92,.05,.34],[s*.92,1.1,-.24]],.05);y.tube(navy,[[s*.92,.05,-.34],[s*.92,.62,-.02]],.045);y.slab(rubber,[s*.92,.03,0],[.13,.06,.8],.025)}
  for(const [h,z] of [[.36,.13],[.82,-.08]] as const){y.slab(navy,[0,h-.05,z+.15],[1.86,.05,.1],.02,[.3,0,0]);y.slab(navy,[0,h+.01,z-.13],[1.86,.05,.1],.02,[.3,0,0])}
  const paint=[red,c,teal,0x8a6bb0,0x6fae5b]
  for(let i=0;i<5;i++){dumbbell(y,paint[i]!,-.72+i*.36,.46,.13,.115+.007*i);dumbbell(y,paint[4-i]!,-.72+i*.36,.92,-.08,.09+.006*i)}
 },[0,0,0],.55)
 return still
}
