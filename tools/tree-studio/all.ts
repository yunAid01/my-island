import * as T from 'three'
import {palmTree} from '../../src/render/trees/palm.ts'
import {woodGeometry} from '../../src/render/trees/woods.ts'
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,shadowSide:T.BackSide})
export function row(){
 const out:{name:string,object:T.Object3D,x:number,z?:number}[]=[];let x=-28
 for(const k of ['maple','birch','willow','pine'] as const)out.push({name:k,object:new T.Mesh(woodGeometry(k),paint),x:(x+=9.4)})
 out.push({name:'palm',object:new T.Mesh(palmTree(true),paint),x:x+8.4})
 return out
}
