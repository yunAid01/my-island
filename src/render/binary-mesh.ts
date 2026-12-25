import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'

/** Decode base64 into a Uint8Array without per-byte iterator or callback allocations. */
export function decodeBase64(encoded:string){
 const raw=atob(encoded)
 const bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes
}

/** Decode and inflate a zlib-compressed base64 mesh payload. */
export function decodeZlib(encoded:string){
 return unzlibSync(decodeBase64(encoded))
}

/** Create a DataView over a Uint8Array slice. */
export function byteView(bytes:Uint8Array){
 return new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
}

/** Read a little-endian Uint16 index array from a DataView. */
export function readUint16Array(view:DataView,offset:number,count:number){
 const out=new Uint16Array(count)
 for(let i=0;i<count;i++)out[i]=view.getUint16(offset+i*2,true)
 return out
}

/** Map quantized [0..254] vertex bytes to [-1..1] Float32 coordinates. */
export function unpackSignedBytes(bytes:Uint8Array,start:number,length:number){
 const out=new Float32Array(length)
 for(let i=0;i<length;i++)out[i]=bytes[start+i]!/127-1
 return out
}

/** Decode an indexed mesh. '~' marks the column-difference form of tools/atelier/pack.py. */
export function decodeMesh(encoded:string){
 if(encoded[0]!=='~')return decodeZlib(encoded)
 return decodeMeshColumns(decodeZlib(encoded.slice(1)))
}
export function decodeMeshColumns(packed:Uint8Array){
 const view=byteView(packed)
 const count=view.getUint16(0,true),size=view.getUint32(2,true),at=7+3*view.getUint8(6)
 const bytes=new Uint8Array(at+10*count+2*size),out=byteView(bytes)
 bytes.set(packed.subarray(0,at))
 let from=at
 for(let c=0;c<3;c++,from+=2*count)for(let i=0,last=0;i<count;i++){
  const w=packed[from+i]!|packed[from+count+i]!<<8
  last+=w>>>1^-(w&1)
  out.setInt16(at+10*i+2*c,last,true)
 }
 for(let c=6;c<9;c++,from+=count)for(let i=0,last=0;i<count;i++){
  last+=packed[from+i]!
  bytes[at+10*i+c]=last
 }
 for(let i=0;i<count;i++)bytes[at+10*i+9]=packed[from+i]!
 from+=count
 for(let i=0,fresh=0;i<size;i++){
  const x=fresh-(packed[from+i]!|packed[from+size+i]!<<8)&0xffff
  if(x===fresh)fresh++
  out.setUint16(at+10*count+2*i,x,true)
 }
 return bytes
}
