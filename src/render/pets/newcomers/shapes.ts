import {ball,both,grow,curl,limb,melt,type Field,type Paint,type Piece} from '../../parts/soft-form.ts'
import {mix,patch} from '../../parts/soft-parts.ts'
import type {newcomers} from '../../../world/pets/pet-looks.ts'

// Three friends from the user's own drawing. The numbers of each face were read
// off the picture: x to the side, y up from the middle of the head, in head units.
export type Newcomer=typeof newcomers[number]
const ink=0x2b2328,milk=0xfffdf9,blue=0x6aaede,butter=0xfcecaa,pink=0xffabe2,tongue=0xffb6e6
type Spot=readonly [number,number]
type Shape={skull:Field,ears:Field,fur:number,eyeY:number,face:(on:On)=>Piece[],eyes:(on:On)=>Piece[],extra?:(head:Field)=>Piece[],innerEars?:Field,body:Field,tail:Field,tailColor:Paint}

/** The point of a head's skin straight ahead of (x, y). */
const facing=(skull:Field)=>Object.assign((x:number,y:number):[number,number,number]=>{
 let near=0,far=.8
 for(let i=0;i<18;i++){const z=(near+far)/2;if(skull(x,y,z)<0)near=z;else far=z}
 return [x,y,near]
},{skull})
type On=ReturnType<typeof facing>
// A pen line: ink a hair above the skin, cut cleanly along a smooth stroke with soft ends.
const pen=({skull}:On,points:readonly Spot[],r=.0125):Piece=>{
 const line:[number,number,number][]=[],n=points.length,at=(i:number)=>points[Math.max(0,Math.min(n-1,i))]!
 const bend=(a:number,b:number,c:number,d:number,t:number)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
 for(let i=0;i<n-1;i++)for(let k=0;k<4;k++){const [p,q]=[0,1].map(e=>bend(at(i-1)[e]!,at(i)[e]!,at(i+1)[e]!,at(i+2)[e]!,k/4)) as [number,number];line.push([p,q,0])}
 line.push([...at(n-1),0])
 const stroke=limb(line,line.map(()=>r))
 return {form:grow(skull,.008),within:(x,y,z)=>z>0?stroke(x,y,0):1,lip:.006,paint:ink,cell:.0125}
}
const pens=(on:On,points:readonly Spot[],r?:number)=>[pen(on,points,r),pen(on,points.map(([x,y])=>[-x,y] as const),r)]
/** A rosy cheek with the two short strokes across it, leaning the same way on both sides. */
const blush=(skull:Field,on:On,x:number,y:number,w:number,h:number,color:number):Piece[]=>[
 patch(skull,both(ball(x,y,on(x,y)[2],w,h,.14)),color,.007,.03),
 ...[-1,1].flatMap(s=>[-1,1].map(k=>pen(on,[[s*x+k*.021-.011,y-.021],[s*x+k*.021+.011,y+.023]],.0105)))
]
/** A low glossy dome that follows the curve of the face, with an even rim all round. */
const dome=(skull:Field,x:number,y:number,w:number,h:number,z:number):Field=>(a,b,c)=>skull(a,b,c)-.006-.026*Math.sqrt(Math.max(0,1-((Math.abs(a)-x)/w)**2-((b-y)/h)**2))-z
const eye=(skull:Field,on:On,x:number,y:number,w:number,h:number):Piece=>({form:dome(skull,x,y,w*1.04,h*1.04,0),within:both(ball(x,y,on(x,y)[2],w,h,.2)),lip:.012,paint:ink,cell:.018})
/** Light in the eye: `of` is the eye it lies on. */
const shine=(skull:Field,on:On,of:readonly [number,number,number,number],x:number,y:number,w:number,h:number,tilt=0):Piece=>({form:dome(skull,of[0],of[1],of[2]*1.04,of[3]*1.04,.003),within:ball(x,y,on(x,y)[2],w,h,.2,tilt),paint:0xffffff,cell:.014})
/** An open mouth: two little arches, and the tongue below them. */
const laugh=(skull:Field,on:On,y:number,w:number,drop:number):Piece[]=>[
 patch(skull,melt(.02,ball(0,y-.03,on(0,y)[2],w*.72,.032,.09),ball(0,y-drop*.58,on(0,y-drop*.5)[2],w*.56,drop*.44,.09)),tongue,.006,.018),
 pen(on,[[-w*1.25,y+.012],[-w*.82,y-.026],[-w*.3,y-.012],[0,y+.014],[w*.3,y-.012],[w*.82,y-.026],[w*1.25,y+.012]]),
 pen(on,[[-w*.74,y-.028],[-w*.62,y-drop*.68],[0,y-drop],[w*.62,y-drop*.68],[w*.74,y-.028]])
]
const round=(w:number,h:number,d:number)=>ball(0,0,0,w,h,d)
// The blue hood of 냥냥이 parts in the middle and falls to both temples.
const parting=(x:number,z:number)=>{
 // A soft middle peak that settles to the temples, then runs round to the nape.
 const front=.135+.1*Math.exp(-Math.abs(x)*5),back=Math.max(0,Math.min(1,.5-z*2.2)),turn=back*back*(3-2*back)
 return front+(.03-front)*turn
}
const nyangSkull=melt(.1,round(.565,.4,.45),both(ball(.26,-.1,.06,.28,.25,.32)))
const nyangEars=both(melt(.05,limb([[.325,.22,-.02],[.4,.44,-.03]],[.155,.056]),ball(.24,.26,-.02,.13,.09,.1)))
const tosilSkull=melt(.12,round(.54,.37,.44),both(ball(.24,-.06,.05,.28,.25,.31)))
const tosilEars=both(melt(.04,ball(.122,.56,-.03,.096,.285,.066,-.05),ball(.115,.34,-.03,.07,.1,.06)))
const mongsilSkull=melt(.12,round(.53,.38,.44),both(ball(.24,-.08,.05,.28,.25,.31)))
const mongsilEars=both(ball(.315,.325,-.01,.112,.108,.07,-.35))
const pear=(w:number,h=.3)=>melt(.14,ball(0,-.035,0,w,h-.035,w*.84),ball(0,.15,0,w*.93,.21,w*.8))

