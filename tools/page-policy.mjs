// The entry page names everything it may run or reach. Text that slips into the
// page as markup can then start no script, load nothing and send nothing away.
import {createHash} from 'node:crypto'
const friends='ohluxikhsosbldkoneft.supabase.co',trial='mlmbhuvndgqysjeqlehm.supabase.co'
const inline=/<script(?: type="module")?>([\s\S]*?)<\/script>/g
const mark="'sha256-"
export const scriptMarks=page=>[...page.matchAll(inline)].map(([,text])=>mark+createHash('sha256').update(text).digest('base64')+"'")
// The game arrives after sign-in and starts from memory (blob:). `visits` are the
// far islands' own pages: shown in a frame inside this page, they obey its rules.
export function pagePolicy(page,{visits=[],live=process.env.VERCEL_ENV==='production'}={}){
 const own=[page,...visits].flatMap(scriptMarks)
 if(!own.length)throw Error('No inline script found for the page policy')
 return ["default-src 'none'","script-src blob: "+own.join(' '),"style-src 'unsafe-inline'","img-src 'self' data: blob:","font-src data:","media-src data: blob:",
  "connect-src 'self' data: blob: wss://"+friends+(live?'':' wss://'+trial+' https://'+trial),"base-uri 'none'","form-action 'self'","object-src 'none'"].join('; ')
}
export function withPolicy(page,options){
 // Handlers written inside tags would be refused silently, so refuse them here.
 if(/<[a-z][^<>]*\son[a-z]+\s*=/i.test(page.replace(/<(script|style)>[\s\S]*?<\/\1>/g,'')))throw Error('Move the on…= handler of the entry page into its script')
 const start='<head><meta charset="utf-8">'
 if(!page.includes(start))throw Error('The entry page has no place for its policy')
 return page.replace(start,()=>start+'<meta http-equiv="Content-Security-Policy" content="'+pagePolicy(page,options)+'">')
}
