import {readFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'

const phoneIcon='apple-touch-icon.png'
// The web host serves this directory publicly; no copied bundle/assets may hide here.
// Reject stale output rather than deleting unknown files or silently publishing them.
export async function verifyPublicAdmission(directory,bundle,parts=[]){
 const entries=await readdir(directory,{withFileTypes:true})
 const rest=entries.filter(e=>e.name!==phoneIcon)
 if(rest.length!==1||rest[0].name!=='index.html'||entries.some(e=>!e.isFile()))
  throw new Error('Public output must contain only the regular admission index.html. Inspect unexpected files before rebuilding.')
 // The one picture beside it must be the reviewed file itself, byte for byte.
 if(entries.length>1&&!(await readFile(join(directory,phoneIcon))).equals(await readFile(new URL('../web/'+phoneIcon,import.meta.url))))
  throw new Error('Public output holds a phone icon that differs from web/'+phoneIcon+'.')
 const page=await readFile(join(directory,'index.html'))
 if(!page.includes('id="pass"')||!page.includes("fetch('/api/game'")||page.includes(bundle)||
  // A bundle sent in parts must not leak through any single part either.
  parts.some(part=>page.includes(part)))
  throw new Error('Public admission page is missing its protected entry path or contains the private bundle.')
}