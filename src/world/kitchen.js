// Amounts follow settlement.crop order. Commit the pair together so full
// destinations, double taps and old three-crop bags never lose ingredients.
const index=i=>Number.isInteger(i)&&i>=0&&i<4
function move(s,from,to,i){
 if(!index(i))return false
 const a=s[from]?.[i]??0,b=s[to]?.[i]??0
 if(!Number.isSafeInteger(a)||a<=0||!Number.isSafeInteger(b)||b<0||!Number.isSafeInteger(b+1))return false
 s[to]??=[0,0,0,0]
 s[from][i]=a-1
 s[to][i]=b+1
 return true
}
export function transfer(s,i,deposit){
 return deposit?move(s,'stock','cupboard',i):move(s,'cupboard','stock',i)
}
export function prepare(s,i){return move(s,'stock','dishes',i)}
function take(list,i){
 if(!index(i)||!Number.isSafeInteger(list?.[i])||list[i]<=0)return false
 list[i]--
 return true
}
export function eat(s,i){return take(s.dishes,i)}
export function serveFruit(s,i){return i<3&&take(s.fruit,i)}
