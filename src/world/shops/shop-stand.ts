// Every shop is a room you walk into. x runs along the back wall, z towards
// the open front where you come in. A stand is something solid; one with a
// label can be used from beside it, and `keeper` opens the shop's whole list.
export type Stand={id:string,label?:string,cost?:number,x:number,z:number,w:number,d:number}
export type Interior={name:string,keeper:string,x:number,z:number,stands:readonly Stand[]}
export const stand=(id:string,label:string|undefined,x:number,z:number,w:number,d:number,cost?:number):Stand=>({id,x,z,w,d,...(label?{label}:{}),...(cost===undefined?{}:{cost})})

// A counter and the floor behind it, back to the wall, belong to the keeper.
export const bar=(id:string,label:string,x:number,front:number,back:number,w:number,cost?:number)=>stand(id,label,x,(front+back)/2,w,(front-back)/2,cost)
