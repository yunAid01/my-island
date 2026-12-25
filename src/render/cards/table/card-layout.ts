// Where cards rest on the shared 3D table. Table top is y=0, the player sits
// at +z and the others across at -z. Everything here is plain arithmetic.
export const cardSize={w:.62,h:.868,thick:.011}
export type Spot={x:number,z:number,y?:number,turn?:number,size?:number,up?:boolean}
export type Room={half:number}
export const roomFor=(aspect:number):Room=>({half:aspect<.95?1.32:2.3})
// A tidy block of rows, centred, that never spreads past the cloth.
export function rows(n:number,room:Room,{z=0,size=1,gap=.07,width=room.half*2,depth=.5}:{z?:number,size?:number,gap?:number,width?:number,depth?:number}={}):Spot[]{
 const w=cardSize.w*size+gap,per=Math.max(1,Math.floor((width+gap)/w)),lines=Math.ceil(n/per)
 return Array.from({length:n},(_,i)=>{
  const line=Math.floor(i/per),inLine=line===lines-1?n-per*(lines-1):per
  return {x:(i%per-(inLine-1)/2)*w,z:z+(line-(lines-1)/2)*(cardSize.h*size*depth*2+gap),size,up:true}
 })
}
// Overlapped so every corner index still reads, as sets are laid down in play.
export function spread(n:number,x:number,z:number,size:number,step=.3,limit=Infinity):Spot[]{
 const s=Math.min(step*size,n>1?limit/(n-1):Infinity)
 return Array.from({length:n},(_,i)=>({x:x+(i-(n-1)/2)*s,z,size,up:true,y:i*cardSize.thick*.9*size}))
}
// Thrown cards never land perfectly square; the same card always lands alike.
export function loose(key:string,amount=.16){
 let h=2166136261
 for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619)
 return ((h>>>0)%1000/999-.5)*2*amount
}
export function pile(n:number,x:number,z:number,size=1):Spot[]{
 return Array.from({length:n},(_,i)=>({x:x+loose('x'+i,.04),z:z+loose('z'+i,.04),turn:loose('t'+i,.3),y:i*cardSize.thick*size,size}))
}
// A hand held in front of the eye. Coordinates are in card heights, with the
// origin at the middle of the front row; rows appear only when a finger could
// no longer hit a single card.
export type Held={x:number,y:number,depth:number,tilt:number}
export function heldFan(n:number,width:number,reach:number):{cards:Held[],rows:number}{
 const w=cardSize.w/cardSize.h,free=Math.max(0,width-w)
 const count=n<2?1:Math.min(3,Math.max(1,Math.ceil((n-1)*reach/Math.max(free,.01)-1e-9))),per=Math.ceil(n/count)
 const cards=Array.from({length:n},(_,i)=>{
  const row=Math.floor(i/per),size=Math.min(per,n-row*per),k=i%per-(size-1)/2
  const step=size<2?0:Math.min(w*.8,free/(size-1)),u=size<2?0:k/((size-1)/2),bend=Math.min(1,size/8)
  return {x:k*step,y:(count-1-row)*.46-.05*u*u*bend,depth:i,tilt:-u*.1*bend}
 })
 return {cards,rows:count}
}
