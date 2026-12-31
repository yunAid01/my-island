import { fetchSheet,sheet } from '../../icons/sheets.ts'
import { toolShortcut } from '../../../world/wardrobe/bag.ts'
import type { Settlement } from '../../../world/land/settlement.ts'
export function journalControls(modal:HTMLDialogElement,study:{opened:()=>boolean},ocean:{opened:()=>boolean},inventory:()=>Settlement,bagKeys:()=>boolean){
 modal.setAttribute('aria-labelledby','bagOwner')
 fetchSheet('bag');modal.style.setProperty('--bag-sprites',sheet('bag'))
 modal.onpointerdown=e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
 }
 modal.onkeydown=e=>{
  // Keep input in the dialog, including Space, Enter and the game's hotkeys.
  e.stopPropagation()
  if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(study.opened()&&e.code==='Escape'){
   e.preventDefault();modal.querySelector<HTMLButtonElement>('#studyBack')?.click();return
  }
  if(ocean.opened()&&e.code==='Escape'){
   e.preventDefault()
   modal.querySelector<HTMLButtonElement>('#oceanExit')?.click()
   return
  }
  if(e.target instanceof HTMLInputElement){
   if(e.code!=='Escape')return
   if(e.target.value){
    e.preventDefault()
    e.target.value=''
    e.target.dispatchEvent(new Event('input'))
    return
   }
  }
  if(e.code==='Escape'||e.code==='KeyB'){
   e.preventDefault()
   modal.close()
  }else if(bagKeys()){
   const id=toolShortcut(e.key,inventory())
   if(id!==undefined){
    e.preventDefault()
    modal.querySelector<HTMLButtonElement>('[data-tool="'+id+'"]')?.click()
   }
  }
 }
}
