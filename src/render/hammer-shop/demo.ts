import * as T from 'three'
import {contact,crushTime,whirlFull} from '../../world/monsters/toy-hammer.ts'
import {friend} from '../people/friends.ts'
import {malletModel} from '../hammer-play/models.ts'
import {previewStage} from '../draw/preview-stage.ts'

function lit(){
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff2dc,2.2);sun.position.set(-3,6,5)
 scene.add(new T.HemisphereLight(0xffffff,0xc9cda0,2.2),sun);return scene
}
/** Small pictures of the real hammers, each drawn once. */
export function hammerPhotos(){
 const scene=lit(),camera=new T.OrthographicCamera(-.82,.82,.82,-.82,.05,12),stage=previewStage(136,136)
 camera.position.set(0,.4,5);camera.lookAt(0,0,0)
 return (kind:number)=>{
  const form=new T.Group(),{mallet}=malletModel(form,kind)
  mallet.rotation.set(.1,.8,-.32);mallet.position.set(-.26,-.62,0);mallet.scale.setScalar(.98)
  scene.add(form);stage.render(scene,camera);scene.remove(form)
  return stage.snapshot(136)
 }
}
/** The counter's little show: hold, grow, slam, pop back up, over and over. */
export function hammerDemo(wide:boolean){
 const scene=lit(),camera=new T.PerspectiveCamera(36,wide?1.6:1,.1,60),stage=previewStage(wide?704:520,wide?440:520),people=[friend(scene,false),friend(scene,true)]
 const ground=new T.Mesh(new T.CircleGeometry(9,40),new T.MeshStandardMaterial({color:0xb5cf86,roughness:.95}));ground.rotation.x=-Math.PI/2;scene.add(ground)
 people.forEach((p,i)=>{p.root.position.x=i?.8:-.8;p.root.rotation.y=i?-Math.PI/2:Math.PI/2})
 camera.position.set(0,5.4,13.6);camera.lookAt(0,2.7,0)
 // Six seconds of growing are shown in three.
 const rush=2,wait=.5,hold=whirlFull/rush+.4,round=wait+hold+contact+crushTime+.4
 return {canvas:stage.canvas,draw(kind:number,t:number){
  const at=t%round-wait,strike=at-hold,crush=strike-contact
  for(const [i,p] of people.entries())p.animate(t+i,0,false,0)
  const [me,friend]=people as [typeof people[0],typeof people[0]]
  me.play(at>=0&&strike<1?'hammer':'',t,strike<0?1+Math.max(.01,at*rush):strike,0,undefined,undefined,{kind,far:Infinity,...(strike<0?{}:{power:1,reach:1.6})})
  friend.play('',t,0,0,undefined,undefined,{far:Infinity,...(crush>=0&&crush<crushTime?{crush:{power:1,age:crush}}:{})})
  stage.render(scene,camera)
 }}
}
