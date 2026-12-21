// A visitor can turn the page independently of the shared walking clock.
// Sample a cue by line age, so a missed frame never skips a state change.
export type LineCue={line:number,seconds:number}
export type Gesture=ReturnType<typeof porchGesture>

function ease(time:number,begin:number,end:number){
 const u=Math.max(0,Math.min(1,(time-begin)/(end-begin)))
 return u*u*(3-2*u)
}

export function porchGesture(prop:string,cue?:LineCue){
 const t=cue?.seconds??0,second=cue?.line===1
 const hold=ease(t,.24,.81)*(1-ease(t,1.16,1.94))
 const follow=ease(t,.42,.9)*(1-ease(t,1.34,2.18))
 const beat=second?-hold:hold
 let tilt=.11*beat,turn=-.13*beat,bow=0,dip=0,reach=0,open=0
 let leftEar=0,rightEar=0,wag=0,kick=0,blow=0
 switch(prop){
  case 'party':
   reach=hold*(second?1:.75)
   turn=.18*beat
   tilt=-.13*beat
   if(second)blow=ease(t,1.03,1.29)
   break
  case 'camera':
   reach=hold
   tilt=-.2*beat
   break
  case 'puppy':
   // First a whisper, then the paws twitch and the tail joins in.
   bow=second?.065*hold*Math.sin(14*t):.12*hold
   turn=-.22*beat
   if(second){
    kick=.54*Math.sin(18*t)*hold
    wag=.58*Math.sin(14*t)*follow
   }
   break
  case 'crown':
   dip=second?0:.082*hold
   bow=second?-.085*hold:.21*follow
   open=second?1.32*hold:.74*hold
   turn=.22*beat
   break
  case 'heart':case 'swim':
   open=(prop==='heart'?.56:1.36)*hold
   bow=.095*beat
   break
  case 'keys':
   reach=hold
   turn=.31*beat
   break
  case 'bunny':{
   // The heavier ear follows the first, then both droop on the punchline.
   const perk=(delay:number)=>ease(t,.36+delay,.68+delay)*(1-ease(t,1.18+delay,1.72+delay))
   leftEar=perk(0)*(second?-.33:.54)
   rightEar=perk(.26)*(second?-.44:.19)
   tilt=.235*beat
   turn=-.22*beat
   break
  }
 }
 return {tilt,turn,bow,dip,reach,open,leftEar,rightEar,kick,wag,blow}
}
