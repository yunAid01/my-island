const clamp=(x:number)=>Math.min(1,Math.max(0,x))
function ease(x:number){
 const p=clamp(x)
 return p*p*(3-2*p)
}

// Distances are in the unscaled walking space, including on island visits.
// Keep each sole fixed in world space during support, then swing past the
// other foot. The track is reset on a time jump, teleport or costume swap.
export function villagerMotion(width:number,step:number,seed:number){
 const feet=[-1,1].map(side=>({side,x:side*width,z:0,lift:0,turn:0,planted:false,wx:0,wz:0,heading:0}))
 let last=-1,previousX=0,previousZ=0,previousYaw=0,cycle=seed%1
 let greeting=-1,aware=0,pace=0,lag=0
 const period=3.13+seed%1.04
 return (t:number,x:number,z:number,yaw:number,speed:number,greet:boolean,speaking=false,running=false)=>{
  const dt=t-last,distance=Math.hypot(x-previousX,z-previousZ)
  // A late frame on a slow device is still part of the walk. A clock jump or
  // impossible displacement must release the old world-space foot anchors.
  const reset=last<0||dt<0||dt>1||distance>Math.max(.65,dt*5)
  const turn=reset?0:Math.atan2(Math.sin(yaw-previousYaw),Math.cos(yaw-previousYaw))
  last=t;previousX=x;previousZ=z;previousYaw=yaw
  const stepping=!reset&&dt>0&&distance>.00001
  const measured=stepping?distance/dt:0
  const target=stepping?clamp(Math.max(measured*1.45,Math.min(speed*2.1,measured*2.2))):0
  pace=reset?0:pace+(target-pace)*(1-Math.exp(-dt*17))
  if(pace<.001)pace=0
  // Never sample only heel strikes at an exact multiple of a half-cycle.
  const length=running?step*1.85:step,duty=running?.39:.5
  if(stepping)cycle=(cycle+Math.min(.34,distance/(2*length*Math.max(.15,pace))))%1
  const phase=cycle*2*Math.PI,stride=Math.cos(phase)*pace,weight=Math.sin(phase)*pace
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(const f of feet){
   const progress=(cycle+(f.side===1?.5:0))%1
   const stance=progress<duty,arc=(progress-duty)/(1-duty)*Math.PI
   const strideLength=running?length*2*duty:length
   const planted=stepping&&stance
   f.x=width*f.side
   f.z=strideLength*pace*(stance?.5-progress/duty:-.5*Math.cos(arc))
   f.lift=stance?0:(running?.28:.26)*length*pace*Math.sin(arc)**2
   f.turn=0
   if(planted&&f.planted){
    const dx=f.wx-x,dz=f.wz-z
    const u=c*dx-s*dz,v=s*dx+c*dz
    if(Math.abs(u-f.x)<.075&&Math.abs(v-f.z)<.085){
     f.x=u;f.z=v
     f.turn=Math.atan2(Math.sin(f.heading-yaw),Math.cos(f.heading-yaw))
    }else f.planted=false
   }
   if(!planted||!f.planted){
    f.wx=x+c*f.x+s*f.z;f.wz=z-s*f.x+c*f.z;f.heading=yaw
   }
   f.planted=planted
  }
  if(!greet)greeting=-1
  else if(reset||greeting<0)greeting=t
  const age=greeting<0?5:t-greeting
  const hello=ease(age/.24)*(1-ease((age-1.18)/.45))
  const wave=hello*(.87+.13*Math.sin(12*age))
  const nod=age<.85?Math.sin(Math.PI*age/.85)**2:0
  aware=reset?Number(greet):aware+(Number(greet)-aware)*(1-Math.exp(-dt*9))
  const delay=.55*weight+.29*stride
  lag=reset?0:lag+(delay-Math.max(-1,Math.min(1,turn/Math.max(.01,dt)*.55))-lag)*(1-Math.exp(-dt*7))
  const beat=t+seed,idle=Math.sin(beat*2.38)
  const voice=speaking?clamp(.37+.47*Math.sin(beat*17)+.22*Math.sin(beat*29)):0
  const blink=1-ease((Math.abs((beat%period)-period*.5)-.039)/.064)
  const glance=Math.sin(beat*1.43)*(.5+.5*Math.cos(beat*.82))*(1-aware)
  const shift=-.035*weight+.009*idle*(1-pace)
  const airborne=running&&feet.every(f=>f.lift>.001)
  const drop=.023*stride*stride+.018*nod-(airborne?.055*pace:0)
  return {feet,shift,drop,weight,stride,blink,glance,aware,lag,nod,wave,idle,voice}
 }
}
