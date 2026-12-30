import {joiner} from '../parts/house-kit.ts'

// The sill supports the overhang. Keep the inner edge under the visitor's
// feet, with the stitched arrow just beyond them, facing out of the room.
function runner(edge:number,cloth:number){
 const k=joiner(524),thread=0xffedbe
 k.box(0x684131,0,-.082,.14,2.18,.16,.53)
 k.box(0xb77846,0,-.055,.403,2.09,.055,.025)
 k.box(edge,0,.019,-.2,2.12,.045,1.08)
 k.box(cloth,0,.047,-.2,2.01,.024,.976)
 for(const side of [-1,1]){
  for(let i=0;i<3;i++)k.box(thread,side*(.72+i*.086),.062,-.2,.034,.009,.945)
  k.box(thread,side*.14,.065,-.084,.39,.012,.067,{ry:side*.67})
 }
 const mesh=k.bake('exit-runner')
 mesh.castShadow=false
 return mesh
}

const saved=new Map<number,ReturnType<typeof runner>>()
export function exitRunner(front:number,edge=0x6a263b,cloth=0xb54355){
 const key=edge*0x1000000+cloth
 let base=saved.get(key)
 if(!base){base=runner(edge,cloth);saved.set(key,base)}
 const mat=base.clone()
 mat.position.z=front
 return mat
}
