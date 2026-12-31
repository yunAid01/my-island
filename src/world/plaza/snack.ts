export const fruits=['apple','orange','peach','pear','cherry','persimmon','lemon','plum'] as const
export type FruitKind=typeof fruits[number]
export function isFruit(kind:unknown):kind is FruitKind{return fruits.some(f=>f===kind)}
const kinds=['popcorn','tea','cookie','shrimp','mushroom','meat','fish',...fruits,'sikhye','egg'] as const
export type SnackKind=typeof kinds[number]
export type Snack={kind:SnackKind,age:number}
export const snackDuration=3.3

export function validSnack(value:unknown):value is Snack{
 if(!value||typeof value!=='object'||Array.isArray(value))return false
 const snack=value as Snack
 return Object.hasOwn(snack,'kind')&&Object.hasOwn(snack,'age')&&Object.keys(snack).length===2&&
  kinds.includes(snack.kind)&&Number.isFinite(snack.age)&&snack.age>=0&&snack.age<snackDuration
}

export function advanceSnack(snack:Snack|undefined,delta:number):Snack|undefined{
 if(!snack)return
 const age=snack.age+(delta>0?delta:0)
 if(age<snackDuration)return {kind:snack.kind,age}
}
