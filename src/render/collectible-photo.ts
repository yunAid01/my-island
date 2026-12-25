import {collectibleAtlas} from './collectible-photo-data.ts'
export const menuPhotos=[
 'tools','satchel','fish','wave','leave','play','mapBtn','openAtlas','openIsleMap','portGuide','zoom','residents','chatToggle','switch',
 'score','quick','use','friends','help','openPost','graphicsQuality','hudMore','build','farm','shop','coin','logs','carrot','flower','mushroom',
 'magnet','mallet','pouch','rice','worm','star','medal','basket','chair','swing','sled','bounce','bubbles','dance','twirl','disco','stage',
 'rod','axe','apple','tangerine','peach','face','barbecue','coffee','furniture','park','bug0','bug1','bug2','bug3','bug4','bug5','bike','motorbike','car','tank','dragon'
] as const
export type MenuPhoto=typeof menuPhotos[number]
export const collectibleTile=(id:number|MenuPhoto)=>menuPhotos.indexOf((typeof id==='number'?'bug'+id:id) as MenuPhoto)
export const photoAt=(id:MenuPhoto)=>collectibleTile(id)*100/(menuPhotos.length-1)+'%'
export function collectiblePhoto(id:number|MenuPhoto,fallback=''){
 const n=collectibleTile(id)
 if(n<0||n>=menuPhotos.length||!Number.isInteger(n))return fallback
 return '<span class="collectiblePhoto" aria-hidden="true" style="--tile:'+n*100/(menuPhotos.length-1)+'%">'+fallback+'</span>'
}
export function decorateStamp(el:HTMLElement,id:string){
 const aliases:Record<string,MenuPhoto>={place:'openAtlas',quests:'help',crew:'friends',toyHammer:'mallet',fish:'rod'}
 const photo=aliases[id]??id as MenuPhoto
 if(menuPhotos.includes(photo)){el.style.setProperty('--tile',photoAt(photo));el.classList.add('photoStamp')}
}
export const photoBackground='url("'+collectibleAtlas+'") var(--tile) 0/6800% 100% no-repeat'
export const collectibleLook=`
.collectiblePhoto{display:inline-block;width:76px;height:76px;flex:none;background:url("${collectibleAtlas}") var(--tile) 0/6800% 100% no-repeat}
.collectiblePhoto>svg{display:none!important}
#fishBook#fishBook .bugCard{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;text-align:center}
#fishBook#fishBook .bugCard>small{position:static;white-space:normal;word-break:keep-all;overflow-wrap:anywhere}
#fishBook .bugCard:not(.known) .collectiblePhoto{filter:grayscale(1);opacity:.38}
#garage#garage section>div{flex:1;min-width:0;overflow-wrap:anywhere}
#garage#garage section button{flex:none;max-width:34%;white-space:normal;overflow-wrap:anywhere;word-break:keep-all}
#playMenu#playMenu section{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}
#playMenu#playMenu section button:nth-child(n){grid-column:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 4px 10px;font-size:14px;line-height:1.3;word-break:keep-all}
#playMenu#playMenu section button[hidden]{display:none}
#playMenu .collectiblePhoto{width:54px;height:54px}
#fishBook .pocketLinks .collectiblePhoto,#fishBook .pocketGrid .collectiblePhoto{width:44px;height:44px}
#baitShop .collectiblePhoto{width:52px;height:52px}
#garage#garage .confirm .collectiblePhoto{width:120px;height:120px}
@media(max-width:480px){#garage#garage section{padding:4px 10px;gap:8px}#garage#garage section .collectiblePhoto{width:56px;height:56px}#garage#garage section small{white-space:normal;word-break:keep-all}#garage#garage section button{width:74px;padding-inline:6px}}
`
