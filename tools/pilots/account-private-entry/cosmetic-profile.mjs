// The local fixture uses the same narrow policy as the real account preview
// transaction. No extra stale pre-read or alternate generic save path.
export {permittedAccountCosmetics as permittedCosmetics} from '../../../server/account-profile-policy.js'
export async function localCosmeticProfile(fixture,member,req,command){
 if(!member)return {status:403,data:{ok:false}}
 let status=500,data
 const response={status(n){status=n;return this},end(v){if(v)data=JSON.parse(v)}}
 await fixture.profileHandler({method:'POST',headers:req.headers,body:command},response)
 return {status,data}
}
