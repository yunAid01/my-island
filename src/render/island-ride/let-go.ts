import type * as T from 'three'
/** Let go of a picture-maker that is about to disappear: the figures upload themselves again next time. */
export function letGo(root:T.Object3D){
 root.traverse(o=>{const m=o as T.Mesh;if(!m.isMesh)return;m.geometry.dispose();for(const q of [m.material].flat()){for(const v of Object.values(q))if((v as T.Texture|null)?.isTexture)(v as T.Texture).dispose();q.dispose()}})
 root.removeFromParent()
}
