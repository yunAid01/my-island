import type * as T from 'three'
export function pickPortrait(players:readonly {root:T.Group}[],rect:DOMRect,lens:T.Camera,e:MouseEvent){
 let best=Infinity,picked=-1
 players.forEach(({root},i)=>{
  if(!root.visible)return
  const point=root.position.clone()
  point.y+=1.18
  const top=point.clone();top.y+=1
  point.project(lens);top.project(lens)
  const dist=Math.hypot((point.x+1)*rect.width/2+rect.left-e.clientX,(1-point.y)*rect.height/2+rect.top-e.clientY)
  if(dist<best&&dist<Math.max(22,Math.abs(top.y-point.y)*rect.height*.63)){
   best=dist;picked=i
  }
 })
 return picked
}
