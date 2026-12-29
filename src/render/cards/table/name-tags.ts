import * as T from 'three'

export type Tagged={at:T.Vector3,yaw:number,tag:HTMLElement}
const corner=new T.Vector3()
// Everyone's name floats just above their head, and never over another name.
export function placeTags(shown:Iterable<Tagged>,camera:T.Camera,{width,height,top:roof,near,over}:{width:number,height:number,top:number,near:boolean,over:boolean}){
 const seats=[...shown],n=seats.length,taken:[number,number][]=[]
 for(const s of seats){
  // Seen from above there is no wall behind the heads, so names stand beside.
  const side=Math.abs(s.yaw)>.9,beside=near||side||!over?0:n===3||n===5?.74:.98
  corner.set(s.at.x+beside,near?n>1?1.1:1.5:side?1.42:over?.98:1.75,s.at.z).project(camera)
  // Someone out of view keeps a tag at that edge of the screen.
  const x=(corner.z>1?-corner.x:corner.x)*.5+.5,left=T.MathUtils.clamp(x*width,64,width-64)
  // On a phone the two ends of the table are named beside the look buttons.
  let top=near&&!over&&(x<0||x>1)?height*.46+82:T.MathUtils.clamp((.5-corner.y*.5)*height,roof+Math.max(46,s.tag.offsetHeight+5),height*.6)
  while(taken.some(([a,b])=>Math.abs(a-left)<92&&Math.abs(b-top)<42))top+=43
  s.tag.classList.toggle('edge',near&&(x<0||x>1))
  taken.push([left,top]);s.tag.style.left=left+'px';s.tag.style.top=top+'px'
 }
}
