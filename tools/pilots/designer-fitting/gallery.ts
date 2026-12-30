import * as T from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {dressPlayer} from '../../../src/render/player-clothes.ts'
import {guestStyle} from '../../../src/render/people/guest-style.ts'
import {designerClothes} from '../../../src/world/wardrobe/designer-clothes.ts'
import {clothes} from '../../../src/world/wardrobe/player-clothes.ts'
import {designerLogoReady} from '../../../src/render/player-clothes/designer/logo.ts'
const width=1440,height=870,scene=new T.Scene();scene.background=new T.Color(0xeaf1e9)
const cam=new T.OrthographicCamera(-6.9,6.9,6.9*height/width,-6.9*height/width,.1,50);cam.position.set(0,3.55,18);cam.lookAt(0,3.55,0)
const light=new T.DirectionalLight(0xffe7c5,2.1);light.position.set(-4,8,6);scene.add(light,new T.HemisphereLight(0xf2f9ff,0xb7ae99,1.8))
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(width,height);document.body.append(renderer.domElement)
const ids=designerClothes.map(o=>clothes.indexOf(o))
for(let row=0;row<3;row++)for(let i=0;i<ids.length;i++){
 const a=friend(scene,i%2===1)
 if(location.search.includes('before'))dressPlayer(a.root,0)
 else dressPlayer(a.root,ids[i]!)
 a.root.position.set((i-(ids.length-1)/2)*1.24,(2-row)*2.37,0);a.root.rotation.y=[0,Math.PI/2,Math.PI][row]
 a.animate(1,0,false)
}
if(!location.search.includes('before')&&!await designerLogoReady())throw Error('DKRC original logo did not load')
renderer.render(scene,cam);document.body.dataset.ready='1'
