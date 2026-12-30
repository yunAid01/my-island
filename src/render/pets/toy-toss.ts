import * as T from 'three'

/** Wind up and let go at .42 s: overhand for a ball, across the body for a disc. */
export function tossArm(body:T.Object3D,arm:T.Object3D,age:number,flat:boolean){
 const back=Math.sin(Math.PI/2*Math.min(1,age/.3)),go=T.MathUtils.smoothstep(age,.3,.46),rest=1-T.MathUtils.smoothstep(age,.62,.9)
 if(flat)arm.rotation.set(-1.35*back*rest,(-1.1*back+2.1*go)*rest,.3)
 else arm.rotation.x=(-2.9*back+1.75*go)*rest
 body.rotation.y+=(flat?-.4:-.25)*(back-1.6*go)*rest
 body.rotation.x+=.16*go*rest
 return arm
}
