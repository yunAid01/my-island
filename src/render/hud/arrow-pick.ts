// Which item an arrow key leads to, worked out from where things are seen.
export type Box={left:number,top:number,width:number,height:number}
const span=(a:number,size:number,b:number,other:number)=>Math.max(0,b-a-size,a-b-other)
// The closest item in the pressed direction, preferring one straight ahead.
// `loose` also takes one far off to the side, when nothing else lies that way.
export function neighbour(from:Box,others:readonly Box[],dx:number,dz:number,loose=false){
 const x=from.left+from.width/2,y=from.top+from.height/2
 let best=-1,score=Infinity
 others.forEach((b,i)=>{
  const u=b.left+b.width/2-x,v=b.top+b.height/2-y,ahead=u*dx+v*dz
  if(ahead<8)return
  const across=span(from.left,from.width,b.left,b.width),down=span(from.top,from.height,b.top,b.height)
  const [gap,aside]=dx?[across,down]:[down,across]
  if(!loose&&aside>gap*1.5+24)return
  const s=gap+ahead*.2+aside*2.6+(Math.abs(u*dz)+Math.abs(v*dx))*.25
  if(s<score){score=s;best=i}
 })
 return best
}
/** The item closest to where another one used to be, after a page was drawn anew. */
export function nearest(from:Box,others:readonly Box[]){
 let best=-1,least=Infinity
 others.forEach((b,i)=>{
  const far=Math.hypot(b.left+b.width/2-from.left-from.width/2,b.top+b.height/2-from.top-from.height/2)
  if(far<least){least=far;best=i}
 })
 return best
}
