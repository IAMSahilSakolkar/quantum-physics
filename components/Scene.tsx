"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
export default function Scene({ wave }: { wave: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), w = useRef(wave);
  w.current = wave;
  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
    scene.environmentIntensity = .55;
    scene.fog = new THREE.Fog(0xb4b8c4, 14, 32);
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(5, 6, 4); scene.add(sun);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.001; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x4a5068, .7));
    // generated grain used as surface bumps
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const cx = cv.getContext("2d")!; cx.fillStyle = "#808080"; cx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) { const v = Math.random() * 255 | 0, r = Math.random() * 4 + .5; cx.fillStyle = `rgba(${v},${v},${v},.35)`; cx.beginPath(); cx.arc(Math.random() * 256, Math.random() * 256, r, 0, 7); cx.fill(); }
    const grain = new THREE.CanvasTexture(cv); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(3, 3);
    const snow = new THREE.MeshStandardMaterial({ color: 0xbcc3d3, roughness: .9, bumpMap: grain, bumpScale: 2.5 });
    const ice = new THREE.MeshPhysicalMaterial({ color: 0xe4efff, transmission: .96, thickness: 1.6, ior: 1.31, roughness: .14, roughnessMap: grain, bumpMap: grain, bumpScale: 1.5, clearcoat: 1, attenuationColor: new THREE.Color(0xa9c4ee), attenuationDistance: 4 });
    const line = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 });
    const add = (g: THREE.BufferGeometry, m: THREE.Material, p: THREE.Object3D, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = m !== ice; p.add(o); return o; };
    const noise = (x: number, y: number, z: number) => Math.sin(x * 4.1 + y * 2.3) * Math.sin(y * 3.7 + z * 2.9) * Math.sin(z * 4.3 + x * 1.9);
    // snowfield and block dome
    const home = new THREE.Group(); scene.add(home);
    const land = new THREE.PlaneGeometry(60, 40, 120, 80); land.rotateX(-Math.PI / 2);
    const lp = land.attributes.position;
    for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = lp.getZ(i), far = Math.min(1, Math.max(0, Math.hypot(x, z) - 4) / 8); lp.setY(i, far * (Math.sin(x * .45) * Math.cos(z * .5) * 2 + 1) + noise(x, 0, z) * .25); }
    land.computeVertexNormals(); add(land, snow, home, 0, -2.2, 0);
    const brick = new RoundedBoxGeometry(.82, .5, .42, 2, .08), loose: THREE.Mesh[] = [];
    for (let row = 0; row < 6; row++) {
      const a = row * .24, R = 2.4 * Math.cos(a), n = Math.max(4, Math.round(R * 7));
      for (let i = 0; i < n; i++) {
        const t = (i + row * .5) / n * Math.PI * 2, out = row > 2 && (i + row) % 5 === 0;
        const r = R + (out ? .45 : 0);
        const b = add(brick, snow, home, Math.sin(t) * r, -1.95 + row * .52, Math.cos(t) * r);
        b.rotation.set(0, t, 0); if (out) loose.push(b);
      }
    }
    add(new THREE.SphereGeometry(1.8, 24, 12, 0, 6.3, 0, 1.6), new THREE.MeshBasicMaterial({ color: 0xf2f7ff }), home, 0, -2, 0);
    add(new THREE.TorusGeometry(.85, .28, 8, 12, Math.PI), snow, home, 0, -1.9, 2.7);
    // ice blocks with something inside
    const cores = [new THREE.TorusKnotGeometry(.55, .16, 80, 8, 2, 3), new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), new THREE.IcosahedronGeometry(.75, 1), new THREE.TorusGeometry(.7, .25, 12, 28)];
    const blocks = cores.map((core, k) => {
      const g = new THREE.Group(); g.position.y = -(k + 1) * 12; scene.add(g);
      const geo = new THREE.IcosahedronGeometry(1.75, 24), p = geo.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + noise(v.x + k, v.y, v.z) * .2 + noise(v.x * 4, v.y * 4, v.z * 4) * .03); p.setXYZ(i, v.x * .82, v.y * 1.2, v.z * .8); }
      geo.computeVertexNormals();
      const inner = add(core, new THREE.MeshStandardMaterial({ color: 0x59627a, metalness: .7, roughness: .25, wireframe: k === 1 }), g);
      const shell = add(geo, ice, g);
      const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(2.7)), line); g.add(frame);
      return { g, inner, shell, frame };
    });
    // portal rings and a particle atom on a platform
    const end = new THREE.Group(); end.position.y = -60; scene.add(end);
    const rings = [2.9, 2.15, 1.45].map((r, k) => { const g = new THREE.Group(); end.add(g); for (let i = 0; i < 5 + k; i++) add(new THREE.TorusGeometry(r, .17, 6, 16, 6.28 / (5 + k) - .09), snow, g).rotation.z = i * 6.28 / (5 + k); return g; });
    [1.6, 2.6, 3.6].forEach((r, i) => add(new THREE.TorusGeometry(r, .05, 6, 80), new THREE.MeshBasicMaterial({ color: 0xffffff }), end, 0, -2.6 - i * .08, 0).rotation.x = Math.PI / 2);
    const N = 6000, base = new Float32Array(N * 3), geo = new THREE.BufferGeometry();
    for (let i = 0; i < N; i++) { const t = Math.random() * 6.283, a = (i % 3) * 1.047, x = Math.cos(t), y = Math.sin(t) * .34, j = () => (Math.random() - .5) * .09; base.set(i % 6 ? [x * Math.cos(a) - y * Math.sin(a) + j(), x * Math.sin(a) + y * Math.cos(a) + j(), j()] : [j() * 4, j() * 4, j() * 4], i * 3); }
    geo.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
    const atom = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x3d465e, size: .035 })); end.add(atom);
    const flakes = new THREE.BufferGeometry();
    flakes.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2400).map((_, i) => i % 3 === 1 ? 6 - Math.random() * 72 : (Math.random() - .5) * 20), 3));
    scene.add(new THREE.Points(flakes, new THREE.PointsMaterial({ color: 0xffffff, size: .04 })));
    let y = 0, mx = 0;
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - .5; };
    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
    addEventListener("resize", resize); addEventListener("pointermove", move); resize();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setAnimationLoop(ms => {
      const t = calm ? 0 : ms / 1000, s = Math.min(5, scrollY / innerHeight);
      y += (-s * 12 - y) * .09;
      camera.position.set(mx * 1.2, y + Math.max(0, 1 + y / 12) * 1.4, camera.aspect < 1 ? 17 : 11);
      camera.lookAt(0, y, 0);
      home.rotation.y = -.5 + mx * .4;
      loose.forEach((b, i) => { b.position.y += Math.sin(t * 1.5 + i) * .0015; });
      blocks.forEach((b, k) => { b.shell.rotation.set(.15, t * .18 + k + mx, -.2); b.inner.rotation.set(t * .4, t * .5, 0); b.frame.rotation.y = -t * .1; });
      rings.forEach((r, k) => { r.rotation.z = t * .12 * (k % 2 ? -1 : 1) * (k + 1); });
      const p = geo.attributes.position.array as Float32Array;
      for (let i = 0; i < p.length; i += 3) p[i + 2] = base[i + 2] + (w.current ? Math.sin(base[i] * 9 - t * 4) * .18 : 0);
      geo.attributes.position.needsUpdate = true; atom.rotation.y = t * .3;
      renderer.render(scene, camera);
    });
    return () => { removeEventListener("resize", resize); removeEventListener("pointermove", move); renderer.setAnimationLoop(null); renderer.dispose(); };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
