// Brushes shared by every deck.
export const cell={w:200,h:280,columns:10,size:2048}
export type Ctx=CanvasRenderingContext2D
export const font=(px:number)=>px+'px Jua,ui-rounded,"Apple SD Gothic Neo","Malgun Gothic",sans-serif'
export function round(c:Ctx,x:number,y:number,w:number,h:number,r:number){c.beginPath();c.roundRect(x,y,w,h,r)}
export function text(c:Ctx,s:string,x:number,y:number,px:number,ink:string,align:CanvasTextAlign='center'){
 c.font=font(px);c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
export function mirrored(c:Ctx,draw:()=>void){draw();c.save();c.translate(cell.w,cell.h);c.rotate(Math.PI);draw();c.restore()}
export function stock(c:Ctx,top='#fffdf6',low='#f8edd6'){
 const g=c.createLinearGradient(0,0,cell.w*.5,cell.h);g.addColorStop(0,top);g.addColorStop(1,low)
 c.fillStyle=g;c.fillRect(0,0,cell.w,cell.h)
}
// Fit a drawing into a box, standing on its lower edge.
export function stand(c:Ctx,art:CanvasImageSource&{width:number,height:number},x:number,y:number,w:number,h:number){
 const k=Math.min(w/art.width,h/art.height),u=art.width*k,v=art.height*k
 c.drawImage(art,x+(w-u)/2,y+h-v,u,v)
}
export type Art=CanvasImageSource&{width:number,height:number}
const spade='M0-15C5-7 14-3 14 5C14 12 5 13 2 8L5 16H-5L-2 8C-5 13-14 12-14 5C-14-3-5-7 0-15Z'
const heart='M0 15C-7 7-15 2-15-6C-15-14-4-16 0-8C4-16 15-14 15-6C15 2 7 7 0 15Z'
const diamond='M0-16Q5-6 12 0Q5 6 0 16Q-5 6-12 0Q-5-6 0-16Z'
const club='M0-15A7 7 0 0 1 6-3A7 7 0 1 1 3 9L5 16H-5L-3 9A7 7 0 1 1-6-3A7 7 0 0 1 0-15Z'
const star='M0-15L4.4-5 15-4.5 6.8 2.3 9.5 13 0 7-9.5 13-6.8 2.3-15-4.5-4.4-5Z'
export const pipPath={S:spade,H:heart,D:diamond,C:club,J:star}
// Drawn suits look the same on every phone; font glyphs do not.
export function pip(c:Ctx,suit:keyof typeof pipPath,x:number,y:number,size:number,ink:string,turn=0){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(size/32,size/32);c.fillStyle=ink;c.fill(new Path2D(pipPath[suit]));c.restore()
}
