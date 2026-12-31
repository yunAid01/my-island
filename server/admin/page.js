import {readFile} from 'node:fs/promises'
import {randomBytes} from 'node:crypto'
// The page itself holds no data. It may only run its own script and talk to us.
export async function adminPage(res){
 const nonce=randomBytes(16).toString('base64'),page=await readFile(process.cwd()+'/private/admin.html','utf8')
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.setHeader('X-Robots-Tag','noindex, nofollow')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self' https://api.github.com; img-src data:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`)
 return res.status(200).end(page.replaceAll('{{nonce}}',nonce))
}
