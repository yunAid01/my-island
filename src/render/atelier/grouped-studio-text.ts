import {byteView,decodeZlib} from './binary-mesh.ts'

// Preserve the existing public base64-string contract. The compressed
// source is inflated once, and each small studio record restored on demand.
export function groupedText(encoded:string,kind:'ring'|'fauna'){
 let packed:Uint8Array|undefined
 const cache=new Map<number,string>()
 return (start:number,end:number)=>{
  const ready=cache.get(start)
  if(ready!==undefined)return ready
  const bytes=(packed??=decodeZlib(encoded)).subarray(start,end)
  const raw=new Uint8Array(bytes.length),view=byteView(raw)
  if(kind==='ring'){
   const n=bytes.length/6
   for(let c=0;c<3;c++)for(let i=0,last=0;i<n;i++){
    last=(last+(bytes[c*2*n+i]!|bytes[(2*c+1)*n+i]!<<8))&65535
    view.setUint16(6*i+2*c,last,true)
   }
  }else{
   const n=bytes[0]!,top=1+3*n
   raw[0]=n
   for(let c=0;c<3;c++)for(let i=0,last=0;i<n;i++){
    last=(last+bytes[1+c*n+i]!)&255;raw[1+3*i+c]=last
   }
   for(let i=top,last=0;i<bytes.length;i++){last=(last+bytes[i]!)&255;raw[i]=last}
  }
  let text=''
  for(const byte of raw)text+=String.fromCharCode(byte)
  const result=btoa(text);cache.set(start,result)
  return result
 }
}
