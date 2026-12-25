// Every picture in the menus is a photograph of a model, taken by
// tools/tool-icon-studio.mjs, so no page mixes drawn and modelled art.
export const menuPhotos=[
 'tools','satchel','fish','wave','leave','play','mapBtn','openAtlas','openIsleMap','portGuide','zoom','residents','chatToggle','switch',
 'score','quick','use','friends','help','openPost','graphicsQuality','hudMore','build','farm','shop','coin','logs','carrot','flower','mushroom',
 'magnet','mallet','pouch','rice','worm','star','medal','basket','chair','swing','sled','bounce','bubbles','dance','twirl','disco','stage',
 'rod','axe','apple','tangerine','peach','face','barbecue','coffee','furniture','park','bug0','bug1','bug2','bug3','bug4','bug5','bike','motorbike','car','tank','dragon'
] as const
export type MenuPhoto=typeof menuPhotos[number]
const last=menuPhotos.length-1
// Where a picture sits in the strip, as the custom property the shared rule reads.
export const photoAt=(name:MenuPhoto)=>(menuPhotos.indexOf(name)/last*100).toFixed(3)+'%'
export const menuPhoto=(name:MenuPhoto)=>
 '<svg class="menuPhoto" viewBox="0 0 48 48" aria-hidden="true" style="--at:'+photoAt(name)+'"></svg>'
// For pictures painted by a stylesheet, on a ::before of the same proportions.
export const photoFill='background:var(--menuPhotos) var(--at,0%) 0/'+menuPhotos.length*100+'% 100% no-repeat'
// The purse and every price tag.
export const coin='var(--coinPhoto,none)',logs='var(--logsPhoto,none)'
let asked=false
// The strip follows the start of the game with the rooms that open later.
export function developMenuPhotos(){
 if(asked||typeof document==='undefined')return
 asked=true
 const style=document.createElement('style')
 style.textContent='svg.menuPhoto{'+photoFill+'}'
 document.head.append(style)
 import('./menu-atlas.ts').then(({menuAtlas,coinPhoto,logsPhoto})=>{
  style.textContent+=':root{--menuPhotos:url("'+menuAtlas+'");--coinPhoto:url("'+coinPhoto+'");--logsPhoto:url("'+logsPhoto+'")}'
 }).catch(()=>{asked=false})
}
