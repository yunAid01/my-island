// Amounts follow settlement.crop order. Commit the pair together so full
// destinations, double taps and old three-crop bags never lose ingredients.
const index=i=>Number.isInteger(i)&&i>=0&&i<4
function move(s,from,to,i,quantity=1){
 if(!index(i)||!Number.isSafeInteger(quantity)||quantity<1||quantity>10)return false
 const a=s[from]?.[i]??0,b=s[to]?.[i]??0
 if(!Number.isSafeInteger(a)||a<quantity||!Number.isSafeInteger(b)||b<0||!Number.isSafeInteger(b+quantity))return false
 s[to]??=[0,0,0,0]
 s[from][i]=a-quantity
 s[to][i]=b+quantity
 return true
}
export function transfer(s,i,deposit){
 return deposit?move(s,'stock','cupboard',i):move(s,'cupboard','stock',i)
}
export function prepare(s,i,quantity=1){return move(s,'stock','dishes',i,quantity)}
export function maxPrepareQuantity(s,i){
 if(!index(i))return 0
 const stock=s.stock?.[i]??0,ready=s.dishes?.[i]??0
 if(!Number.isSafeInteger(stock)||stock<0||!Number.isSafeInteger(ready)||ready<0)return 0
 return Math.min(10,stock,Number.MAX_SAFE_INTEGER-ready)
}
function take(list,i){
 if(!index(i)||!Number.isSafeInteger(list?.[i])||list[i]<=0)return false
 list[i]--
 return true
}
export function eat(s,i){return take(s.dishes,i)}
export function serveFruit(s,i){
 if(!Number.isInteger(i)||!Number.isSafeInteger(s.fruit?.[i])||s.fruit[i]<=0)return false
 s.fruit[i]--
 return true
}
