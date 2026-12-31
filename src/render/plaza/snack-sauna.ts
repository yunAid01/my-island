import * as T from 'three'
import {group,shape} from '../pets/toys.ts'

// Two treats of the warm rooms: iced rice punch in a bowl and a stone-baked egg.
const ease=T.MathUtils.smoothstep
const turned=(rows:readonly (readonly [number,number])[])=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),24)
export function sikhyeSnack(root:T.Group){
 const ball=new T.SphereGeometry(1,8,6)
 shape(root,turned([[0,-.04],[.07,-.04],[.075,-.02],[.13,.02],[.156,.075],[.15,.108],[.138,.106],[.142,.075],[.11,.025],[0,.01]]),0xe9b85c,0,0,0)
 const drink=group(root,0,.078,0)
 shape(drink,new T.CircleGeometry(.141,24).rotateX(-Math.PI/2),0xf1e0b4,0,0,0)
 for(let i=0;i<14;i++){const a=i*2.4,r=.115*Math.sqrt(i/14);shape(drink,ball,i%5?0xfffdf2:0xe8b98a,r*Math.cos(a),.003,r*Math.sin(a),.014,.006,.008).rotation.y=a}
 for(const [x,z] of [[.05,.03],[-.055,-.02]] as const)shape(drink,new T.BoxGeometry(),0xe6f6fb,x,.008,z,.055,.03,.05).rotation.y=x*9
 return (t:number)=>{const left=1-ease(t,1.46,2.08);drink.position.y=.03+.048*left;drink.scale.setScalar(.8+.2*left)}
}
export function eggSnack(root:T.Group){
 const shell=0xb27a50,part=(from:number,to:number,c:number,size:number)=>{
  const g=new T.SphereGeometry(1,18,14,0,Math.PI*2,from,to-from);g.rotateZ(Math.PI/2)
  return shape(root,g,c,0,0,0,.14*size,.104*size,.104*size)
 }
 // The tip goes in one bite; white and yolk show where it was.
 part(1.02,Math.PI,shell,1)
 const tip=part(0,1.02,shell,1),face=group(root,-.073,0,0)
 const disc=new T.CircleGeometry(1,20).rotateY(-Math.PI/2)
 shape(face,disc,0xf3dfc2,0,0,0,1,.088,.088);shape(face,disc,0xe9a63a,-.002,0,0,1,.05,.05)
 return (t:number)=>{tip.visible=t<1.53}
}
