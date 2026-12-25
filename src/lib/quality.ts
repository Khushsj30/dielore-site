export type Quality='high'|'medium'|'low'|'economy'
export function quality(touch=false):Quality{
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return 'low'
 const probe=document.createElement('canvas')
 const gl=probe.getContext('webgl2',{powerPreference:'low-power'})
 if(!gl)return 'low'
 const large=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=16384
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):''
 gl.getExtension('WEBGL_lose_context')?.loseContext()
 if(/swiftshader|llvmpipe|software/i.test(gpu))return 'economy'
 return touch||large&&navigator.hardwareConcurrency>=8&&innerWidth>=1350&&!/Intel|Apple A|SwiftShader/i.test(gpu)?'high':'medium'
}
// p is the point in the story, 0 to 1. On touch screens the scene eases p towards goal by itself.
// turnX and turnY collect drag movement in pixels until the scene uses it. held is true while the chip is being dragged.
export type Rig={selection:number;p:number;goal:number;touch:boolean;turnX:number;turnY:number;held:boolean;spread:number;spacing:number;visible:boolean;frame:()=>void}
export const rig=():Rig=>({selection:0,p:0,goal:0,touch:false,turnX:0,turnY:0,held:false,spread:0,spacing:0,visible:false,frame:()=>{}})
export function step(a:number,b:number,x:number){
 const u=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return u*u*(3-2*u)
}
