export type Quest={from:number,accepted:number,kind:number,topic:number,base:number,done:boolean}
export type Quests=Quest[]
export function questSender(n:unknown):n is number
export function questTimestamp(n:unknown):n is number
export function questRecipient(kind:number,topic:number):number|undefined
export function validQuestTopic(kind:number,topic:number,from:number):boolean
export function validQuests(raw:unknown):raw is Quests
