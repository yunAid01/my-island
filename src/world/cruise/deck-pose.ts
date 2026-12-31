/** Somebody on foot aboard a cruise ship: place and heading in her own frame
 *  and which ship; -1 for the harbours, where the pose itself says it all. */
export type Deck=readonly [x:number,z:number,yaw:number,ship:number]
export const validDeck=(v:unknown):v is Deck=>Array.isArray(v)&&
 v.length===4&&v.every(Number.isFinite)&&Math.abs(v[0])<4.5&&Math.abs(v[1])<17&&Math.abs(v[2])<4&&[-1,0,1].includes(v[3])
