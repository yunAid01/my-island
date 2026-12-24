// Append-only catch catalogue: original species IDs remain 001–108.
// Habitat-inspired game specimens; sizes/rarity are fictional balance values.
export const extraFish=[
 ['home','참돔','day',0xd16967,55,'bream'],['home','전갱이','night',0x9aa8ba,34,'trout'],['home','황금참치','rare',0xd2bc79,115,'trout'],['home','문양복어','day',0xf3aa50,24,'puffer'],
 ['lava','붉은쏠종개','night',0xd55f45,27,'catfish'],['lava','화염놀래기','day',0xf05c42,38,'trout'],['lava','흑요석철갑상어','rare',0x535465,120,'gar'],['lava','불꽃곰치','night',0xa94339,95,'eel'],
 ['sky','비단날치','day',0xdce7fc,29,'gar'],['sky','무지개송어','day',0xdda7bd,48,'trout'],['sky','별구름복어','night',0xc5c6eb,26,'puffer'],['sky','천공만타가오리','rare',0xd4d8e7,145,'ray'],
 ['ice','대서양대구','day',0x889db5,56,'trout'],['ice','극지빙어','night',0xb2dce3,14,'trout'],['ice','북극가자미','day',0x9fb9c8,42,'flat'],['ice','설원왕철갑상어','rare',0xa9cce9,110,'gar'],
 ['amazon','테트라','day',0x298fec,9,'trout'],['amazon','피라루쿠','rare',0x738f71,150,'carp'],['amazon','오스카시클리드','night',0xd48e43,33,'bream'],['amazon','유령칼고기','night',0x413958,38,'eel'],
 ['deep','검은용물고기','night',0x463959,38,'eel'],['deep','산갈치','rare',0xcfdbe2,145,'eel'],['deep','흰동가리','day',0xf58945,13,'bream'],['deep','해양만새기','day',0x81bd5e,74,'trout'],
 ['desert','오아시스킬리피시','day',0xd1a344,13,'guppy'],['desert','황금틸라피아','day',0xd9bc59,40,'bream'],['desert','사구수염메기','night',0x855d46,54,'catfish'],['desert','사금철갑상어','rare',0xc4aa6d,100,'gar'],
 ['squirrel','참갈겨니','day',0x86ab96,14,'trout'],['squirrel','버들치','night',0x956c54,17,'trout'],['squirrel','숲속비단잉어','rare',0xda9c52,78,'carp'],['squirrel','밤송이복어','night',0xa07a45,22,'puffer'],
 ['moon','혜성꼬리구피','day',0x8a8dd9,13,'guppy'],['moon','은빛초승해마','night',0xa7bed8,19,'horse'],['moon','운석가자미','night',0x726ca3,43,'flat'],['moon','성운황제아귀','rare',0x836ac6,110,'angler']
].map(([region,name,period,color,size,kind])=>({region,name,period,color,size,kind}))