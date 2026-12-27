import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
// Procedural noise (tileable fbm) turned into a normal map and a roughness map
export function noiseMaps(S = 256) {
  const rnd = (x: number, y: number) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5) % 1;
  const value = (u: number, v: number, f: number) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), h = (p: number, q: number) => rnd(p % f, q % f); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; };
  const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let o = 0; o < 5; o++) H[y * S + x] += value(x / S, y / S, 8 << o) / (2 << o);
  const n = new Uint8Array(S * S * 4), r = new Uint8Array(S * S * 4), at = (x: number, y: number) => H[((y + S) % S) * S + ((x + S) % S)], v = new THREE.Vector3();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, g = 110 + H[y * S + x] * 145;
    v.set((at(x - 1, y) - at(x + 1, y)) * 4, (at(x, y - 1) - at(x, y + 1)) * 4, 1).normalize();
    n.set([v.x * 127 + 128, v.y * 127 + 128, v.z * 127 + 128, 255], i); r.set([g, g, g, 255], i);
  }
  return [n, r].map(d => { const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; });
}
// Fresnel rim light plus an approximate subsurface (back-light) glow
export function rim(m: THREE.MeshStandardMaterial, edge: number, inner = 0) {
  m.onBeforeCompile = s => {
    s.uniforms.uRim = { value: new THREE.Color(edge) }; s.uniforms.uSss = { value: new THREE.Color(inner) };
    s.fragmentShader = "uniform vec3 uRim, uSss;\n" + s.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 V = normalize(vViewPosition);
      outgoingLight += uRim * pow(1.0 - saturate(dot(normal, V)), 3.0);
      outgoingLight += uSss * pow(saturate(dot(V, -normalize(vec3(.3,.4,-1.) + normal * .6))), 2.0);
      #include <opaque_fragment>`);
  };
  return m;
}
export function mirror() {
  const m = new Reflector(new THREE.CircleGeometry(7, 64), { textureWidth: 1024, textureHeight: 1024, color: 0x998877, shader: {
    name: "soft", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
    vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vP; void main(){ vUv = textureMatrix * vec4(position,1.); vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: "uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv; varying vec2 vP; void main(){ gl_FragColor = vec4(texture2DProj(tDiffuse, vUv).rgb * color, smoothstep(7., 1., length(vP)) * .6); }" } });
  (m.material as THREE.ShaderMaterial).transparent = true; m.rotation.x = -Math.PI / 2; m.position.y = -2.3;
  return m;
}
// Screen-space approximation of volumetric fog: drifting noise lit from the top left
export const Haze = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
    void main(){ float d = 0.; for(int i=0;i<4;i++){ float k = float(i+1); d += n(vUv*k*3. + vec2(time*.04*k, -time*.02)) / (k*2.); }
      float light = smoothstep(1.3, 0., distance(vUv, vec2(.1, 1.)));
      vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(c.rgb + vec3(1.,.66,.4) * d * light * .1, c.a); }`
};
