/** How far to slide the picture so an open panel leaves the character in view, in pixels. */
export type Box={left:number,right:number,top:number,bottom:number}
export function figureSlide(w:number,h:number,panels:readonly Box[]){
 // The walking lens keeps the character here, with a little air round it.
 const half=Math.max(.2*h,.1*w)*1.05,left=w/2-half,right=w/2+half,top=.38*h,feet=.66*h
 let x=0,y=0
 for(const p of panels){
  if(p.right<=left||p.left>=right||p.bottom<=top||p.top>=feet)continue
  // Beside the panel on a wide picture, above it on a tall one.
  if(w>h&&p.left>.3*w)x=Math.max(x,Math.min(.3*w,right-p.left))
  else y=Math.max(y,Math.min(.24*h,feet-p.top))
 }
 return {x,y}
}
