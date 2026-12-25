export type Quality='high'|'medium'|'low'|'economy'
export function quality():Quality{
 if(matchMedia('(max-width:800px), (max-height:560px), (prefers-reduced-motion:reduce)').matches)return 'low'
 const probe=document.createElement('canvas')
 const gl=probe.getContext('webgl2',{powerPreference:'low-power'})
 if(!gl)return 'low'
 const large=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=16384
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):''
 gl.getExtension('WEBGL_lose_context')?.loseContext()
 if(/swiftshader|llvmpipe|software/i.test(gpu))return 'economy'
 return large&&navigator.hardwareConcurrency>=8&&innerWidth>=1350&&!/Intel|Apple A|SwiftShader/i.test(gpu)?'high':'medium'
}
export type Rig={selection:number;p:number;dx:number;dy:number;spread:number;visible:boolean;ready:boolean;frame:()=>void}
export const rig=():Rig=>({selection:0,p:0,dx:0,dy:0,spread:0,visible:false,ready:false,frame:()=>{}})
export function step(a:number,b:number,x:number){
 const u=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return u*u*(3-2*u)
}
