export type Letter={id:string,text:string,time:number}
export type Post={letters:Letter[]}
export function validPost(p:unknown,role:number):p is Post
