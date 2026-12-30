// One roster for browser and server. A seat number is also the house lot.
export const memberNames=Object.freeze({jiwon:'윤꾸익',yejin:'박꾸익',seoyeon:'서연',beomjin:'범진',taeyoung:'태영',hyoseon:'효선',hyerin:'혜린',kyungmin:'경민',jinju:'진주'})
const world=(label,...members)=>Object.freeze({label,members:Object.freeze(members)})
export const fourWorlds=Object.freeze({
 dkrc:world('DKRC 월드','jiwon','yejin','seoyeon','beomjin','taeyoung'),
 janghowon:world('장호원 월드','jiwon','yejin','hyoseon','hyerin'),
 healing:world('힐링 월드','jiwon','yejin','kyungmin','jinju'),
 boksul:world('복슬 월드','jiwon','yejin')
})
export const isFourWorld=id=>typeof id==='string'&&Object.hasOwn(fourWorlds,id)
export const seatsOf=id=>isFourWorld(id)?fourWorlds[id].members.length:0
