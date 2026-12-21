import * as T from 'three'

const inverse=new T.Quaternion(),angle=new T.Euler(0,0,0,'YXZ')
const carry=new T.Quaternion(),aim=new T.Quaternion()
const {smoothstep,lerp}=T.MathUtils

// Called once over the fresh walking / carrying pose. The grip stays on the
// mitten; solve its rotation in actor space so the shoulder can follow through.
export function weaponMotion(body:T.Group,head:T.Group,arms:T.Group[],legs:T.Group[],
 grip:T.Group,tool:'sword'|'spear',age:number){
 if(!(age>0&&age<.78))return
 const right=arms[0]!,left=arms[1]!,long=tool==='spear'
 const blend=smoothstep(age,0,.115)*(1-smoothstep(age,.406,.78))
 const extend=smoothstep(age,.128,.255)*(1-smoothstep(age,.295,.492))
 const sweep=smoothstep(age,.137,.343)
 const push=long?extend:sweep
 const drive=long?extend:smoothstep(age,.136,.272)*(1-smoothstep(age,.28,.485))
 carry.copy(body.quaternion).multiply(right.quaternion).multiply(grip.quaternion)

 // Rotate the upper body over the hips. Counter-rotate each hip to keep the
 // soles planted; the stride solver can then articulate the knees independently.
 const lean=lerp(body.rotation.x,-.061+.191*drive,blend)
 const twist=lerp(body.rotation.y,long?-.47+.79*push:-.39+.98*push,blend)
 body.rotation.set(lean,twist,lerp(body.rotation.z,long?.042-.094*drive:.087-.15*push,blend))
 body.position.set(lerp(body.position.x,.043*(2*push-1),blend),
  lerp(body.position.y,-.04-.036*drive,blend),
  lerp(body.position.z,-.081+.147*drive-.4*Math.sin(lean),blend))
 inverse.copy(body.quaternion).invert()
 legs.forEach((leg,i)=>{
  leg.position.set(i?.18:-.18,.4,0).sub(body.position).applyQuaternion(inverse)
  leg.quaternion.copy(inverse)
 })
 head.rotation.y=lerp(head.rotation.y,-.89*twist,blend)
 head.rotation.x=lerp(head.rotation.x,-.202-.63*lean+.062*drive,blend)
 head.rotation.z=lerp(head.rotation.z,-.67*body.rotation.z,blend)
 right.rotation.x=lerp(right.rotation.x,long?-.91-.62*push:-1.63+.54*push,blend)
 right.rotation.z=lerp(right.rotation.z,long?-.66+.164*push:-1.24+1.27*push,blend)
 left.rotation.x=lerp(left.rotation.x,-1.19+1.47*push,blend)
 left.rotation.z=lerp(left.rotation.z,.44+.48*drive,blend)

 // Both weapons meet the centre line at monster contact, 255 ms after input.
 // The sword continues across the body. The spear drops its point into line,
 // pauses at full reach, then recoils along the direction of the thrust.
 if(long)angle.set(-.084+.041*extend,.066+.112*extend,-.46+.69*extend)
 else angle.set(-.551+.85*sweep,-1.24+2.57*sweep,-.31+.82*sweep)
 carry.slerp(aim.setFromEuler(angle),blend)
 grip.quaternion.copy(right.quaternion).invert().multiply(inverse).multiply(carry)
}
