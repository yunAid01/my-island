import type {supperPanel} from './panel.ts'
import type {Region} from '../../world/land/terrain.ts'

// The main notebook, clues and original finale stay usable while the story loads.
export function supperBook(...args:Parameters<typeof supperPanel>){
 const [panel]=args
 let book:ReturnType<typeof supperPanel>|undefined
 let make:typeof supperPanel|undefined
 const get=()=>book??=make?.(...args)
 const tab=panel.querySelector<HTMLButtonElement>('[data-island=supper]')!
 const chart=panel.querySelector<HTMLButtonElement>('[data-island=chart]')!
 tab.onclick=()=>get()?.open()
 chart.onclick=()=>get()?.open('chart')
 const pages=panel.querySelector<HTMLElement>('.pages')!
 const loaded=import('./panel.ts').then(({supperPanel})=>{
  make=supperPanel
  tab.disabled=chart.disabled=false
  chart.textContent='메인 퀘스트 · 제0해역'
  tab.textContent='섬 퀘스트 · 관계도'
 },()=>{chart.remove();tab.textContent='이야기를 불러오지 못했어. 다시 접속해 줘.'})
 return {
  link(id:Region,key?:string){
   const slot=document.createElement('div')
   pages.append(slot)
   if(make)get()?.link(slot,id,key)
   else void loaded.then(()=>{if(slot.isConnected)get()?.link(slot,id,key)})
  },
  ready:()=>get()?.ready()??false,
  atTree:()=>get()?.open('home',true),
  reset:()=>book?.reset()
 }
}
