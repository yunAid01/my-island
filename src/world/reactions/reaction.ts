// Cosmetic data only. Separate from existing live Pose, saves and inventory.
export const emotions=['excited','angry','sad','shy','surprised','scared'] as const
export type Emotion=typeof emotions[number]
export const emotionLabel:Record<Emotion,string>={excited:'신나',angry:'화나',sad:'슬퍼',shy:'부끄러워',surprised:'헉',scared:'무서워'}
export const emotionDuration=2500
export type Reaction={kind:Emotion,issued:number}
export function validEmotion(value:unknown):value is Emotion{return emotions.some(e=>e===value)}
export function readReaction(value:unknown,now:number):Reaction|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value)||!Number.isSafeInteger(now))return
 const p=value as Record<string,unknown>
 if(Object.keys(p).sort().join(',')!=='issued,kind'||!validEmotion(p.kind)||typeof p.issued!=='number'||!Number.isSafeInteger(p.issued)||p.issued<0||p.issued>now||now-p.issued>=emotionDuration)return
 return {kind:p.kind,issued:p.issued}
}
export function reactionReceiver(){
 let latest=-Infinity,last:Reaction|undefined
 return {receive(value:unknown,now:number){
  const p=readReaction(value,now)
  if(!p||p.issued<=latest)return false
  latest=p.issued;last=p;return true
 },current:(now:number)=>readReaction(last,now)?.kind}
}
