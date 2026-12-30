// Append-only habitat roster. These are original fictional island specimens,
// not claims about real fish range or biology. Each actually targetable
// physical habitat receives exactly seven distinct named specimens.
const cells=[
 ['home','river','lake','꾸익강',0x72a78c,['유리송어','금실피라미','꽃점모래무지','청동수염메기','밤비늘미꾸리','초승붕어','은빛여울잉어']],
 ['home','lake','pool','꾸익호수',0x8aa9d5,['물비단붕어','수국돔','햇살쏘가리','비취장어','달무늬동자개','노을꼬리구피','별빛커다란잉어']],
 ['home','pond','pool','꾸익연못',0xf0ad7e,['연잎금붕어','자몽송사리','별점복어','초롱미꾸리','물방울메기','보랏빛구피','왕연꽃잉어']],
 ['home','sea','sea','꾸익바다',0x6ca8c0,['바람돔','청포도전갱이','흰띠복어','반달곰치','밤물넙치','은실가오리','황혼돛새치']],
 ['lava','pond','pool','불꽃연못',0xd3705b,['홍옥송사리','잿빛꼬리붕어','불씨복어','연기장어','타오름수염메기','오렌지구피','용암바위잉어']],
 ['lava','sea','sea','화산바다',0xb66b7f,['검붉은감펭','주홍띠다랑어','불꽃점복어','황철곰치','숯빛넙치','마그마가오리','노을황제돛새치']],
 ['sky','pond','pool','구름연못',0xabd5e9,['솜구름붕어','하얀별송사리','하늘빛복어','바람장어','구름수염메기','은구름꼬리구피','무지개왕잉어']],
 ['ice','lake','pool','빙하호수',0x8fc7df,['서리붕어','겨울눈송어','얼음꽃복어','빙정장어','서릿발수염메기','눈꽃구피','유리빙하잉어']],
 ['ice','sea','sea','빙하바다',0x9dbccd,['빙원감펭','눈빛전갱이','설탕복어','고드름곰치','유빙넙치','푸른얼음가오리','빙벽돛새치']],
 ['amazon','river','lake','아마존강',0x69bb9c,['새벽은띠송어','초록물줄기피라미','꽃잎모래무지','이끼수염메기','나뭇잎미꾸리','청록붕어','왕비취잉어']],
 ['amazon','pond','pool','열대연못',0x77bb68,['아보카도붕어','야자잎송사리','망고복어','열대줄무늬장어','뿌리수염메기','빗방울구피','보석연꽃잉어']],
 ['amazon','sea','sea','열대바다',0x55b5ba,['산호돔','바나나전갱이','수박복어','난초곰치','조개무늬넙치','밀림가오리','파인애플돛새치']],
 ['desert','lake','lake','오아시스호수',0xdfb16a,['황토붕어','모래빛송어','낙타등복어','별모래장어','금수염메기','사막노을구피','오아시스왕잉어']],
 ['desert','pond','pool','사막연못',0xe5c675,['선인장붕어','모래꽃송사리','해바라기복어','모래비늘미꾸리','작은우물메기','사금구피','달빛선인장잉어']],
 ['desert','sea','sea','황금바다',0xe0a96f,['햇빛등돔','금가루전갱이','모래언덕복어','황옥곰치','금빛넙치','사구가오리','모래폭풍돛새치']],
 ['squirrel','pond','pool','도토리연못',0xc8966a,['밤송이붕어','호두송사리','도토리점복어','가을줄무늬장어','밤톨수염메기','단풍꼬리구피','황금개암잉어']],
 ['squirrel','sea','sea','단풍바다',0xd6a575,['낙엽돔','솔방울전갱이','노랑밤복어','단풍곰치','갈색무늬넙치','은행잎가오리','가을바람돛새치']],
 ['moon','pond','pool','달빛연못',0xb7addd,['별가루붕어','유성송사리','초승달복어','은하장어','운석수염메기','달무늬꼬리구피','보름달왕잉어']],
 ['deep','deep','deep','심해바다',0x719eb9,['청색등불아귀','심해비늘송어','보석점복어','검은밤장어','수정바닥넙치','달빛꼬리가오리','은하심해돛새치']]
]
export const fishHabitats=cells.map(([region,physicalHabitat,water,label])=>({region,physicalHabitat,water,label}))
const river=['trout','gar','catfish','catfish','eel','carp','carp']
const basin=['carp','guppy','puffer','eel','catfish','guppy','carp']
const sea=['bream','trout','puffer','eel','flat','ray','gar']
const abyss=['angler','trout','puffer','eel','flat','ray','gar']
const periods=['day','day','day','night','night','night','rare']
const hours=[[6,11],[10,18],[6,18],[18,23],[22,6],[18,6],[0,24]]
const weather=['clear','cloud','any','any','rain','any','any']
const sizes={trout:35,gar:37,catfish:49,carp:42,guppy:16,puffer:24,bream:48,eel:61,flat:43,ray:66,angler:29}
const tint=(c,against,t)=>Math.round((c>>>16)*(1-t)+(against>>>16)*t)*65536+Math.round(((c>>>8)&255)*(1-t)+((against>>>8)&255)*t)*256+Math.round((c&255)*(1-t)+(against&255)*t)
const colors=[0xffe4c2,0x74cee5,0xf0bc89,0x7d8caa,0x9cae94,0xe7a9dc,0xe5cf79]
export const habitatFish=cells.flatMap(([region,physicalHabitat,water,label,base,names],cell)=>names.map((name,i)=>{
 const defaultFamily=(physicalHabitat==='river'?river:physicalHabitat==='sea'?sea:physicalHabitat==='deep'?abyss:basin)[i]
 const family=/피라미|쏘가리/.test(name)?'trout':/모래무지/.test(name)?'carp':/돔$/.test(name)?'bream':defaultFamily
 const color=tint(base,colors[i],.48+(cell%3)*.07)
 return {region,physicalHabitat,water,label,name:label+' '+name,period:periods[i],hours:hours[i],weather:weather[i],kind:family,
  color,size:i===6?107+(cell*9)%42:sizes[defaultFamily]+((cell*7+i*5)%13)-5,
  fin:tint(color,colors[(i+2)%7],.62),pearl:tint(color,0xfff6d9,.76),motif:(cell+i*2)%6,variant:(i+cell)%7,
  ...(i===6?{rod:'star',habitat:water==='lake'?'fresh':water}:{}),
 }
}))
export const originalFishCount=162
export function habitatFishAvailable(spec,hour,context){
 if(!context||spec.physicalHabitat!==context.habitat)return false
 const [a,b]=spec.hours
 if(a<b?hour<a||hour>=b:hour<a&&hour>=b)return false
 const code=context.weather?.code
 if(spec.weather==='any')return true
 if(!Number.isInteger(code))return false
 if(spec.weather==='clear')return code===0||code===1
 if(spec.weather==='cloud')return code===2||code===3||code===45||code===48
 return code>=51&&code<=67||code>=80&&code<=82||code>=95
}