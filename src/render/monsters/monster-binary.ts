import {byteView,decodeZlib} from '../atelier/binary-mesh.ts'
import {monsterPacked} from './monster-data.ts'

// The small grouped source is inflated lazily; each original mould retains
// its byte-level quantized coordinates and triangle ordering.
let data:Uint8Array|undefined
export function decodeMonster(index:number){
 const packed=data??=decodeZlib(monsterPacked),view=byteView(packed),count=packed[0]!
 const header=1+6*index,n=view.getUint16(header,true),size=view.getUint32(header+2,true)
 let totalV=0,beforeV=0,beforeI=0
 for(let i=0;i<count;i++){
  const vertices=view.getUint16(1+6*i,true)
  totalV+=vertices
  if(i<index){beforeV+=vertices;beforeI+=view.getUint32(3+6*i,true)}
 }
 const start=1+6*count,end=2+3*n,bytes=new Uint8Array(end+2*size),out=byteView(bytes)
 out.setUint16(0,n,true)
 for(let c=0;c<3;c++)for(let i=0,last=0;i<n;i++){
  last=(last+packed[start+c*totalV+beforeV+i]!)&255
  bytes[2+3*i+c]=last
 }
 const at=start+3*totalV+2*beforeI
 for(let i=0,last=0;i<size;i++){
  last=(last+(packed[at+i]!|packed[at+size+i]!<<8))&65535
  out.setUint16(end+2*i,last,true)
 }
 return bytes
}
