import {propPhoto} from '../prop-photo.ts'

// The two ways into decorating, placed first under the building tab.
export function decorEntries(host:HTMLElement,yard:()=>void,village:()=>void){
 const entry=(id:string,photo:'bloom'|'fir',label:string,show:()=>void)=>{
  const button=document.createElement('button')
  button.id=id
  button.innerHTML=propPhoto(photo)+label
  button.onclick=()=>{host.closest('dialog')?.close();show()}
  return button
 }
 host.querySelector('h3')!.after(entry('openYard','bloom','마당 꾸미기',yard),entry('openDecor','fir','마을 꾸미기',village))
}
