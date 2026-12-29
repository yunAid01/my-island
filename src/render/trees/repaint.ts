import * as T from 'three'
// New leaves on the same tree. The bark stays, and every leaf keeps its own
// place between the darkest and the lightest one.
export function repaint(g:T.BufferGeometry,low:number,high:number){
 const c=g.getAttribute('color'),part=g.getAttribute('plantPart'),a=new T.Color(low),b=new T.Color(high),at=new T.Color()
 const light=(i:number)=>.5*c.getX(i)+c.getY(i)+.2*c.getZ(i)
 const leaves:number[]=[]
 for(let i=0;i<c.count;i++)if(part.getX(i)===1||part.getX(i)===2)leaves.push(i)
 const tones=leaves.map(light).sort((p,q)=>p-q),least=tones[Math.floor(tones.length*.02)]!,most=tones[Math.floor(tones.length*.98)]!
 for(const i of leaves){
  const t=T.MathUtils.clamp((light(i)-least)/(most-least||1),0,1)
  at.lerpColors(a,b,t);c.setXYZ(i,at.r,at.g,at.b)
 }
 return g
}
