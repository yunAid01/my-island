import type {supperPanel} from './panel.ts'
import type {Region} from '../../world/terrain.ts'

// The main notebook, clues and original finale stay usable while the story loads.
export function supperBook(...args:Parameters<typeof supperPanel>){
 const [panel]=args
 let book:ReturnType<typeof supperPanel>|undefined
 const tab=document.createElement('button')
 tab.dataset.island='supper'
 tab.disabled=true
 tab.textContent='여덟 번째 밥그릇 · 펼치는 중'
 tab.onclick=()=>book?.open()
 const chart=document.createElement('button')
 chart.dataset.island='chart'
 chart.disabled=true
 chart.textContent='제0해역 · 펼치는 중'
 chart.onclick=()=>book?.open('chart')
 panel.querySelector('.tabs')!.append(chart,tab)
 const pages=panel.querySelector<HTMLElement>('.pages')!
 const loaded=import('./panel.ts').then(({supperPanel})=>{
  book=supperPanel(...args)
  tab.disabled=chart.disabled=false
  chart.textContent='메인 퀘스트 · 제0해역'
  tab.textContent='여덟 번째 밥그릇 · 관계도'
 },()=>{chart.remove();tab.textContent='이야기를 불러오지 못했어. 다시 접속해 줘.'})
 return {
  link(id:Region,key?:string){
   const slot=document.createElement('div')
   pages.append(slot)
   if(book)book.link(slot,id,key)
   else void loaded.then(()=>{if(slot.isConnected)book?.link(slot,id,key)})
  },
  ready:()=>book?.ready()??false,
  atTree:()=>book?.open('home',true),
  reset:()=>book?.reset()
 }
}
