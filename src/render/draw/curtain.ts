// A soft brown cover that hides the moment one place turns into another.
let veil:HTMLElement|undefined,busy=false
const cover=()=>{
 if(!veil){veil=document.createElement('div');veil.id='curtain';veil.style.cssText='position:fixed;inset:0;z-index:40;background:#3a2418;opacity:0;pointer-events:none;transition:opacity .26s ease';document.body.append(veil)}
 return veil
}
export const curtain={
 close(){void cover().offsetWidth;cover().style.opacity='1'},
 open(){cover().style.opacity='0'},
 /** Covers the picture, changes the place behind it, and shows it again. */
 through(change:()=>void){
  if(busy)return
  busy=true;this.close()
  setTimeout(()=>{busy=false;try{change()}finally{setTimeout(()=>this.open(),60)}},280)
 }
}
