import type {OnlineView} from '../../../world/cards/rooms/online-cards.ts'
import type {Action} from '../../../world/cards/rooms/private-game.ts'
import type {Suit} from '../../../world/cards/rules/playing-cards.ts'
import type {Room} from '../table/card-layout.ts'
import type {TableModel} from '../table/card-table.ts'

// What one game needs from the room to show my turn, and what it gives back.
export type LiveRoom=NonNullable<OnlineView['room']>
export type LiveGame=NonNullable<LiveRoom['game']>
export type GameOf<K extends LiveGame['kind']>=Extract<LiveGame,{kind:K}>
export type Key={label:string,quiet?:boolean,off?:boolean,mark?:string,glow?:boolean}
export type Turn={
 seat:number,others:readonly number[],room:Room,mine:boolean,
 // On a shared device my cards stay face down until I ask for them.
 covered:boolean,picked:Set<number>,
 act(command:Action,selection?:readonly number[],suit?:Suit):void,
 key(k:Key,run:()=>void):void,redraw():void,tell(text:string):void,
 // The order in which a friend online holds their backs, seat by seat.
 orders:(readonly number[]|undefined)[],trail:string[]}
export type Shown={scene:Pick<TableModel,'cards'|'stacks'|'gems'|'from'>,note:string,tag(seat:number):string,over?:boolean}
