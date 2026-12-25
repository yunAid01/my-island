// Small pictures of the garments.
import * as T from 'three'
import {clothes} from '../../world/player-clothes.ts'
import type {SeasonOutfit} from '../../world/season-clothes.ts'
import {outfitSample} from '../player-clothes.ts'
import {tailored} from '../tailoring.ts'
import {daylight} from '../daylight.ts'
import {previewStage} from '../preview-stage.ts'

// Small pictures of the real garments, sewn one or two a frame as they are needed.
export function samples(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.34,1.34,1.42,-1.26,.05,16),form=new T.Group()
 daylight(scene,256)
 camera.position.set(0,2.3,6);camera.lookAt(0,1.2,0)
 scene.add(form);form.rotation.y=-.38
 tailored(form,'cheeks',0xf4e3c8,0,1.39,0,.97,.97,.97)
 const crown=tailored(form,'cap',0xf4e3c8,0,1.93,-.04,1.6,.5,1.44)
 const stage=previewStage(192,192),done=new Map<number,HTMLCanvasElement>()
 let queue:[number,HTMLElement][]=[],frame=0
 function sew(){
  frame=0
  const from=performance.now()
  while(queue.length&&performance.now()-from<9){
   const [i,host]=queue.shift()!
   let picture=done.get(i)
   if(!picture){
    const sample=outfitSample(i),band=(clothes[i] as SeasonOutfit).hat?.startsWith('tiara')
    crown.scale.set(band?1.3:1.6,.5,band?1.18:1.44)
    form.add(...sample.pieces);stage.render(scene,camera);form.remove(...sample.pieces);sample.dispose()
    done.set(i,picture=stage.snapshot(144))
   }
   host.replaceChildren(picture)
  }
  if(queue.length)frame=requestAnimationFrame(sew)
 }
 return (list:[number,HTMLElement][])=>{queue=list.filter(([,host])=>!host.firstChild);if(!frame&&queue.length)frame=requestAnimationFrame(sew)}
}
