const c=`
vec3 undo(vec3 c){ c = clamp(c, 0., 1.); float p = max(c.r, max(c.g, c.b));
  if (p > .76) { float q = min(p, .965); c *= q / p; float w = .0576 / (1. - q) + .52, g = 1. - 1. / (.15 * (w - q) + 1.); c = max(c - q * g, 0.) / (1. - g) * (w / q); }
  float m = min(c.r, min(c.g, c.b)); return c + (m < .04 ? sqrt(m / 6.25) - m : .04); }
`,n=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;export{n as END_OUT,c as OUT};
