import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {accountPreviewConfig,reportAccountPreview} from '../server/account-preview-rpc.js'
const env=()=>({VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
 ISLAND_ACCOUNT_PREVIEW_URL:'https://abcdefghijklmnopqrst.supabase.co',ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),
 ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('base64url')})
test('diagnostic logs only redacted fixed preview reason codes, never input or production logs',t=>{
 const logs=[];t.mock.method(console,'warn',v=>logs.push(v))
 const values=env(),privateMarker='never-log-this-secret'
 assert.equal(accountPreviewConfig({...values,ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:privateMarker},true),null)
 assert.equal(accountPreviewConfig({...values,ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:privateMarker},true),null)
 assert.equal(accountPreviewConfig({...values,ISLAND_ACCOUNT_PREVIEW_URL:'https://'+privateMarker+'.invalid'},true),null)
 assert.equal(accountPreviewConfig({...values,VERCEL_ENV:'production',ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:privateMarker},true),null)
 reportAccountPreview(privateMarker,values)
 assert.deepEqual(logs,['[island-account-preview] signing-key-invalid','[island-account-preview] service-key-invalid','[island-account-preview] url-invalid'])
})
