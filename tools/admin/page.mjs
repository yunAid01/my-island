import {readFile} from 'node:fs/promises'
import {withTabIcon} from '../tab-icon.mjs'
// One private file; server/admin/handler.js serves it at /admin.
export async function adminPage(){
 const read=name=>readFile(new URL('../../web/admin/'+name,import.meta.url),'utf8')
 const [page,style,words,view,script]=await Promise.all(['admin.html','admin.css','words.js','view.js','admin.js'].map(read))
 return (await withTabIcon(page)).replace('/*admin.css*/',()=>style).replace('/*admin.js*/',()=>words+view+script)
}
