// Render into the final depth resources. Surface shading, reflections
// and window motes share these views for the lifetime of the scene.
export async function createLightMaps(device, sun, common, lightViews, checkpoint) {
  const { width, height, views, windows: daylight, time } = lightViews;
  const usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING;
  const texture = device.createTexture({
    label: 'Static lamps, street lanterns and floor coverage',
    size: [width, height], format: 'depth16unorm', usage,
  });
  let windows, floors;
  function destroy() {
    texture.destroy();
    windows?.destroy();
    floors?.destroy();
  }
  try {
    windows = device.createTexture({
      label: 'Window depth', size: daylight.size, format: 'depth16unorm', usage,
    });
    const lampView = texture.createView(), windowView = windows.createView();
    await sun.bakeViews(windowView, daylight.views, time, false, checkpoint);
    await sun.bakeViews(lampView, views, time, true, checkpoint);
    // Keep the four equal-sized upper storeys as layers. This leaves
    // texture slots for both window depth and the miniature contact map.
    floors = device.createTexture({
      label: 'Upper floors and roof', size: [1024, 1024, 4], format: 'r8unorm',
      usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
    });
    const plane = new Uint8Array(1024 * 1024);
    for (const [z, key] of ['upperAO', 'thirdAO', 'fourthAO', 'rooftopAO'].entries()) {
      const { width, height, data } = common[key].value.image;
      if (width !== 1024 || height !== 1024 || data.length !== plane.length) throw Error('Unexpected floor shadow map');
      for (let i = 0; i < height; i++) plane.set(data.subarray(i*width, (i+1)*width), (height-1-i)*width);
      device.queue.writeTexture({ texture: floors, origin: [0, 0, z] }, plane, { bytesPerRow: width }, [width, height]);
    }
    if (checkpoint) await checkpoint('Floor shadows', true);
    return {
      view: lampView,
      sampler: device.createSampler({ compare: 'less-equal', minFilter: 'linear', magFilter: 'linear' }),
      windows: windowView,
      floors: floors.createView(),
      destroy,
    };
  } catch (error) {
    destroy();
    throw error;
  }
}

export const lightMapsWGSL = `
@group(0) @binding(17) var lampShade: texture_depth_2d;
@group(0) @binding(25) var lampSampler: sampler_comparison;
@group(0) @binding(18) var windows: texture_depth_2d;
fn lampCompare(uv: vec2f, reference: f32) -> f32 {
  return textureSampleCompareLevel(lampShade,lampSampler,uv,reference);
}
fn daylightDepth(pixel: vec2i) -> f32 {
  return textureLoad(windows, pixel, 0);
}
`;
