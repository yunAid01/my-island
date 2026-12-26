export const menuPhotos=[
 'tools','satchel','fish','wave','leave','play','mapBtn','openAtlas','openIsleMap','portGuide','zoom','residents','chatToggle','switch',
 'score','quick','use','friends','help','openPost','graphicsQuality','hudMore','build','farm','shop','coin','logs','carrot','flower','mushroom',
 'magnet','mallet','pouch','rice','worm','star','medal','basket','chair','swing','sled','bounce','bubbles','dance','twirl','disco','stage',
 'rod','axe','apple','tangerine','peach','face','barbecue','coffee','furniture','park','bug0','bug1','bug2','bug3','bug4','bug5','bike','motorbike','car','tank','dragon'
] as const
export type MenuPhoto=typeof menuPhotos[number]
export const collectibleTile=(id:number|MenuPhoto)=>menuPhotos.indexOf((typeof id==='number'?'bug'+id:id) as MenuPhoto)
export const photoAt=(id:MenuPhoto)=>collectibleTile(id)*100/(menuPhotos.length-1)+'%'
