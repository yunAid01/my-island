// Icon sheets come with the later part of the download, so the island does not
// wait for them. The frames stand in place at once; the picture fills them in.
export function latePicture(selector:string,sheet:()=>Promise<string>){
 const fill=async()=>{
  const style=document.createElement('style')
  style.textContent=selector+'{background-image:url("'+await sheet()+'")}'
  document.head.append(style)
 }
 // One more try: a dropped line must not leave the shop without pictures.
 return fill().catch(()=>new Promise(ok=>setTimeout(ok,3000)).then(fill)).catch(()=>{})
}
