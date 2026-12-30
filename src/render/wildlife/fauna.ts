import * as T from 'three'
import {decodeBase64,unpackSignedBytes} from '../atelier/binary-mesh.ts'
import {faunaData} from './fauna-data.ts'

export type Fauna=keyof typeof faunaData
export function isFauna(name:string):name is Fauna{
 return Object.hasOwn(faunaData,name)
}
const meshes=new Map<Fauna,T.BufferGeometry>()

// One byte for vertex count, then xyz triples and an indexed triangle list.
export function fauna(kind:Fauna){
 const existing=meshes.get(kind)
 if(existing)return existing
 const bytes=decodeBase64(faunaData[kind])
 const count=bytes[0]!,end=1+count*3
 const points=unpackSignedBytes(bytes,1,count*3)
 const mesh=new T.BufferGeometry()
 mesh.name=kind==='primaryLeft'?'wing':kind
 mesh.setAttribute('position',new T.BufferAttribute(points,3))
 mesh.setIndex(new T.BufferAttribute(bytes.subarray(end),1))
 mesh.computeVertexNormals()
 meshes.set(kind,mesh)
 return mesh
}
