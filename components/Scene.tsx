"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { noiseMaps, rim, mirror, Haze } from "@/lib/fx";
const BG = ["#6b4a2e", "#1c1613", "#2b1d16", "#132019", "#2c1030", "#141a30", "#0a0705"];
export default function Scene({ wave }: { wave: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), w = useRef(wave);
  w.current = wave;
  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap; renderer.toneMappingExposure = 1.1;
    const heavy = innerWidth > 800;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture; scene.environmentIntensity = .25;
    const sun = new THREE.DirectionalLight(0xffd9a8, 3.2); sun.position.set(-4, 5, 6); sun.castShadow = true; sun.shadow.radius = 8; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0005; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
    const back = new THREE.DirectionalLight(0x9a7bff, 1.2); back.position.set(5, -2, -3); scene.add(sun, back);
    const tex = (draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = cv.height = 512; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const speck = (base: string, dots: string[]) => tex(c => { c.fillStyle = base; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { c.fillStyle = dots[i % dots.length]; c.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1 + Math.random() * 3); } });
    const [normals, rough] = noiseMaps();
    const std = (p: THREE.MeshStandardMaterialParameters) => rim(new THREE.MeshStandardMaterial({ roughness: .8, normalMap: normals, roughnessMap: rough, ...p }), 0x4a2c18);
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const cyl = (r: number, h: number, s = 64) => new THREE.CylinderGeometry(r, r, h, s);
    const grain = speck("#3a332f", ["#14110f", "#6a5a4c", "#8a6f55"]);
    const ceramic = rim(std({ map: grain }), 0x6a4a90, 0x8a3a18), gold = std({ color: 0xd39a55, metalness: 1, roughness: .25 }), cream = rim(std({ color: 0xf2e3c8 }), 0x553311, 0xff9a55);
    const stations = Array.from({ length: 7 }, () => { const g = new THREE.Group(); scene.add(g); return g; });
    const spin: THREE.Object3D[] = [], floaters: THREE.Object3D[] = [];
    const levitate = (p: THREE.Group) => { add(p, cyl(1.7, .55), ceramic, 0, -.6, 0); const m = add(p, cyl(.75, .38), gold, 0, .5, 0); floaters.push(m); };
    // 0: workbench seen from above
    const desk = new THREE.Group(); stations[0].add(desk); desk.rotation.x = 1.15;
    const wood = tex(c => { c.fillStyle = "#a87b4f"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(70,40,15,${Math.random() * .12})`; c.fillRect(0, Math.random() * 512, 512, 1 + Math.random() * 3); } });
    const mat = tex(c => { c.fillStyle = "#34503c"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#cfd8c055"; for (let i = 16; i < 512; i += 32) { c.strokeRect(i, -1, 0, 514); c.strokeRect(-1, i, 514, 0); } });
    add(desk, new THREE.BoxGeometry(30, .2, 18), std({ map: wood }), 0, -1.3, 0);
    add(desk, new THREE.BoxGeometry(9, .06, 6), std({ map: mat }), 1.4, -1.15, 0);
    levitate(desk);
    [[4, -1.6, .7], [-4.6, 1.4, -.5]].forEach(([x, z, a]) => { const p = new THREE.Group(); p.position.set(x, -.95, z); p.rotation.y = a; desk.add(p); add(p, cyl(.13, 3, 8), cream).rotation.z = Math.PI / 2; add(p, new THREE.ConeGeometry(.13, .5, 8), gold, 1.75, 0, 0).rotation.z = -Math.PI / 2; });
    // 1: an amber atom: glowing nucleus, orbit rings and electrons
    const time = { value: 0 };
    const cloud = (color: number, power: number, strength: number) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { t: time, c: { value: new THREE.Color(color) } },
      vertexShader: `uniform float t; varying vec3 n, v; varying float h;
        void main(){ vec3 q = normalize(position) * 5.0; h = sin(q.x * 1.3 + t) * sin(q.y * 1.7 - t * .8) * sin(q.z * 1.5 + t * .6) + .5 * sin(q.x * 3.1 - t) * sin(q.y * 2.7) * sin(q.z * 3.3 + t);
          vec4 p = modelViewMatrix * vec4(position * (1.0 + .16 * h), 1.0); v = -p.xyz; n = normalMatrix * normal; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform vec3 c; varying vec3 n, v; varying float h;
        void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(v))), ${power.toFixed(1)}); gl_FragColor = vec4(c * (f + .18 + .25 * max(h, 0.0)) * ${strength.toFixed(2)}, 1.0); }` });
    const atom = new THREE.Group(); stations[1].add(atom); spin.push(atom);
    const orb = (p: THREE.Object3D, r: number, m: THREE.Material) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 24), m); p.add(o); return o; };
    orb(atom, 1.05, cloud(0xc8763a, 1.6, .9)); orb(atom, .78, cloud(0x9a4a22, 1.0, .8)); orb(atom, .22, new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.2, 1.1) }));
    const glowLight = new THREE.PointLight(0xffa050, 12, 8); atom.add(glowLight);
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, .85, .42) });
    const electrons = [[0, 0, 0], [1.1, .5, .9], [-1.1, .4, -.9], [.3, 1.2, 1.9], [-.5, -1.1, 2.6]].map(([rx, ry, rz], i) => {
      const orbit = new THREE.Group(); orbit.rotation.set(rx, ry, rz); atom.add(orbit);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .006, 8, 200), ringMat); ring.scale.set(2.9, 1.35, 2); orbit.add(ring);
      const e = new THREE.Group(); orbit.add(e); orb(e, .2, cloud(0xffa860, 1.4, 1.3)); orb(e, .07, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.2, .5) }));
      return { e, speed: .5 + i * .11, phase: i * 1.3 };
    });
    // 2: crystal lattice
    const lat = new THREE.Group(); stations[2].add(lat); spin.push(lat);
    const ball = new THREE.SphereGeometry(.22, 32, 16);
    for (let i = 0; i < 27; i++) add(lat, ball, gold, (i % 3 - 1) * 1.3, (Math.floor(i / 3) % 3 - 1) * 1.3, (Math.floor(i / 9) - 1) * 1.3);
    for (let i = 0; i < 9; i++) { const a = (i % 3 - 1) * 1.3, b = (Math.floor(i / 3) - 1) * 1.3; add(lat, cyl(.035, 2.6, 8), cream, a, 0, b); add(lat, cyl(.035, 2.6, 8), cream, 0, a, b).rotation.z = Math.PI / 2; add(lat, cyl(.035, 2.6, 8), cream, a, b, 0).rotation.x = Math.PI / 2; }
    // 3: semiconductor die
    const chip = new THREE.Group(); stations[3].add(chip); spin.push(chip);
    add(chip, new THREE.BoxGeometry(3, 3, .35), std({ color: 0x17191c, roughness: .35 }));
    add(chip, new THREE.BoxGeometry(1.5, 1.5, .12), std({ map: mat, metalness: .8, roughness: .2 }), 0, 0, .22);
    for (let i = 0; i < 40; i++) { const k = i % 10 * .27 - 1.22, s = Math.floor(i / 10), v = s % 2 ? 1.7 : -1.7; add(chip, new THREE.BoxGeometry(s < 2 ? .1 : .45, s < 2 ? .45 : .1, .08), gold, s < 2 ? k : v, s < 2 ? v : k, 0); }
    // 4: laser
    const las = new THREE.Group(); stations[4].add(las); floaters.push(las);
    add(las, cyl(.55, 3.4), rim(new THREE.MeshPhysicalMaterial({ color: 0xff5a86, transmission: .8, thickness: 1.5, roughness: .08, emissive: 0x70102a, attenuationColor: new THREE.Color(0xff2255), attenuationDistance: 1.5 }), 0xff88aa, 0xff3366)).rotation.z = Math.PI / 2;
    [-2, 2].forEach(x => add(las, cyl(.85, .2), gold, x, 0, 0).rotation.z = Math.PI / 2);
    add(las, cyl(.06, 9, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 4, 2) }), 2, 0, 0).rotation.z = Math.PI / 2;
    // 5: levitation
    levitate(stations[5]);
    // 6: stream of electrons
    const N = 700, bits = new THREE.InstancedMesh(new THREE.SphereGeometry(.11, 12, 8), std({ color: 0x8a4f24, metalness: .6, roughness: .3 }), N); stations[6].add(bits);
    const seed = Array.from({ length: N }, () => [Math.random(), Math.random() - .5, Math.random() - .5, .4 + Math.random()]), o = new THREE.Object3D();
    // wave mode: twisting ribbons made of many fine lines
    const waves = new THREE.Group(); waves.position.y = -.6; stations[6].add(waves);
    const LINES = 46, STEPS = 220;
    for (let k = 0; k < 4; k++) {
      const pts: number[] = [];
      for (let j = 0; j < LINES; j++) for (let i = 0; i < STEPS; i++) pts.push(i / STEPS, j / (LINES - 1), k, (i + 1) / STEPS, j / (LINES - 1), k);
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      const lines = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: time },
        vertexShader: `uniform float t; varying float glow, edge;
          void main(){ float u = position.x, v = position.y - .5, k = position.z;
            float spread = sin(u * 7.0 - t * .5 + k * 2.1);
            float y = sin(u * 8.0 - t * .9 + k * 1.7 + v * 1.4) * (.75 + .45 * sin(u * 5.0 + k + t * .4)) + .25 * sin(u * 17.0 + t * .6 + v * 3.0 + k) + v * 1.7 * spread;
            float z = sin(u * 6.0 + t * .5 + k * 2.0) * 1.1 + v * 1.8 * cos(u * 8.0 - t * .3 + k);
            glow = 1.0 - abs(spread); edge = smoothstep(.0, .08, u) * (1.0 - smoothstep(.92, 1.0, u));
            gl_Position = projectionMatrix * modelViewMatrix * vec4((u - .5) * 20.0, y, z, 1.0); }`,
        fragmentShader: `varying float glow, edge;
          void main(){ vec3 c = mix(vec3(.45, .17, .05), vec3(1.0, .6, .28), glow * glow); gl_FragColor = vec4(c * (.22 + .55 * glow) * edge, 1.0); }` }));
      lines.frustumCulled = false; waves.add(lines);
    }
    const floor = mirror(); if (heavy) scene.add(floor);
    const bg = new THREE.Color(BG[0]), target = new THREE.Color(); scene.background = bg;
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    let ao: GTAOPass | undefined;
    if (heavy) { ao = new GTAOPass(scene, camera, innerWidth, innerHeight); ao.updateGtaoMaterial({ radius: .6, thickness: 1, samples: 16 }); ao.blendIntensity = .9; composer.addPass(ao); }
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .55, .5, .9));
    const haze = new ShaderPass(Haze); composer.addPass(haze);
    composer.addPass(new OutputPass());
    let mx = 0, my = 0, at = -1;
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.position.z = camera.aspect < 1 ? 22 : 13; camera.updateProjectionMatrix(); };
    addEventListener("resize", resize); addEventListener("pointermove", move); resize();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setAnimationLoop(ms => {
      const t = calm ? 0 : ms / 1000, s = Math.min(6, scrollY / innerHeight), now = Math.round(s);
      if (now !== at) target.set(BG[at = now]);
      bg.lerp(target, .06); floor.visible = s > .6 && s < 5.4; haze.uniforms.time.value = t;
      time.value = t; if (ao) ao.enabled = now !== 1 && now !== 6;
      waves.visible = w.current; bits.visible = !w.current;
      electrons.forEach(({ e, speed, phase }) => e.position.set(Math.cos(t * speed + phase) * 2.9, Math.sin(t * speed + phase) * 1.35, 0));
      stations.forEach((g, i) => { const d = i - s; g.visible = Math.abs(d) < .95; g.position.y = -d * 7; g.scale.setScalar(Math.max(.01, 1 - Math.abs(d) * .4)); });
      spin.forEach((g, i) => g.rotation.set((i ? .35 : .1) + my * .5, (i ? t * .25 : Math.sin(t * .3) * .35) + mx, 0));
      floaters.forEach((f, i) => { if (f !== las) f.position.y = .5 + Math.sin(t * 2 + i) * .12; });
      las.rotation.set(my * .3, -.35 + mx * .5, .12);
      desk.rotation.z = mx * .06;
      for (let i = 0; i < N; i++) { const [a, b, c, k] = seed[i], u = (a + t * .02 * k) % 1; o.position.set((u - .5) * 16, (.5 - u) * 6 + b * 2.4 + - 1, c * 3); o.scale.setScalar(k); o.updateMatrix(); bits.setMatrixAt(i, o.matrix); }
      bits.instanceMatrix.needsUpdate = true;
      composer.render();
    });
    return () => { removeEventListener("resize", resize); removeEventListener("pointermove", move); renderer.setAnimationLoop(null); composer.dispose(); renderer.dispose(); };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
