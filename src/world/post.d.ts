export type Letter={id:string,text:string,time:number}
export type CalendarEntry={id:string,text:string,date:string}
export type Post={letters:Letter[],events:CalendarEntry[]}
export function validDate(date:unknown):boolean
export function validPost(p:unknown,role:number):p is Post
