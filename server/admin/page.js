import {readFile} from 'node:fs/promises'
import {randomBytes} from 'node:crypto'
const notion='https://app.notion.com https://www.notion.so https://notion.so'
// The page itself holds no data. It may only run its own script and talk to us.
// Only the looking-only page may be framed, and only by Notion.
export async function adminPage(res,inNotion=false){
 const nonce=randomBytes(16).toString('base64'),page=await readFile(process.cwd()+`/private/admin${inNotion?'-notion':''}.html`,'utf8')
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.setHeader('X-Robots-Tag','noindex, nofollow')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self' https://api.github.com; img-src data:; form-action 'none'; base-uri 'none'; frame-ancestors ${inNotion?notion:"'none'"}`)
 return res.status(200).end(page.replaceAll('{{nonce}}',nonce))
}
