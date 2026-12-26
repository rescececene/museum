const r=`
vec3 rmShow( vec3 c ) {
  c = min( c * 1.0867, vec3( 0.9 ) );
  float p = max( c.r, max( c.g, c.b ) );
  if ( p > 0.76 ) c *= ( 0.0576 / ( 1.0 - p ) + 0.52 ) / p;
  float m = min( c.r, min( c.g, c.b ) );
  return c + ( m < 0.04 ? sqrt( max( m, 0.0 ) / 6.25 ) - m : 0.04 );
}
`;function o(n,e=null){return n.onBeforeCompile=c=>{c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
${r}`).replace("#include <opaque_fragment>",`${e?e.frag:""}
outgoingLight = rmShow( outgoingLight );
#include <opaque_fragment>`),e&&(c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
${e.vpars}`).replace("#include <project_vertex>",`#include <project_vertex>
${e.vert}`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
${e.fpars}`))},n.customProgramCacheKey=()=>e?e.key:"rm",n}export{o as showAsPicture};
