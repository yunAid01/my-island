import type * as T from 'three'

// Shader patches that read nothing of the one material they sit on: everything
// they use is in the program or shared by all. Only such materials may be drawn
// through one common material. A patch marks itself here when it is made. The mark
// is on the patch: the far islands run a copy of this code on people made by the game.
type Patch=T.Material['onBeforeCompile']&{common?:true}
export const shareShader=(m:T.Material)=>{(m.onBeforeCompile as Patch).common=true}
export const sharesShader=(m:T.Material)=>!Object.hasOwn(m,'onBeforeCompile')||!!(m.onBeforeCompile as Patch).common
