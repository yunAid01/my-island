import {menuPhoto,type MenuPhoto} from '../icons/menu-photo.ts'
import {sheet} from '../icons/sheets.ts'
import {order} from '../../world/wardrobe/bag.ts'

export type ShopPhoto=MenuPhoto|'can'|'tomato'|'pumpkin'
export const cropPhotos=['carrot','tomato','pumpkin','rice'] as const

export function shopPhoto(id:ShopPhoto){
 if(id==='can')return '<span class="shopToolPhoto" aria-hidden="true"></span>'
 if(id==='tomato'||id==='pumpkin')return '<span class="shopCropPhoto" aria-hidden="true" style="--crop:'+(id==='tomato'?60:80)+'%"></span>'
 return menuPhoto(id)
}

// A regular row uses the same existing action buttons and text, including
// ownership / quantity information. Decorative pictures are not tab stops.
export const shopRow=(id:ShopPhoto|{picture:string},label:string,action:string)=>'<div class="shopItem"><span class="shopLabel">'+(typeof id==='string'?shopPhoto(id):id.picture)+'<span>'+label+'</span></span>'+action+'</div>'
export const shopIconLook=`
#studio .shopItem{display:flex;align-items:center;gap:8px}
#studio .shopLabel{display:flex;align-items:center;gap:8px;flex:1;min-width:0;word-break:keep-all;overflow-wrap:anywhere}
#studio .shopLabel>span:last-child{min-width:0}
#studio .shopItem>button{flex:none;max-width:44%;white-space:normal;word-break:keep-all}
#studio .shopLabel :is(.menuPhoto,[data-photo],.shopCropPhoto,.shopToolPhoto){width:44px;height:44px;display:inline-block;flex:none}
#studio .isleBait{flex-wrap:wrap}#studio .isleBait .shopLabel{flex:1 1 200px}#studio .isleBaitDo{display:flex;gap:6px;flex-wrap:wrap}
#studio .shopCropPhoto{background:${sheet('bag')} var(--crop) center/600% 100% no-repeat}
#studio .shopToolPhoto{background:${sheet('tools')} ${order.indexOf('can')/(order.length-1)*100}% center/${order.length*100}% 100% no-repeat}
@media(max-width:480px){#studio .shopLabel{gap:5px}#studio .shopLabel :is(.menuPhoto,[data-photo],.shopCropPhoto,.shopToolPhoto){width:36px;height:36px}}
`
