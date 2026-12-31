// Picture sheets that many rules share, under one name each. They come in after
// the start; until then the frames stand empty in their right size.
const sheets={
 tools:async()=>(await import('./tool-atlas.ts')).toolAtlas,
 bag:async()=>(await import('./bag-atlas.ts')).bagAtlas
}
const asked=new Set<string>(),nameOf=(id:string)=>'--sheet-'+id
export const sheet=(id:keyof typeof sheets)=>'var('+nameOf(id)+')'
export function fetchSheet(id:keyof typeof sheets){
 if(asked.has(id))return
 asked.add(id)
 const fill=async()=>document.documentElement.style.setProperty(nameOf(id),'url("'+await sheets[id]()+'")')
 // One more try, as with every late picture.
 void fill().catch(()=>new Promise(ok=>setTimeout(ok,3000)).then(fill)).catch(()=>{})
}
