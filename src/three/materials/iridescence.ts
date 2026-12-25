import type { MeshStandardMaterial } from 'three'
// Restrained view-angle colour shift outside the central logo.
export const finish:MeshStandardMaterial['onBeforeCompile']=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float edge = smoothstep(.25,.38,max(abs(vMapUv.x-.5),abs(vMapUv.y-.5)));
  float theta = dot(normal,normalize(vViewPosition))*8.0+vMapUv.x*3.0;
  outgoingLight *= vec3(1.0)+edge*.095*cos(theta+vec3(0.,2.,4.));
  #include <opaque_fragment>`)
}
