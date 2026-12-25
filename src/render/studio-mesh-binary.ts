import {decodeZlib} from './binary-mesh.ts'

// Integer coordinate deltas: the original signed millimetres and topology
// (whose indices are nonnegative and below 32768) are reconstructed exactly.
export function unpackWords(text:string){
 const bytes=decodeZlib(text),n=bytes.length/2,words:number[]=[]
 for(let i=0,last=0;i<n;i++){
  last=(last+(bytes[i]!|bytes[n+i]!<<8))&65535
  words.push(last<<16>>16)
 }
 return words
}

// Each resident retains identical part headers and interleaved point bytes.
export function unpackResident(packed:Uint8Array){
 const raw=new Uint8Array(packed.length)
 for(let at=0;at<packed.length;){
  const n=packed[at]!*packed[at+1]!,start=at+3
  raw.set(packed.subarray(at,start),at)
  for(let c=0;c<3;c++)for(let i=0,last=0;i<n;i++){
   last=(last+packed[start+c*n+i]!)&255
   raw[start+3*i+c]=last
  }
  at=start+3*n
 }
 return raw
}

export function createResidentDecoder(encoded:string){
 let bytes:Uint8Array|undefined
 return (range:readonly [number,number])=>unpackResident((bytes??=decodeZlib(encoded)).subarray(...range))
}
