import * as T from 'three'
import type {Style} from '../../world/monsters/roster.ts'

// World-space billboards follow the monster root so head turns, wing strokes
// and hit reactions do not tilt or shear the readout. Cache each max/current
// pair so enemies with identical health reuse the same material.
const skins=new Map<string,T.SpriteMaterial>()
function skin(hp:number,maxHp:number){
 const key=maxHp+'/'+hp,cached=skins.get(key)
 if(cached)return cached
 const width=192,height=36,rgba=new Uint8Array(width*height*4)
 const full=hp===maxHp,weak=hp<=maxHp/3
 const tone=full?0x42dc9d:weak?0xff6165:0xffbc44
 // A long bar is marked every few points, or the marks would fill it.
 const parts=maxHp>12?Math.round(maxHp/4):maxHp,per=maxHp/parts
 const sectionWidth=174/parts,gapWidth=maxHp===3?2:1.5
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=i+.5,y=j+.5,k=4*(j*width+i)
  const edge=(v:number)=>Math.hypot(Math.max(Math.abs(x-96)-78,0),y-v)
  const d=edge(20)
  let c=d<9?0x614551:d<12?0x302335:d<15?0xfff6db:0x342338
  const alpha=d<17?255:edge(17)<17?100:0
  if(d<9){
   const section=Math.min(parts-1,Math.floor((x-9)/sectionWidth))
   const u=(x-9)%sectionWidth
   const gap=(section!==0&&u<gapWidth)||(section!==parts-1&&u>=sectionWidth-gapWidth)
   if(gap)c=0x302335
   else if(maxHp>12?(x-9)/sectionWidth*per<hp:section<hp){
    c=tone
    if(y>24&&d<8)c=full?0xacffcb:weak?0xffbab0:0xffeb90
   }
  }
  rgba[k]=c>>16;rgba[k+1]=(c>>8)&255;rgba[k+2]=c&255;rgba[k+3]=alpha
 }
 const map=new T.DataTexture(rgba,width,height)
 map.name='wild-health-'+maxHp+'-'+hp
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 const material=new T.SpriteMaterial({map,depthWrite:false,toneMapped:false,fog:false})
 skins.set(key,material)
 return material
}

const attached=new WeakMap<T.Group,ReturnType<typeof wildHealth>>()
export function healthOf(model:T.Group){return attached.get(model)}

/** What kind of fighter it is: which slot it stands on, how it attacks and whether it is too large to flinch. */
export type Nature={slot:number,style:Style,flies:boolean,boss:boolean,stout:boolean}
export function wildHealth(model:T.Group,flying:boolean,maxHp=3,reach=0,worth=maxHp,nature?:Nature){
 const bar=new T.Sprite(skin(maxHp,maxHp))
 bar.name='wild-health'
 bar.scale.set(1.6,.3,1)
 bar.position.y=flying?1.73:2.31
 bar.visible=false
 model.add(bar)
 // The community uses a network clock while the local attack and loot
 // cooldowns run on session time. Never compare the two clocks directly.
 let time=0,recent=-Infinity
 const state={
  hp:maxHp,maxHp,reach,worth,nature,
  /** Which life this is. A new one starts somewhere else on the island. */
  life:0,
  sample(t:number,distance:number,playing:boolean){
   if(t<time)recent=-Infinity
   time=t
   bar.visible=playing&&model.visible&&state.hp>0&&(distance<=6||time<recent)
  },
  hit(power:number){
   state.hp=Math.max(0,state.hp-power)
   recent=time+3
   if(state.hp>0)bar.material=skin(state.hp,maxHp)
   else bar.visible=false
   return state.hp
  },
  sync(hp:number){if(hp===state.hp||!Number.isInteger(hp)||hp<0||hp>maxHp)return;state.hp=hp;recent=time+3;if(hp)bar.material=skin(hp,maxHp);else bar.visible=false},
  restore(){
   state.hp=maxHp;state.life++
   recent=-Infinity
   bar.material=skin(maxHp,maxHp)
   bar.visible=false
  }
 }
 attached.set(model,state)
 return state
}
