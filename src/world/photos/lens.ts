// Where the camera on its tripod looks and what part of the screen is the photo.
export type Aim={yaw:number,pitch:number,view:number}
export const lensHeight=1.64,photoLong=960,photoShort=640
const least=18,most=66
const within=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
/** Yaw 0 looks towards +z, as people do. */
export function aimAt(from:{x:number,y:number,z:number},to:{x:number,y:number,z:number},view=44):Aim{
 const dx=to.x-from.x,dz=to.z-from.z
 return {yaw:Math.atan2(dx,dz),pitch:Math.atan2(to.y-from.y,Math.hypot(dx,dz)),view}
}
export const turnAim=(a:Aim,yaw:number,pitch:number):Aim=>({...a,yaw:Math.atan2(Math.sin(a.yaw+yaw),Math.cos(a.yaw+yaw)),pitch:within(a.pitch+pitch,-.62,.8)})
/** `by` above 1 brings things closer. */
export const zoomAim=(a:Aim,by:number):Aim=>({...a,view:within(a.view/by,least,most)})
export const direction=({yaw,pitch}:Aim)=>({x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:Math.cos(yaw)*Math.cos(pitch)})
/** The photo's frame on the screen, clear of the buttons under it. */
export function frameBox(width:number,height:number,tall:boolean){
 const below=height<500?66:132,room=height-below-14,ratio=tall?photoShort/photoLong:photoLong/photoShort
 const w=Math.min(width-20,room*ratio),h=w/ratio
 return {left:(width-w)/2,top:14+(room-h)/2,width:w,height:h}
}
/** Vertical angle of the whole screen, so that the frame itself shows `view` across its short side. */
export function screenAngle(view:number,height:number,box:{width:number,height:number}){
 const half=Math.tan(view*Math.PI/360)/Math.min(box.width,box.height)
 return Math.min(125,Math.atan(half*height)*360/Math.PI)
}
/** The stick says "away from me", which through this lens is wherever it looks. */
export function throughLens(input:{x:number,z:number},yaw:number){
 const s=Math.sin(yaw),c=Math.cos(yaw)
 return {x:-input.x*c-input.z*s,z:input.x*s-input.z*c}
}
