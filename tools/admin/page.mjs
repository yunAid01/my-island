import {readFile} from 'node:fs/promises'
import {withTabIcon} from '../tab-icon.mjs'
const read=name=>readFile(new URL('../../web/admin/'+name,import.meta.url),'utf8')
// Private files; server/admin/handler.js serves them at /admin and /admin/notion.
export async function adminPage(){
 const [page,style,...scripts]=await Promise.all(['admin.html','admin.css','words.js','judge.js','view.js','release.js','cockpit.js','cards.js','cells.js','data.js','save-view.js','logs.js','backup.js','admin.js'].map(read))
 return (await withTabIcon(page)).replace('/*admin.css*/',()=>style).replace('/*admin.js*/',()=>scripts.join(''))
}
// The view inside Notion has its own small page, without any code that changes things.
export async function notionPage(){
 const [page,style,...scripts]=await Promise.all(['notion/notion.html','notion/notion.css','words.js','judge.js','view.js','release.js','cells.js','notion/panels.js','notion/notion.js'].map(read))
 return (await withTabIcon(page)).replace('/*notion.css*/',()=>style).replace('/*notion.js*/',()=>scripts.join(''))
}
