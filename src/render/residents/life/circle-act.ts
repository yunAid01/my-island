import type {neighborModel} from '../visual/neighbor-model.ts'
type Rig=ReturnType<typeof neighborModel>
const {sin,abs,max,floor}=Math
type Arms=readonly [rx:number,rz:number,lx:number,lz:number]
// What the arms do for every gesture among friends: right forward, right out, left forward, left out.
const arms:Record<string,(k:number)=>Arms>={
 wave:k=>[-.1,-2+.3*sin(k*9),.05,.16],
 dance:k=>[-.5-.7*sin(k*5),-.75,-.5+.7*sin(k*5),.75],
 clap:k=>[-1.25,.18+.2*sin(k*9),-1.25,-.18-.2*sin(k*9)],
 cheer:k=>[-.2,-2.35-.2*sin(k*8),-.2,2.35+.2*sin(k*8)],
 pose:k=>floor(k/2.3)%2?[-.2,-2.2,-.7,.55]:[-.7,-.55,-.2,2.2],
 point:k=>[-1.5+.05*sin(k*3),-.12,.05,.16],
 giggle:k=>[-1.75+.06*sin(k*11),.42,-.25,.2],
 stretch:k=>[-.1,-2.7+.12*sin(k*2.2),-.1,2.7+.12*sin(k*2.2)],
 splash:k=>[-1.05+.3*sin(k*7),-.25,-1.05-.3*sin(k*7),.25],
 soak:k=>[-.35,-.75+.05*sin(k*1.4),-.35,.75-.05*sin(k*1.4)],
 talk:k=>[-.55-.3*sin(k*3.7),-.3-.12*sin(k*2.3),-.4+.3*sin(k*2.9),.26]
}
type Held={time:number,gain:number,at:[number,number,number,number]}
const held=new WeakMap<object,Held>()
/** Lays a gesture over the usual stance. Arms glide from one gesture to the next. */
export function circleAct(rig:Rig,kind:string|undefined,t:number,i:number){
 const right=rig.rightHand.parent!.rotation,left=rig.leftHand.parent!.rotation,to=kind?arms[kind]?.(t+i*1.7):undefined
 let mine=held.get(rig)
 if(!to&&!mine?.gain)return
 if(!mine||t<mine.time||t-mine.time>1)held.set(rig,mine={time:t,gain:0,at:[right.x,right.z,left.x,left.z]})
 const dt=t-mine.time,follow=1-Math.exp(-dt*11);mine.time=t
 mine.gain+=((to?1:0)-mine.gain)*(1-Math.exp(-dt*8));if(!to&&mine.gain<.02){mine.gain=0;return}
 if(to)to.forEach((v,k)=>{mine.at[k]!+=(v-mine.at[k]!)*follow})
 const g=mine.gain,[rx,rz,lx,lz]=mine.at,k=t+i*1.7
 right.x+=(rx-right.x)*g;right.z+=(rz-right.z)*g;left.x+=(lx-left.x)*g;left.z+=(lz-left.z)*g
 if(kind==='dance'){rig.body.position.y+=g*.09*abs(sin(k*5));rig.body.rotation.y+=g*.34*sin(k*2.5);rig.body.rotation.z+=g*.07*sin(k*5);rig.head.rotation.z-=g*.1*sin(k*5)}
 else if(kind==='cheer')rig.body.position.y+=g*.14*max(0,sin(k*6))
 else if(kind==='clap'){rig.body.rotation.z+=g*.05*sin(k*4.5);rig.head.rotation.x+=g*.06*abs(sin(k*4.5))}
 else if(kind==='giggle'){rig.body.position.y+=g*.02*abs(sin(k*11));rig.head.rotation.x+=g*(.12+.05*sin(k*11))}
 else if(kind==='pose')rig.head.rotation.z+=g*(floor(k/2.3)%2?.16:-.16)
 else if(kind==='point')rig.head.rotation.x-=g*.12
 else if(kind==='soak'){rig.head.rotation.x-=g*(.12+.04*sin(k*1.4));rig.head.rotation.z+=g*.07*sin(k*.7)}
}
