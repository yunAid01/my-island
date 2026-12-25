// A small painted texture.
import * as T from 'three'

export function image(size:number,pixel:(x:number,y:number)=>readonly [number,number,number,number]){
 const data=new Uint8Array(size*size*4)
 for(let i=0;i<size*size;i++)data.set(pixel((i%size+.5)/size*2-1,(Math.floor(i/size)+.5)/size*2-1).map(Math.round),4*i)
 const map=new T.DataTexture(data,size,size)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
