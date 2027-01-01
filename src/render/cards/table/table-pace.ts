// How finely a table is drawn on this device. Judged by the pictures that
// really reached the screen: one long wait, such as the first picture, says
// nothing about the rest of the evening.
export const paces=[{sharp:1,shade:1},{sharp:.78,shade:2},{sharp:.6,shade:4}] as const
const enough=1/42,look=45
export function tablePace(){
 let level=0,last=0,slow=0,before=0,settled=false
 const gaps:number[]=[]
 return {
  now:()=>paces[level]!,level:()=>level,
  // True when the table has to be drawn at another size from here on.
  seen(now:number){
   const gap=now-last;last=now
   if(settled||gap<=0||gap>.5)return false
   gaps.push(gap);if(gaps.length<look)return false
   const usual=gaps.sort((a,b)=>a-b)[look>>1]!;gaps.length=0
   // A smaller picture that came no sooner was given up for nothing: the
   // screen itself is the slow part, as with a battery saver.
   if(before&&usual>before*.9){level--;before=0;settled=true;return true}
   before=0
   slow=usual>enough?slow+1:0
   if(slow<2||level===paces.length-1)return false
   slow=0;level++;before=usual;return true
  }
 }
}
