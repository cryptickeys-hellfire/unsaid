// Liquid-metal flower badge, using the Paper Shaders liquid-metal material (the engine behind
// paper-design/liquid-logo) with its built-in daisy shape: no image processing needed.
import { ShaderMount, liquidMetalFragmentShader, LiquidMetalShapes, ShaderFitOptions, getShaderColorFromString, emptyPixel } from '@paper-design/shaders';

export function metalBadge(el, { tint = '#ffd9c7', speed = 1 } = {}) {
  try {
    const mount = new ShaderMount(el, liquidMetalFragmentShader, {
      u_colorBack: getShaderColorFromString('#00000000'),
      u_colorTint: getShaderColorFromString(tint),
      u_image: emptyPixel, u_isImage: false, u_imageAspectRatio: 1,
      u_repetition: 2, u_softness: .1, u_shiftRed: .3, u_shiftBlue: .3, u_distortion: .07, u_contour: .4, u_angle: 70,
      u_shape: LiquidMetalShapes.daisy,
      u_fit: ShaderFitOptions.contain, u_scale: .85, u_rotation: 0, u_offsetX: 0, u_offsetY: 0, u_originX: .5, u_originY: .5, u_worldWidth: 0, u_worldHeight: 0,
    }, { alpha: true, premultipliedAlpha: false }, speed, 0, 2, 600 * 600 * 4);
    // pause when off screen
    new IntersectionObserver(([e]) => mount.setSpeed(e.isIntersecting ? speed : 0)).observe(el);
    return mount;
  } catch (e) { el.classList.add('badge-fallback'); return null; }
}