export const shapes:Record<Newcomer,Shape>={
 nyang:{skull:nyangSkull,ears:nyangEars,fur:milk,eyeY:-.055,
  eyes:on=>[eye(nyangSkull,on,.176,-.055,.1,.088),...[-1,1].flatMap(s=>[shine(nyangSkull,on,[.176,-.055,.1,.088],s*.176-.022,-.03,.036,.019,.3),shine(nyangSkull,on,[.176,-.055,.1,.088],s*.176+.036,-.088,.016,.011,.3)])],
  face:on=>[...pens(on,[[.19,.075],[.222,.064],[.243,.042]]),...blush(nyangSkull,on,.3,-.185,.076,.054,0xf7b3d3),...laugh(nyangSkull,on,-.158,.05,.112),pen(on,[[-.035,-.3],[0,-.304],[.035,-.294]])],
  extra:head=>[{form:(x,y,z)=>head(x,y,z)-.016,within:(x,y,z)=>(parting(x,z)-y)*.85,lip:.022,paint:(x,y)=>mix(blue,0x8cc6ec,Math.max(0,y-.2)*.9),cell:.03}],
  body:pear(.36),tail:curl([[0,-.06,.03],[0,0,-.09],[0,.11,-.15],[.02,.22,-.13]],[.05,.055,.055,.05]),tailColor:(_,y)=>mix(milk,blue,(y-.06)*14)},
 tosil:{skull:tosilSkull,ears:tosilEars,fur:butter,eyeY:.025,innerEars:both(ball(.128,.56,.03,.052,.215,.05,-.05)),
  eyes:on=>[eye(tosilSkull,on,.172,.025,.07,.077),...[-1,1].flatMap(s=>[shine(tosilSkull,on,[.172,.025,.07,.077],s*.172+.012,.052,.024,.022,.3),shine(tosilSkull,on,[.172,.025,.07,.077],s*.172-.006,-.024,.022,.009)])],
  face:on=>[...pens(on,[[.17,.196],[.235,.19],[.29,.15],[.325,.088]]),...blush(tosilSkull,on,.312,-.095,.08,.048,0xffbfe6),
   pen(on,[[-.075,-.068],[-.06,-.096],[-.03,-.1],[0,-.082],[.03,-.092],[.06,-.084],[.085,-.058]]),pen(on,[[-.026,-.108],[-.015,-.136],[.018,-.146],[.066,-.126]])],
  body:pear(.41),tail:ball(0,.02,-.03,.1,.1,.09),tailColor:0xfff6d2},
 mongsil:{skull:mongsilSkull,ears:mongsilEars,fur:milk,eyeY:.07,
  eyes:()=>[],
  face:on=>[...pens(on,[[.135,.06],[.17,.082],[.205,.082],[.24,.056]],.0125),...pens(on,[[.175,.182],[.212,.178],[.242,.152]]),...blush(mongsilSkull,on,.302,-.03,.082,.052,0xffb2e0),...laugh(mongsilSkull,on,-.056,.066,.13)],
  body:pear(.41),tail:ball(0,.02,-.025,.085,.085,.08),tailColor:milk}
}
const soft=(c:number):Paint=>(_,y)=>mix(c,0xf3e6dd,Math.max(0,-y-.12)*.6)
/** Under a closed cap the ears are folded away, or they would stick out through the cloth. */
export function headPieces(id:Newcomer,covered:boolean):Piece[]{
 const s=shapes[id],on=facing(s.skull),head=covered?s.skull:melt(.035,s.skull,s.ears)
 return [{form:head,paint:soft(s.fur),cell:.032},...(s.innerEars&&!covered?[patch(head,s.innerEars,pink,.008,.026)]:[]),...s.extra?.(head)??[],...s.face(on)]
}
/** Modelled around the middle of the eye, so a blink closes it in place. */
export const eyePieces=(id:Newcomer):Piece[]=>{const s=shapes[id],on=facing(s.skull);return s.eyes(on).map(p=>({...p,form:(x,y,z)=>p.form(x,y+s.eyeY,z),within:p.within&&((x,y,z)=>p.within!(x,y+s.eyeY,z))}))}
export const bodyPieces=(id:Newcomer):Piece[]=>[{form:shapes[id].body,paint:soft(shapes[id].fur),cell:.045}]
export const tailPieces=(id:Newcomer):Piece[]=>[{form:shapes[id].tail,paint:shapes[id].tailColor,cell:.03}]
export const armPieces=(id:Newcomer):Piece[]=>[{form:limb([[0,.02,0],[0,-.1,.012],[0,-.195,.03]],[.078,.083,.08]),paint:shapes[id].fur,cell:.032}]
export const footPieces=(id:Newcomer):Piece[]=>[{form:melt(.05,ball(0,-.052,.022,.066,.051,.084),limb([[0,-.04,0],[0,.09,-.01]],[.05,.055])),paint:soft(shapes[id].fur),cell:.028}]
