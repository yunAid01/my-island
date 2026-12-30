import * as T from 'three'
import {clay,type Point} from './clay.ts'
import {cloth,hairFinish} from '../../people/folk-materials.ts'
import {skin,type Build} from '../../people/folk-spec.ts'
import type {Face} from './face.ts'

// Modelling helpers for the newcomers. Everything one person wears is pressed
// into at most four meshes: hair, hat, body and what the right hand holds.
// Head space: skull radius about .68 x .56, brow line near .2, crown at .57.
export type Clay=ReturnType<typeof clay>
export type Row=[number,number,number,number?,number?]
export type Newcomer={name:string,build:Build,face:Face,wear:(k:Kit)=>void}
export type Kit=ReturnType<typeof kit>

// Lighter and darker without going grey, so crayon colours stay vivid.
export function shade(c:number,l:number){
 const hsl={h:0,s:0,l:0},paint=new T.Color(c);paint.getHSL(hsl)
 return paint.setHSL(hsl.h,hsl.s,T.MathUtils.clamp(hsl.l*(1+l),0,1)).getHex()
}
// Rounds a coarse profile, so hats and hoods have no corners.
export function soft(rows:Row[]):Row[]{
 const at=(i:number)=>{const r=rows[Math.max(0,Math.min(rows.length-1,i))]!;return [r[0],r[1],r[2],r[3]??0,r[4]??0]}
 return rows.flatMap((_,i)=>{
  if(i===rows.length-1)return [at(i) as Row]
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)]
  return [0,1/3,2/3].map(u=>b!.map((v,k)=>Math.max(k===1||k===2?.004:-9,.5*(2*v+(c![k]!-a![k]!)*u+(2*a![k]!-5*v+4*c![k]!-d![k]!)*u*u+(3*v-a![k]!-3*c![k]!+d![k]!)*u*u*u))) as Row)
 })
}
export function kit(headAt:T.Group,bodyAt:T.Group,handAt:T.Group){
 const hair=clay(hairFinish),hat=clay(cloth),body=clay(cloth),hand=clay(cloth)
 let held=false
 return {
  hair,hat,body,
  get hand(){held=true;return hand},
  held:()=>held,
  ears(k=1){for(const x of [-1,1]){hair.bead(skin,x*(.664+.09*(k-1)),-.066,0,.094*k,.121*k,.093);hair.bead(0xf7b687,x*(.693+.1*(k-1)),-.065,.062,.052*k,.077*k,.033)}},
  // Hair that hugs the skull; `low` is where it ends at the nape.
  cap(c:number,low=.07){
   hair.rings(shade(c,-.18),[[-.38,.64,.35,0,-.24],[low,.719,.454,0,-.163],[.36,.615,.437,0,-.114],[.51,.45,.312,0,-.088]],24,.83)
   hair.rings(c,[[.284,.643,.52,0,-.02],[.367,.616,.503],[.506,.498,.416],[.584,.343,.324],[.62,.163,.155],[.632,.03,.026]],26,.87)
  },
  // Locks across the brow. Each number is how far that lock hangs down.
  fringe(c:number,drops:readonly number[],w=.13){
   const n=drops.length
   drops.forEach((d,i)=>{const x=(i-(n-1)/2)*(.98/n),z=.53-.42*x*x;hair.rings(i%2?shade(c,.08):c,[[.3-d,.015,.02,x*1.03,z+.015],[.36-d*.6,w*.72,.05,x*1.02,z],[.4,w,.09,x,z-.06],[.52,w*.8,.1,x*.86,z-.17]],10)})
  },
  // The same locks peeping out from under a hat, with nothing above its rim.
  bangs(c:number,drops:readonly number[],w=.12){
   const n=drops.length
   drops.forEach((d,i)=>{const x=(i-(n-1)/2)*(.98/n),z=.52-.42*x*x;hair.rings(i%2?shade(c,.08):c,[[.24-d,.015,.02,x*1.03,z+.015],[.28-d*.6,w*.72,.045,x*1.02,z],[.3,w*.9,.05,x,z-.03],[.33,w*.7,.03,x,z-.09]],10)})
  },
  // A curtain behind the shoulders and two locks beside the cheeks.
  long(c:number,down=.9,wide=.56){
   hair.rings(shade(c,-.18),[[-down,wide*.72,.12,0,-.32],[-down*.6,wide,.25,0,-.32],[-.2,wide*1.02,.27,0,-.31],[.06,.58,.27,0,-.28]],18,.8)
   for(const x of [-1,1])hair.rings(c,[[-down*.72,.03,.05,x*.62,-.06],[-down*.5,.1,.14,x*.65,-.05],[-.1,.12,.17,x*.68,-.02],[.24,.1,.16,x*.62,.13],[.42,.08,.1,x*.5,.22]],12)
  },
  // Long waves: each lock is one stroke that swings in, out and in again.
  waves(c:number,down=.95,wide=.6,curl=.09){
   hair.rings(shade(c,-.16),[[-down*.86,wide*.7,.1,0,-.3],[-down*.5,wide*.98,.22,0,-.31],[-.15,wide*1.02,.26,0,-.3],[.08,.58,.27,0,-.28]],20,.8)
   for(let i=0;i<9;i++){const u=i/4-1,x=u*wide,z=-.44+.2*u*u,s=i%2?1:-1,l=down*(1-.1*Math.abs(u))
    hair.sweep(i%2?shade(c,.1):c,[[x*.86,.2,z],[x+curl*s*.5,-.12,z-.05],[x*1.08-curl*s,-l*.45,z-.05],[x*1.1+curl*s,-l*.75,z-.02],[x*1.02-curl*s*.6,-l,z+.04]],.135,.02)}
   for(const x of [-1,1])for(const [k,z] of [[0,.07],[1,-.09]] as const)hair.sweep(k?c:shade(c,.1),[[x*.5,.4,z+.12],[x*.66,.12,z],[x*(.7+curl),-.2,z-.04],[x*(.63-curl*.3),-.5,z-.05],[x*(.7+curl*.6),-.78*down,z-.08]],.118-.012*k,.018)
  },
  // A soft side parting swept across the brow, instead of a cut fringe.
  parted(c:number,side=1){
   for(const [x,w] of [[-.42,.5],[-.24,.36],[-.04,.2]] as const)hair.sweep(x<-.3?c:shade(c,.09),[[side*.2,.56,.3],[side*(x*.5+.06),.47,.47],[side*x,.33,.5-w*.12],[side*(x-.16),.14,.44-w*.3]],.105,.02)
   for(const [x,h] of [[.42,.32],[.56,.18]] as const)hair.sweep(c,[[side*.2,.56,.3],[side*(x*.72),.47,.4],[side*(x+.06),h,.34],[side*(x+.09),h-.2,.24]],.1,.02)
  },
  // Five petals and a heart.
  flower(on:Clay,c:number,x:number,y:number,z:number,r:number,heart=0xffd873){
   for(let i=0;i<5;i++){const a=i*1.257;on.bead(i%2?shade(c,.07):c,x+Math.sin(a)*r*.62,y+Math.cos(a)*r*.62,z,r*.5,r*.5,r*.3)}
   on.bead(heart,x,y,z+r*.22,r*.27,r*.27,r*.2)
  },
  // Soft round tufts: buns, puffs, curls, clouds.
  puff(c:number,at:readonly (readonly [number,number,number,number])[],on:Clay=hair){at.forEach(([x,y,z,r],i)=>on.bead(i%2?shade(c,.07):c,x,y,z,r,r,r))},
  // A dome-shaped hat from the brow up.
  dome(c:number,top=.78,brim=.16,k=1){
   hat.rings(c,soft([[brim,.7*k,.575*k],[brim+.1,.715*k,.59*k],[brim+(top-brim)*.45,.64*k,.53*k],[brim+(top-brim)*.75,.45*k,.375*k],[top-.03,.2*k,.17*k],[top,.02,.02]]),28,.9)
  },
  band(c:number,y:number,h=.1,r=1){hat.rings(c,[[y,.7*r,.58*r],[y+h*.2,.72*r,.595*r],[y+h*.8,.715*r,.59*r],[y+h,.69*r,.57*r]],28,.87)},
  brim(c:number,y:number,r=1.35,on:Clay=hat){on.rings(c,[[y-.025,.66*r,.56*r],[y,.7*r,.6*r],[y+.03,.66*r,.56*r],[y+.05,.5,.42]],30,.95)},
// Places n things in an ellipse round the head or body, starting in front.
  ring(n:number,rx:number,rz:number,put:(x:number,z:number,i:number)=>void,from=0,to=Math.PI*2){
   for(let i=0;i<n;i++){const a=from+(to-from)*(i+.5)/n;put(Math.sin(a)*rx,Math.cos(a)*rz,i)}
  },
  // A round bar bent through points, for tails, stems, handles and horns.
  tube(on:Clay,c:number,points:readonly Point[],r:number,tip=r){on.sweep(c,points,r,tip)},
  // Beard or moustache hung below the mouth, clear of the lips.
  beard(c:number,down=.7,wide=.3){
   hair.rings(c,[[-down-.1,.012,.012,0,.32],[-down,wide*.35,.06,0,.35],[-down*.68,wide*.9,.11,0,.41],[-.46,wide*1.15,.13,0,.42],[-.36,wide*1.16,.1,0,.44],[-.31,wide*.98,.06,0,.47],[-.285,wide*.6,.012,0,.49]],20)
   for(const x of [-1,1])hair.bead(shade(c,.1),x*wide*.48,-.27,.52,wide*.5,.055,.06)
   for(const x of [-1,1])hair.rings(c,[[-.46,.1,.12,x*.42,.27],[-.24,.07,.13,x*.6,.12],[-.02,.03,.08,x*.665,.05]],10)
  },
  scarf(c:number,c2=shade(c,-.15),tail=true){
   for(let i=0;i<3;i++)body.rings(i%2?c2:c,[[.84+i*.05,.27,.22],[.88+i*.05,.285,.23]],18,.8)
   if(tail)body.rings(c,[[.44,.09,.035,.15,.28],[.62,.1,.045,.15,.28],[.86,.09,.05,.14,.24]],10)
  },
  // A tall staff that leans away from the hair. Returns where a height sits.
  staff(c:number,from:number,to:number,r=.026){
   held=true;const at=(y:number):Point=>[-.05-.5*y,y,.08+.1*y];hand.sweep(c,[at(from),at((from+to)/2),at(to)],r)
   return at
  },
  // A straight pole through the closed right hand.
  pole(c:number,from:number,to:number,r=.026,lean=0){held=true;hand.rings(c,[[from,r,r,-.05,.07-lean],[to,r,r,-.05,.07+lean]],9)},
  finish(){
   hair.finish(headAt,'new-hair');hat.finish(headAt,'new-hat');body.finish(bodyAt,'new-body')
   if(held)hand.finish(handAt,'new-held')
  }
 }
}
