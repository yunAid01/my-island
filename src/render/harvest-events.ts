type Event='flower'|'mushroom'|'sale'|'fish'|'wood'|'craft'
type Listener=(kind:Event,count:number)=>void
let listener:Listener|undefined
export function onHarvest(fn:Listener){
 listener=fn
 return ()=>{if(listener===fn)listener=undefined}
}
export function harvested(kind:Event,count=1){listener?.(kind,count)}
