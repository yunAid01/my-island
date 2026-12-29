import {menuPhotos,photoAt,type MenuPhoto} from './collectible-photo.ts'

// Every picture in the menus is a photograph of a model from the one shared
// strip, so no page mixes drawn and modelled art.
export {menuPhotos,photoAt,type MenuPhoto}
// Insects and vehicles close the list and fill whole cards, so they have a
// second strip with twice the detail.
const large=menuPhotos.slice(menuPhotos.indexOf('bug0'))
export function menuPhoto(name:MenuPhoto){
 const i=large.indexOf(name)
 return '<svg class="menuPhoto'+(i<0?'':' largePhoto')+'" viewBox="0 0 48 48" aria-hidden="true" style="--at:'+(i<0?photoAt(name):i*100/(large.length-1)+'%')+'"></svg>'
}
// For pictures painted by a stylesheet, on a ::before of the same proportions.
export const photoFill='background:var(--menuPhotos) var(--at,0%) 0/'+menuPhotos.length*100+'% 100% no-repeat'
// The purse and every price tag.
export const coin='var(--coinPhoto,none)',logs='var(--logsPhoto,none)'
let ready=false
// The strips are 72 KB, so they follow just after the island appears.
export async function developMenuPhotos(){
 if(ready||typeof document==='undefined')return
 ready=true
 const style=document.createElement('style');document.head.append(style)
 const strips=await import('./collectible-photo-data.ts').catch(()=>undefined)
 if(!strips){style.remove();ready=false;return}
 const {collectibleAtlas,largeAtlas,coinPhoto,logsPhoto}=strips
 style.textContent='svg.menuPhoto{'+photoFill+'}svg.largePhoto{background:var(--largePhotos) var(--at,0%) 0/'+large.length*100+'% 100% no-repeat}:root{--largePhotos:url("'+largeAtlas+'");--menuPhotos:url("'+collectibleAtlas+'");--coinPhoto:url("'+coinPhoto+'");--logsPhoto:url("'+logsPhoto+'")}'
}
