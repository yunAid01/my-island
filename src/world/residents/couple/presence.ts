// The four who are also played live here as neighbours only while they are not
// playing. When one signs in, the neighbour waves and slips away; after the
// player leaves it waits a moment, so that a short reconnection shows nothing.
const fade=.9,grace=20
export function understudies(){
 const size=[1,1,1,1],left=[-1,-1,-1,-1]
 let playing=new Set<number>(),last=NaN
 return {
  tick(roles:readonly (number|undefined)[],t:number){
   const dt=Number.isNaN(last)?Infinity:Math.max(0,t-last),before=playing
   last=t;playing=new Set(roles.filter(r=>r!==undefined))
   for(let r=0;r<4;r++){
    if(before.has(r)&&!playing.has(r))left[r]=t
    const here=!playing.has(r)&&(left[r]!<0||t-left[r]!>grace)
    size[r]=Math.max(0,Math.min(1,size[r]!+(here?dt:-dt)/fade))
   }
  },
  // 1 is a whole neighbour, 0 nobody; talking and visiting need all of one.
  size:(role:number)=>size[role]??1,
  // The actual couple avatar takes over instantly, so a reconnect cannot
  // show both the live player and the same-face resident during fade-out.
  avatarSize:(role:number)=>playing.has(role)?0:size[role]??1,
  home:(role:number)=>!playing.has(role)&&(size[role]??1)===1
 }
}
export type Understudies=ReturnType<typeof understudies>
