// Supplied product art follows after the island has started. Until then, or if
// it cannot arrive, the card keeps its dyed swatch.
export async function productPicture(id:string,host:HTMLElement){
 const icons=await import('./icons.ts').then(m=>m.designerIcons,()=>undefined)
 if(!icons?.[id]||host.firstChild)return
 const art=new Image();art.alt='';art.src=icons[id];host.replaceChildren(art)
}
