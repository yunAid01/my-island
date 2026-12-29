// People sign in with their own name or the older English id; both are the same
// account. Phones may send Hangul in pieces or with stray spaces.
const accountNames=Object.freeze({지원:'jiwon',예진:'yejin',서연:'seoyeon',범진:'beomjin',태영:'taeyoung',효선:'hyoseon',혜린:'hyerin',경민:'kyungmin',진주:'jinju'})
export function loginAccount(typed){
 const id=typed.normalize('NFC').replace(/\s/g,'').toLowerCase()
 return Object.hasOwn(accountNames,id)?accountNames[id]:id
}
