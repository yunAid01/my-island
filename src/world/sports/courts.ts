// Three courts on the open lawn of the hill, east of the park. World metres;
// inside a court u runs along it and v across, both from the middle. `turn` is
// how far that frame is turned on the map; the gate faces north or south.
export type Sport='tennis'|'hoops'|'futsal'
export type Court={id:Sport,name:string,x:number,z:number,w:number,d:number,turn:number,gate:1|-1,gateX:number}
const south=-Math.PI/2

export const courts:Readonly<Record<Sport,Court>>={
 tennis:{id:'tennis',name:'테니스장',x:26.2,z:-116.4,w:10,d:7.8,turn:south,gate:1,gateX:-5.2},
 hoops:{id:'hoops',name:'농구장',x:43,z:-116.4,w:10,d:7.8,turn:south,gate:1,gateX:-4.6},
 futsal:{id:'futsal',name:'풋살장',x:41.6,z:-96.7,w:9.2,d:5.9,turn:0,gate:-1,gateX:0}
}
export const sports=['tennis','hoops','futsal'] as const satisfies readonly Sport[]
/** Court metres to the map and back; directions turn the same way. */
export const onMap=(c:Court,u:number,v:number)=>c.turn?{x:c.x-v,z:c.z+u}:{x:c.x+u,z:c.z+v}
export const local=(c:Court,p:{x:number,z:number})=>c.turn?{u:p.z-c.z,v:c.x-p.x}:{u:p.x-c.x,v:p.z-c.z}
export const courtHalf=(c:Court)=>c.turn?{x:c.d,z:c.w}:{x:c.w,z:c.d}
const list=sports.map(id=>courts[id])
export const gateHalf=1.15,fenceInset=.12
/** The road the gates open onto, and how far its brick reaches to each side. */
export const courtRoad={z:-104.5,half:1.3} as const
// Lines and frames, in court metres from the middle.
export const tennis={long:7.9,wide:3.9,box:4.2,single:3.05,net:.7,post:4.25} as const
export const hoops={long:8.9,wide:6.2,rim:7.8,high:2.75,ring:.3,board:8.17,pole:9.35,arc:4.9} as const
export const futsal={long:8.25,wide:5.2,goal:1.5,high:1.55,depth:.62} as const
/** The keeper of the score sits up here, the players' bench beside it. */
export const courtBench={u:-3.4,half:.95} as const
const benchLine=(c:Court)=>-c.gate*(c.d-.5)
/** In court metres, facing the play. */
export const benchAt=(c:Court)=>({u:courtBench.u,v:benchLine(c),yaw:c.gate>0?0:Math.PI})
const inside=(c:Court,x:number,z:number,grow:number)=>{const h=courtHalf(c);return Math.abs(x-c.x)<h.x+grow&&Math.abs(z-c.z)<h.z+grow}

export function courtAt(x:number,z:number,grow=0):Court|undefined{
 return list.find(c=>inside(c,x,z,grow))
}
// Fence, net, poles, goals and benches; the gate and the whole floor stay open.
export function courtBlocked(x:number,z:number){
 if(x<18||x>51.2||z<-127||z>-90.2)return false
 const c=courtAt(x,z,.2)
 if(!c)return false
 const {u,v}=local(c,{x,z}),rim=Math.min(c.d-Math.abs(v),c.w-Math.abs(u))-fenceInset
 if(rim<.22&&!((z-c.z)*c.gate>courtHalf(c).z-.6&&Math.abs(x-c.x-c.gateX)<gateHalf-.2))return true
 if(Math.abs(u-courtBench.u)<courtBench.half+.2&&Math.abs(v-benchLine(c))<.45)return true
 if(c.id==='tennis')return Math.abs(u)<.24&&Math.abs(v)<tennis.post+.15
 if(c.id==='hoops')return Math.hypot(Math.abs(u)-hoops.pole,v)<.34
 return Math.abs(u)>futsal.long-.1&&Math.abs(v)<futsal.goal+.22
}
/** Ground kept free of ornaments, beds and trees: the courts and their aprons. */
export const courtReserved=(x:number,z:number,margin=0)=>x>17-margin&&x<52+margin&&z>-127-margin&&z<-89+margin&&
 list.some(c=>inside(c,x,z,.3+margin)||
  Math.abs(x-c.x-c.gateX)<gateHalf+margin&&(z-c.z)*c.gate>0&&Math.abs(z-c.z)<Math.abs(courtRoad.z-c.z)+margin)
