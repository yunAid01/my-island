// A spatial commit must use the exact checkpoint read for this attempt.
// Never store the revision in shared mutable request or adapter state.
export async function commitSpatial(rpc,position,env,args,spatial=true){
 if(!spatial)return rpc('commit',args)
 const revision=position?.checkpointRevision
 if(revision===undefined&&env.ISLAND_ACCOUNT_CHECKPOINT_PILOT!=='1')return rpc('commit',args)
 if(!Number.isSafeInteger(revision)||revision<1||args.p_estate!==null||args.p_estate_rev!==null)
  throw Error('Missing or invalid spatial checkpoint')
 const {p_nonce,p_operation,p_asset_rev,p_assets,p_world_rev,p_world}=args
 return rpc('movement_action',{p_nonce,p_operation,p_asset_rev,p_assets,p_world_rev,p_world,p_expected:revision})
}
