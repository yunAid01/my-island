// Little clay figures for the menus. They exist only to be photographed by
// menu-icon-studio.mjs; the game itself carries the finished pictures.
import {firstFigures} from './menu-models/first-figures.ts'
import {moreFigures} from './menu-models/more-figures.ts'
export {red,cream,leaf,deep,sun,sky,sea,wood,bark,tan,ink,pink,white,figure,plate} from './menu-models/clay.ts'
export const figures={...firstFigures,...moreFigures}
export type Figure=keyof typeof figures
