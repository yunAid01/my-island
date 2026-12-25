import test from 'node:test'
import assert from 'node:assert/strict'
import {shopRow,shopPhoto,cropPhotos,fruitPhotos,shopIconLook} from '../../src/render/workshop/shop-row.ts'
import {seedShop} from '../../src/render/farming/meadow.ts'
import {treeSale} from '../../src/render/farming/orchard-page.ts'
test('shop images are distinct, decorative and reuse shared image rules',()=>{
 const all=['worm','axe','can',...cropPhotos,...fruitPhotos].map(shopPhoto)
 assert.equal(new Set(all).size,all.length)
 for(const markup of all){assert.match(markup,/aria-hidden="true"/);assert.doesNotMatch(markup,/data:image/)}
 assert.match(shopIconLook,/36px;height:36px/)
 const active='<button data-job="sell0">sell +5</button>'
 assert.ok(shopRow('carrot','carrot × 2',active).endsWith(active+'</div>'))
})
test('seed and orchard rows retain purchase buttons and disabled status',()=>{
 const stock={miles:0,seeds:[1,2,3,4],orchard:{seeds:[1,2,3]}}
 const seed=seedShop(stock,(id,label,disabled)=>'<button data-job="'+id+'"'+(disabled?' disabled':'')+'>'+label+'</button>')
 assert.equal((seed.match(/class="shopItem"/g)||[]).length,4)
 assert.match(seed,/<\/span><\/span><button data-job="seedbuy3" disabled/);assert.doesNotMatch(seed,/undefined/)
 const fruit=treeSale(stock)
 assert.equal((fruit.match(/class="shopItem"/g)||[]).length,3)
 assert.match(fruit,/data-job="orchard-buy2" disabled/)
})
