import type { fishForms } from '../../fish-forms.ts'
export type Kind=keyof typeof fishForms
export const shark=(name:string)=>name.includes('상어')&&!name.includes('철갑상어')
const families:[RegExp,Kind][]=[
 [/장어|곰치|미꾸리/,'eel'],[/넙치|가자미/,'flat'],[/가오리/,'ray'],
 [/복어|복$/,'puffer'],[/초롱어|아귀/,'angler'],[/해마/,'horse'],
 [/메기|망둑/,'catfish'],[/가아|돛새치|보리멸/,'gar'],[/구피|베타|금붕어|은하꼬리/,'guppy'],
 [/잉어|붕어|아로와나|용어|실러캔스/,'carp'],[/돔|피라냐|디스커스|시클리드|감펭|볼락/,'bream']
]
// Mantle, filament and luminous fleck. The catch colour dyes the mantle.
const palettes:[RegExp,number,number,number][]=[
 [/은하|심연|개기월식|별자리|분화구|밤톨|흑요|달무리|유령|실러캔스/,0x273773,0x8875ff,0x84ffff],
 [/화산|마그마|잿불|용암|홍련|불씨|불새|홍옥|단풍|숯점/,0xbc2739,0xff6331,0xffdb69],
 [/사금|황금|금빛|귤빛|노을|금붕어|사막|도토리/,0xff9c27,0xe94529,0xffef92],
 [/빙|눈|얼음|서리|고드름|백설|유리|수정|진주|솜털|구름/,0x7acbea,0x4568cf,0xebffff],
 [/덩굴|이끼|왕잎|야자|선인장|초록|비취|갈잎|버들|솔잎/,0x198879,0xf9ad47,0xcfff83],
 [/꽃잎|수련|수국|산호|별사탕|오로라|무지개|새벽/,0xd66db8,0x765de5,0x8dfff7],
 [/청|푸른|천둥|번개|별똥|돌풍|월광|초승|달빛/,0x285dd4,0x08b9d9,0xffed6c],
 [/모래|낙타|호두|개암|잣송이|밤송이|솔방울|조약돌|잿빛/,0x935337,0xe38835,0xffdda9]
]
const motifs=[
 /별|은하|달|월광|초승|천둥|우박|빙정|운석/,
 /감펭|시클리드|잎|메기|가아|돛새치|덩굴|솔잎|쏘가리/,
 /망둑|복|점|가오리|초롱|곰치|가자미|넙치|아귀|눈꽃/,
 /잉어|금붕어|잿불|용암|돌|송어|놀래기|산호/,
 /황금|비늘|용어|붕어|아로와나|해마|빙어/,
 /연어|송사리|피라미|농어|숭어|대구|정어리|번개/
]
export {families,palettes,motifs}
