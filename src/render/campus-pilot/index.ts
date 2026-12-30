import * as T from 'three'
import {campusHallHero} from './hall-hero.ts'
import {heroGardens} from './hero-gardens.ts'
import {campusAcademics} from './buildings.ts'
import {campusGrounds} from './grounds.ts'
import {gardenLandmarks} from './garden-landmarks.ts'
import {campusTrees} from './trees.ts'
import {citySky} from '../city/city-sky.ts'
// Unwired independent peaceful campus art scene. No travel/monsters/chase,
// no server or save changes. Future city remains separate and unchanged.
type Overview={height:(x:number,z:number)=>number,treeHeight:(x:number,z:number)=>number,avoid:(x:number,z:number)=>boolean,decorate:(root:T.Object3D)=>void}
export function campusScene({low=false,overview}: {low?:boolean,overview?:Overview}={}){
 const scene=new T.Scene(),root=new T.Group();root.name='jukjeon-campus-diorama';scene.add(root)
 citySky(scene)
 scene.fog=new T.Fog(0xcbdde3,overview?370:145,overview?720:295)
 const fill=new T.HemisphereLight(0xfff9ed,0x8da6a0,1.05),sun=new T.DirectionalLight(0xffecd5,2.8)
 sun.position.set(-35,58,35);sun.target.position.set(0,1,-20)
 sun.castShadow=!low;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-76,right:76,top:76,bottom:-76,near:.5,far:160});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.05;sun.shadow.bias=-.00025
 scene.add(fill,sun,sun.target)
 campusGrounds(root,!!overview,overview?.height);campusHallHero(root);if(!overview)campusAcademics(root);campusTrees(root,low,overview?.avoid,overview?.treeHeight,!overview);gardenLandmarks(root);heroGardens(root,low);overview?.decorate(root)
 return {scene,root}
}
