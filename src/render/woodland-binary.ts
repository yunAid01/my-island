import {byteView,decodeZlib} from './binary-mesh.ts'

// Preserve the exact original vertex rows and triangle indices.
// '~' marks the lossless column-delta form produced by tools/atelier/pack.py.
export function decodeWoodland(encoded:string){
 if(encoded[0]!=='~')return decodeZlib(encoded)
 const packed=decodeZlib(encoded.slice(1)),view=byteView(packed)
 const n=view.getUint16(0,true),end=2+9*n,indexCount=(packed.length-end)/2
 const bytes=new Uint8Array(packed.length),out=byteView(bytes)
 out.setUint16(0,n,true)
 let from=2
 for(let c=0;c<3;c++,from+=2*n)for(let i=0,last=0;i<n;i++){
  last=(last+(packed[from+i]!|packed[from+n+i]!<<8))&65535
  out.setUint16(2+9*i+2*c,last,true)
 }
 for(let c=6;c<9;c++,from+=n)for(let i=0,last=0;i<n;i++){
  last=(last+packed[from+i]!)&255
  bytes[2+9*i+c]=last
 }
 for(let i=0,last=0;i<indexCount;i++){
  last=(last+(packed[from+i]!|packed[from+indexCount+i]!<<8))&65535
  out.setUint16(end+2*i,last,true)
 }
 return bytes
}
