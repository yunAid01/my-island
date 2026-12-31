// One moment of a harbour guide cat, as offsets from standing still. Lengths are
// in the loaf's own units (about one metre), angles in radians, front is +z.
export type Paw={x:number,y:number,z:number,rx:number,rz:number,len:number,up:number}
export type Toy='bubble'|'butterfly'|'tuft'|'acorn'
export type Pose={
 /** Whole cat: height above the ground, forward shift, roll onto the side, turn. */
 air:number,ahead:number,roll:number,spin:number,
 /** The loaf over planted paws: nose down (+), lean, look aside, hinge along z, squash. */
 nose:number,lean:number,look:number,seat:number,squash:number,
 /** How far the soft underside may flatten into the ground. */
 soft:number,
 ear:number,tailX:number,tailY:number,tailZ:number,shut:number,
 /** Paws stepping on the spot, 0 to 1. */
 trot:number,
 /** Left front, right front, left rear, right rear. `up` ties a paw to the leaning loaf. */
 paws:[Paw,Paw,Paw,Paw],
 toy:{kind:Toy|undefined,x:number,y:number,z:number,size:number}
}
const paw=():Paw=>({x:0,y:0,z:0,rx:0,rz:0,len:0,up:0})
export const still=():Pose=>({air:0,ahead:0,roll:0,spin:0,nose:0,lean:0,look:0,seat:0,squash:0,soft:0,ear:0,
 tailX:0,tailY:0,tailZ:0,shut:0,trot:0,paws:[paw(),paw(),paw(),paw()],toy:{kind:undefined,x:0,y:0,z:0,size:0}})

const plain=['air','ahead','roll','spin','nose','lean','look','seat','squash','soft','ear','tailX','tailY','tailZ','shut','trot'] as const
const limb=['x','y','z','rx','rz','len','up'] as const
/** Fades a pose towards standing still; a toy stays where it is and shrinks. */
export function fade(p:Pose,w:number){
 // Whole turns look the same, so a half finished one goes back the short way.
 p.spin=Math.atan2(Math.sin(p.spin),Math.cos(p.spin))
 for(const k of plain)p[k]*=w
 for(const q of p.paws)for(const k of limb)q[k]*=w
 p.toy.size*=w
 return p
}
