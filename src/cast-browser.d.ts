export const lips:Record<string,number[]>
export function mix(a:number[],b:number[],amount:number):number[]
type Pose={m:Record<string,number[]>,v:Record<string,number>}
type Actor={
 manual(opts:Record<string,number|number[]>):Pose
 paint(c:null,pose:Pose,opts:{showPhone:boolean,layer:(name:string,bone:string,draw:(ctx:CanvasRenderingContext2D)=>void)=>void}):void
}
export function makeAdit(atlas:HTMLImageElement):Actor
export function makeNara():Actor
