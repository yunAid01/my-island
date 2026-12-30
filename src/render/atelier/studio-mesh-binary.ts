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
