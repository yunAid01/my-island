import type {Object3D} from 'three'
import {islandNow,islandSky} from '../../island-time.ts'
import {weatherClock} from '../../world/sky/island-weather.ts'
import {rainfall,snowfall} from './snowfall.ts'

export function outdoorWeather(scene:Object3D){
 const rain=rainfall(scene),snow=snowfall(scene)
 snow.points.visible=false
 return (x:number,z:number,open=true,y=0)=>{
  const sky=islandSky(),time=islandNow()/1000%weatherClock
  rain.lines.position.y=snow.points.position.y=Math.max(0,y-3)
  rain.tick(time,x,z,open?sky.rain:0)
  snow.points.visible=open&&sky.snow>0
  if(snow.points.visible){
   snow.points.material.opacity=.8*sky.snow
   snow.tick(time,x,z)
  }
 }
}
