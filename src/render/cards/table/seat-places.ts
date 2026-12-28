// Where friends sit around the table and how far to turn to look at them. The
// player is at +z; two to three sit across, the outer two at the table's ends.
export type SeatPlace={x:number,z:number,yaw:number,scale:number}
export function seatPlace(i:number,n:number,half:number):SeatPlace{
 const wide=half>2,k=i-(n-1)/2,end=n>3&&(i===0||i===n-1)
 if(end){const s=Math.sign(k);return {x:s*(half+.98),z:wide?-.5:-.62,yaw:-s*1.16,scale:wide?.84:.76}}
 const inner=n>3?n-2:n,j=k,gap=wide?inner===3?1.95:inner===2&&n>3?2.05:2.3:inner===3?1.02:n>3?1.42:1.62
 return {x:j*gap,z:-2.08+(inner===3&&!j?-.16:.09*Math.abs(j)),yaw:-j*(inner>1?.3:0),scale:wide?inner===3&&n>3?.8:.84:inner===3?.56:n>1?.7:.84}
}
// A turn of the head that brings a seat to the middle of the view.
export const turnTo=(p:{x:number,z:number},eye:{x:number,z:number})=>-Math.atan2(p.x-eye.x,eye.z-p.z)
export const mostTurn=(places:readonly {x:number,z:number}[],eye:{x:number,z:number})=>places.reduce((m,p)=>Math.max(m,Math.abs(turnTo(p,eye))),0)
