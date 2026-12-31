// The mat at the open edge of every room, drawn by src/render/draw/exit-runner.ts.
// It is the only place that offers the way out, and it carries you a step past the boards.
const half=1.06,back=.74,ahead=.1
export type MatSize={x:number,z:number}
const plain:MatSize={x:1,z:1}
/** `front` is the z of the room's open edge, `size` how far the mat is stretched. */
export const onDoormat=(front:number,x:number,z:number,size=plain)=>Math.abs(x)<=half*size.x&&z>=front-back*size.z
/** Floor that the mat adds: narrower than itself, so nobody stands on its rim. */
export const matFloor=(front:number,x:number,z:number,size=plain)=>onDoormat(front,x,z,size)&&Math.abs(x)<=half*size.x-.2&&z<=front+ahead
export const matEnd=(front:number)=>front+ahead
