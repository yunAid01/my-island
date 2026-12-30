import * as T from 'three'

// Normals and colours lie between -1 and 1. Two bytes hold them far finer than a
// screen shows, at half the memory of a float, both in the page and on the graphics
// card. Only for a shape that is finished: writing to `array` later needs floats.
function shorts(from:Float32Array,to:Int16Array|Uint16Array,scale:number){
 for(let i=0;i<from.length;i++){const v=from[i]!*scale;to[i]=v>scale?scale:v<-scale?-scale:v+(v<0?-.5:.5)}
 return to
}
// The same bits as three's toHalfFloat for 0 to 8, rounded, in a tenth of the time.
const float=new Float32Array(1),bits=new Int32Array(float.buffer)
function halves(from:Float32Array){
 const to=new Uint16Array(from.length)
 for(let i=0;i<from.length;i++){float[0]=from[i]!;const b=bits[0]!+0x1000;to[i]=b<0x38800000?0:(b-0x38000000)>>13}
 return to
}
// Paint a little brighter than white needs a half float. Three's own getComponent
// would hand out the raw bits, and joining or unindexing such a shape loses the
// mark, so only a finished big model gets one.
export class HalfFloatPaint extends T.Float16BufferAttribute{
 override getComponent(i:number,k:number){return T.DataUtils.fromHalfFloat(this.array[i*this.itemSize+k]!)}
 override setComponent(i:number,k:number,v:number){this.array[i*this.itemSize+k]=T.DataUtils.toHalfFloat(v);return this}
}
const plain=(a?:T.BufferAttribute|T.InterleavedBufferAttribute):a is T.BufferAttribute=>
 a instanceof T.BufferAttribute&&a.array instanceof Float32Array&&a.usage===T.StaticDrawUsage
export function slimGeometry<G extends T.BufferGeometry>(g:G,big=false):G{
 const {normal,color}=g.attributes
 if(plain(normal))g.setAttribute('normal',new T.BufferAttribute(shorts(normal.array as Float32Array,new Int16Array(normal.array.length),32767),normal.itemSize,true))
 if(plain(color)){
  const tint=color.array as Float32Array
  let low=0,high=0;for(const v of tint){if(v<low)low=v;if(v>high)high=v}
  if(low===0&&high<=1)g.setAttribute('color',new T.BufferAttribute(shorts(tint,new Uint16Array(color.array.length),65535),color.itemSize,true))
  else if(big&&low===0&&high<8)g.setAttribute('color',new HalfFloatPaint(halves(tint),color.itemSize))
 }
 const index=g.index
 if(index?.array instanceof Uint32Array&&g.attributes.position!.count<=65535)g.setIndex(new T.BufferAttribute(new Uint16Array(index.array),1))
 return g
}
