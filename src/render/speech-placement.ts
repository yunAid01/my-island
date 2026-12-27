import * as T from 'three'
export type SpeechPlacement={node:HTMLElement,tail:string,transform:string}
// One layout path for player chat and overheard resident sentences. Player
// messages reserve their rectangles first; a resident bubble yields to them.
export function speechPlacement(){
 const point=new T.Vector3()
 return (b:SpeechPlacement,head:T.Object3D,camera:T.Camera,occupied:DOMRect[])=>{
  const n=b.node;head.getWorldPosition(point);point.y+=.99;point.project(camera)
  if(Math.abs(point.x)>1||Math.abs(point.y)>1||Math.abs(point.z)>1){if(!n.hidden)n.hidden=true;return}
  if(n.hidden)n.hidden=false
  const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2,w=n.offsetWidth,h=n.offsetHeight
  const left=Math.max(8,Math.min(innerWidth-w-8,x-w/2)),ideal=Math.max(8,y-h-12)
  const slots=[ideal,...occupied.flatMap(r=>[r.top-h-16,r.bottom+16])]
  const top=slots.sort((a,b)=>Math.abs(a-ideal)-Math.abs(b-ideal)).find(t=>t>=8&&t+h<=innerHeight-8&&occupied.every(r=>left>=r.right+6||left+w+6<=r.left||t>=r.bottom+16||t+h+16<=r.top))
  if(top===undefined){if(!n.hidden)n.hidden=true;return}
  const tail=Math.min(w-18,Math.max(18,x-left))+'px'
  if(b.tail!==tail){b.tail=tail;n.style.setProperty('--tail',tail)}
  const transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)'
  if(b.transform!==transform){b.transform=transform;n.style.transform=transform}
  occupied.push(new DOMRect(left,top,w,h))
 }
}
