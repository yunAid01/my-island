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
