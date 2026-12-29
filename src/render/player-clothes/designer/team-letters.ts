import {sliced} from './t1-mark.ts'

// Plain block letters drawn from strokes, leaning forward a little. They are our
// own lettering, not copies of the teams' logos. A stroke is x0,y0,x1,y1 in a
// letter one unit tall.
const w=.56,m=w/2,left=[0,0,0,1],right=[w,0,w,1],top=[0,1,w,1],middle=[0,.5,w,.5],bottom=[0,0,w,0]
const glyphs:Record<string,number[][]>={
 G:[left,top,bottom,[w,0,w,.45],[m,.45,w,.45]],E:[left,top,[0,.5,.8*w,.5],bottom],N:[left,right,[0,1,w,0]],
 H:[left,right,middle],L:[left,bottom],D:[left,[0,1,.6*w,1],[.6*w,1,w,.72],[w,.72,w,.28],[w,.28,.6*w,0],[.6*w,0,0,0]],
 K:[left,[.05,.45,w,1],[.28*w,.62,w,0]],T:[top,[m,0,m,1]],S:[top,[0,.5,0,1],middle,[w,0,w,.5],bottom],
 B:[left,[0,1,.82*w,1],[.82*w,.5,.82*w,1],middle,[w,0,w,.5],bottom],F:[left,top,[0,.5,.8*w,.5]],
 X:[[0,0,w,1],[0,1,w,0]],R:[left,top,middle,[w,.5,w,1],[.4*w,.5,w,0]],O:[left,right,top,bottom]
}
const thick=.21,gap=.36,lean=.2
/** Letters as flat faces, centred, one unit wide over all (drafted in thousandths). */
export function lettering(word:string){
 const step=w+gap,span=word.length*step-gap+thick+lean,r=thick/2
 return sliced([...word].flatMap((c,i)=>glyphs[c]!.map(([x0,y0,x1,y1])=>{
  const length=Math.hypot(x1!-x0!,y1!-y0!),u=(x1!-x0!)/length*r,v=(y1!-y0!)/length*r
  const corner=(x:number,y:number)=>[(x+i*step+lean*y+r-span/2)/span*1000,(y-.5)/span*1000] as const
  return [corner(x0!-u-v,y0!-v+u),corner(x0!-u+v,y0!-v-u),corner(x1!+u+v,y1!+v-u),corner(x1!+u-v,y1!+v+u)]
 })))
}
