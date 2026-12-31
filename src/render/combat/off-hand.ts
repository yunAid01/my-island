import * as T from 'three'
const down=new T.Vector3(0,-1,0),to=new T.Vector3(),at=new T.Vector3(),turn=new T.Quaternion(),wide=new T.Quaternion(),palm=.291,give=.25,slack=.03
const middle=new T.Quaternion().setFromEuler(new T.Euler(-1.32,0,.9)),inward=.14
/** From the free shoulder to the nearest place on the shaft that still leaves room for the first mitten. */
const reach=(shoulder:T.Vector3,hand:T.Vector3,along:T.Vector3,ahead:number)=>{
 to.copy(hand).sub(shoulder);const foot=-to.dot(along),side=to.lengthSq()-foot*foot
 // A shaft that passes close to the shoulder is taken an arm's length further along.
 const near=T.MathUtils.clamp(foot+Math.sqrt(Math.max(0,palm*palm-side)),Math.min(.2,ahead),ahead)
 return to.addScaledVector(along,near)
}
/** Brings the first mitten in front of the chest just far enough for the other one to reach the shaft as well. */
export function drawIn(first:T.Group,other:T.Group,along:T.Vector3,ahead:number,blend=1){
 const far=(k:number)=>{turn.slerpQuaternions(wide,middle,k);at.set(0,-palm,0).applyQuaternion(turn).add(first.position);at.x+=inward*k;return reach(other.position,at,along,ahead).length()}
 wide.copy(first.quaternion);if(far(0)<=palm+give-slack)return
 let low=0,high=1;for(let i=0;i<6;i++){const k=(low+high)/2;if(far(k)<=palm+give-slack)high=k;else low=k}
 first.quaternion.slerpQuaternions(wide,middle,high*blend);first.position.x+=inward*high*blend
}
/** The free mitten closes around a shaft held by the other one, up to `ahead` metres along it. The arm turns
 *  there, and the shoulder gives a little when the arm is too short, so that the mitten really touches. */
export function offHand(arm:T.Group,hand:T.Vector3,along:T.Vector3,ahead:number,blend=1){
 reach(arm.position,hand,along,ahead)
 const far=to.length(),gap=T.MathUtils.clamp(far-palm,-.12,give);to.divideScalar(far||1)
 arm.quaternion.slerp(turn.setFromUnitVectors(down,to),blend);arm.position.addScaledVector(to,gap*blend)
}
