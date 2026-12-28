import {tint,type sculpture} from './resident-sculpture.ts'

// What the barber of 미래도시 adds to an older cut. The head is about .7 wide.
export function isleHair(h:ReturnType<typeof sculpture>,cut:string,c:number,band:number){
 const deep=tint(c,-.25),shine=tint(c,.03),{sin,cos,PI}=Math
 if(cut==='space')for(const s of [-1,1]){
  // Two round buns, each wound once more on top and sitting in its own band.
  h.rings(band,[[.47,.16,.15,s*.4,-.12],[.52,.205,.19,s*.42,-.12],[.57,.18,.17,s*.44,-.12]],18)
  h.bead(c,s*.465,.74,-.12,.265,.225,.25);h.bead(deep,s*.48,.84,-.12,.2,.13,.19);h.bead(c,s*.49,.9,-.12,.165,.12,.155)
 }
 if(cut==='high'){
  h.rings(band,[[.55,.2,.18,0,-.2],[.62,.235,.21,0,-.22],[.69,.19,.17,0,-.25]],18)
  h.bead(c,0,.5,-.4,.36,.15,.17)
  // One thick tail springs up from the crown, bends over and falls to the shoulders.
  h.rings(c,[[-.52,.02,.03,.03,-.86],[-.42,.14,.1,.02,-.9],[-.15,.25,.16,0,-.95],[.2,.29,.19,0,-.93],[.55,.28,.22,0,-.82],[.8,.25,.24,0,-.64],[.96,.19,.2,0,-.46],[1.01,.06,.07,0,-.38]],18)
  h.rings(c,[[.6,.1,.1,0,-.24],[.74,.2,.2,0,-.31],[.9,.2,.22,0,-.4],[.99,.1,.12,0,-.42]],18)
  for(const s of [-1,1])h.rings(deep,[[-.36,.02,.03,s*.14,-.9],[-.08,.09,.08,s*.18,-1],[.3,.1,.08,s*.2,-1.01],[.62,.05,.06,s*.16,-.9]],12)
 }
 // Curl upon curl, following the skull and leaving the face free.
 if(cut==='puff')for(let ring=0;ring<6;ring++)for(let i=0,n=[1,6,10,13,14,13][ring]!;i<n;i++){
  const up=[0,.46,.86,1.24,1.62,1.98][ring]!,a=(i+ring%2*.5)/n*2*PI,x=sin(up)*sin(a),z=sin(up)*cos(a)
  if(ring>2&&z>[0,0,0,.8,.2,-.05][ring]!)continue
  h.bead([c,deep,c,shine][(i*2+ring)%4]!,x*.8,.1+cos(up)*.66,z*.68-.08,.2,.18,.19)
 }
 // The ends turn out and up from the neck, one thick lock behind another.
 if(cut==='flip')for(const s of [-1,1])for(let i=0;i<3;i++){
  const z=-.04-i*.2,x=.6-i*.15;h.rings(i%2?deep:c,[[-.66,.05,.08,s*(x+.1),z],[-.6,.15,.13,s*(x+.13),z],[-.46,.16,.15,s*(x+.06),z],[-.2,.12,.14,s*(x-.01),z],[-.02,.06,.09,s*(x-.03),z]],14)
  h.rings(i%2?deep:c,[[-.6,.08,.09,s*(x+.2),z],[-.52,.11,.11,s*(x+.29),z],[-.42,.075,.08,s*(x+.36),z],[-.35,.02,.03,s*(x+.385),z]],12)
 }
}
