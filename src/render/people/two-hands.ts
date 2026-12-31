import * as T from 'three'
import {palmSocket} from './player-arm-fit.ts'

const down=new T.Vector3(0,-1,0),line=new T.Vector3()
/** Points an arm of fixed length at `target`, moving the shoulder only for what is out of reach. */
export function reachFor(arm:T.Object3D,target:T.Vector3,weight=1){
 line.subVectors(target,arm.position)
 const spare=line.length()+palmSocket
 line.normalize()
 const turn=aim.setFromUnitVectors(down,line)
 arm.quaternion.slerp(turn,weight)
 arm.position.addScaledVector(line,spare*weight)
}
const aim=new T.Quaternion()
const right=new T.Vector3(),left=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),basis=new T.Matrix4()
/** Carries a long pole in front of the body, clear of the chest and the bag: the right hand low, the left one further along it. */
export function carryAcross(arms:readonly [T.Object3D,T.Object3D|undefined],grip:T.Object3D,t:number,swing:number,waving:boolean){
 const [near,far]=arms,breath=.008*Math.sin(3*t)
 right.set(-.31,.575+breath-.05*swing,.43+.05*swing)
 left.set(.24,.69+breath+.03*swing,.46+.03*swing)
 reachFor(near,right)
 if(far&&!waving)reachFor(far,left)
 z.subVectors(left,right).normalize()
 x.crossVectors(y.set(0,1,0),z).normalize();y.crossVectors(z,x)
 grip.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z)).premultiply(turned.copy(near.quaternion).invert())
}
const turned=new T.Quaternion()
