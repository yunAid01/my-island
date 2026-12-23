import * as T from 'three'

// World-space billboards follow the monster root so head turns, wing strokes
// and hit reactions don't tilt or shear the readout. Only three non-empty
// states ever draw. Every island and field monster shares their materials.
const skins=new Map<number,T.SpriteMaterial>()
function skin(hp:number){
 const cached=skins.get(hp)
 if(cached)return cached
 const width=192,height=36,rgba=new Uint8Array(width*height*4)
 const tone=hp===3?0x42dc9d:hp===2?0xffbc44:0xff6165
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=i+.5,y=j+.5,k=4*(j*width+i)
  const edge=(v:number)=>Math.hypot(Math.max(Math.abs(x-96)-78,0),y-v)
  const d=edge(20)
  let c=d<9?0x614551:d<12?0x302335:d<15?0xfff6db:0x342338
  const alpha=d<17?255:edge(17)<17?100:0
  if(d<9){
   const section=Math.floor((x-9)/58)
   const u=(x-9)%58
   const gap=(section!==0&&u<2)||(section!==2&&u>=56)
   if(gap)c=0x302335
   else if(section<hp){
    c=tone
    if(y>24&&d<8)c=hp===3?0xacffcb:hp===2?0xffeb90:0xffbab0
   }
  }
  rgba[k]=c>>16;rgba[k+1]=(c>>8)&255;rgba[k+2]=c&255;rgba[k+3]=alpha
 }
 const map=new T.DataTexture(rgba,width,height)
 map.name='wild-health-'+hp
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 const material=new T.SpriteMaterial({map,depthWrite:false,toneMapped:false,fog:false})
 skins.set(hp,material)
 return material
}

const attached=new WeakMap<T.Group,ReturnType<typeof wildHealth>>()
export function healthOf(model:T.Group){return attached.get(model)}

export function wildHealth(model:T.Group,flying:boolean){
 const bar=new T.Sprite(skin(3))
 bar.name='wild-health'
 bar.scale.set(1.6,.3,1)
 bar.position.y=flying?1.73:2.31
 bar.visible=false
 model.add(bar)
 // The community uses a network clock while the local attack and loot
 // cooldowns run on session time. Never compare the two clocks directly.
 let time=0,recent=-Infinity
 const state={
  hp:3,
  sample(t:number,distance:number,playing:boolean){
   if(t<time)recent=-Infinity
   time=t
   bar.visible=playing&&model.visible&&state.hp>0&&(distance<=6||time<recent)
  },
  hit(power:number){
   state.hp=Math.max(0,state.hp-power)
   recent=time+3
   if(state.hp>0)bar.material=skin(state.hp)
   else bar.visible=false
   return state.hp
  },
  restore(){
   state.hp=3
   recent=-Infinity
   bar.material=skin(3)
   bar.visible=false
  }
 }
 attached.set(model,state)
 return state
}
