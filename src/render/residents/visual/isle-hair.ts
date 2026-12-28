import {tint,type sculpture} from './resident-sculpture.ts'

// What the barber of 미래도시 adds to an older cut. The head is about .7 wide.
export function isleHair(h:ReturnType<typeof sculpture>,cut:string,c:number,band:number){
 const deep=tint(c,-.25),shine=tint(c,.045),{sin,cos,PI}=Math
 if(cut==='space')for(const s of [-1,1]){
  // Two coiled buns, each sitting in its own band.
  h.rings(band,[[.47,.17,.16,s*.4,-.12],[.53,.215,.2,s*.43,-.12],[.58,.19,.18,s*.45,-.12]],18)
  for(let j=0;j<3;j++)h.bead(j%2?shine:c,s*(.47+.02*j),.67+.09*j,-.12,.25-.055*j,.14,.24-.055*j)
 }
 if(cut==='high'){
  h.rings(band,[[.56,.17,.15,0,-.34],[.62,.2,.18,0,-.36],[.67,.17,.15,0,-.38]],18)
  h.rings(c,[[-.62,.02,.03,0,-.72],[-.5,.13,.1,0,-.75],[-.2,.22,.15,0,-.8],[.15,.25,.17,0,-.8],[.45,.23,.18,0,-.72],[.66,.18,.18,0,-.56],[.76,.11,.13,0,-.44],[.79,.03,.05,0,-.4]],18)
  for(const s of [-1,1])h.rings(s<0?deep:shine,[[-.4,.02,.03,s*.15,-.72],[-.1,.09,.08,s*.17,-.84],[.25,.1,.08,s*.17,-.86],[.55,.05,.06,s*.12,-.74]],12)
 }
 // Curl upon curl, following the skull and leaving the face free.
 if(cut==='puff')for(let ring=0;ring<4;ring++)for(let i=0,n=[1,7,11,13][ring]!;i<n;i++){
  const up=[0,.5,.95,1.34][ring]!,a=i/n*2*PI+ring*.4,x=sin(up)*sin(a),z=sin(up)*cos(a);if(ring===3&&z>.35)continue
  h.bead((i+ring)%3?c:(i%2?deep:shine),x*.78,.12+cos(up)*.62,z*.66-.1,.21,.19,.2)
 }
 // The ends kick out from the neck.
 if(cut==='flip')for(const s of [-1,1])for(let i=0;i<3;i++){
  const z=.02-i*.24,x=.6-i*.13;h.rings(i%2?shine:c,[[-.6+i*.02,.02,.05,s*(x+.32),z],[-.61,.06,.09,s*(x+.22),z],[-.56,.1,.13,s*(x+.09),z],[-.42,.12,.15,s*x,z],[-.2,.1,.13,s*(x-.02),z]],12)
 }
}
