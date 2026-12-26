"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
export default function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a090d);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
    scene.environmentIntensity = .45;
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    const N = 3500, r = () => Math.random() * 2 - 1, TAU = Math.PI * 2;
    const forms: ((i: number) => number[])[] = [
      i => { const s = i % 2 ? .6 : -.6; return [s + r() * r() * .6, r() * r() * .8, r() * r() * .8]; },
      () => { let x; do x = r() * 1.3; while (Math.random() > Math.cos(x * 9) ** 2); return [x, r() * 1.1, r() * .1]; },
      i => { const t = Math.random() * TAU, c = .8 * Math.cos(t), d = .8 * Math.sin(t); return i % 2 ? [c - .4, d, r() * .06] : [c + .4, r() * .06, d]; },
      i => { const t = Math.random() * TAU, a = (i % 3) * 1.047, R = 1.15; return i % 8 === 0 ? [r() * .15, r() * .15, r() * .15] : [R * Math.cos(t) * Math.cos(a) - .4 * Math.sin(t) * Math.sin(a), R * Math.cos(t) * Math.sin(a) + .4 * Math.sin(t) * Math.cos(a), r() * .03]; }
    ];
    const box = new RoundedBoxGeometry(3.2, 3.2, 3.2, 5, .35);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xd9c4ff, transparent: true, opacity: .16, roughness: .08, metalness: .2, clearcoat: 1, iridescence: 1, depthWrite: false });
    const blocks = forms.map((f, k) => {
      const home = new Float32Array(N * 3); for (let i = 0; i < N; i++) home.set(f(i), i * 3);
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(home.slice(), 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: k % 2 ? 0xb58cff : 0xff8a1f, size: .032, blending: THREE.AdditiveBlending, depthWrite: false }));
      const g = new THREE.Group(); g.add(pts, new THREE.Mesh(box, glass)); g.position.y = -k * 8; scene.add(g);
      return { g, pts, geo, home };
    });
    const dust = new THREE.BufferGeometry();
    dust.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2400).map((_, i) => i % 3 === 1 ? 6 - Math.random() * 36 : r() * 9 - (i % 3 === 2 ? 3 : 0)), 3));
    scene.add(new THREE.Points(dust, new THREE.PointsMaterial({ color: 0x8d4659, size: .05 })));
    let hit = 0, mx = 0, my = 0, y = 0;
    const click = () => { hit = performance.now(); };
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
    addEventListener("resize", resize); addEventListener("measure", click); addEventListener("pointermove", move); resize();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setAnimationLoop(t => {
      const els = document.querySelectorAll<HTMLElement>(".chamber");
      if (!els.length) return;
      const raw = (scrollY - els[0].offsetTop) / els[0].offsetHeight;
      const s = Math.max(0, Math.min(3, raw));
      y += (-s * 8 - y) * .08;
      const narrow = camera.aspect < 1, z = narrow ? 17 : 10;
      camera.position.set(narrow ? 0 : -2.3, y - (narrow ? 2.2 : 0) - Math.max(0, raw - 3) * 8, z);
      const squeeze = performance.now() - hit < 900 ? .08 : 1;
      blocks.forEach((b, k) => {
        const p = b.geo.attributes.position.array as Float32Array;
        for (let i = 0; i < p.length; i++) p[i] += (b.home[i] * squeeze - p[i]) * .1;
        b.geo.attributes.position.needsUpdate = true;
        if (!calm) { b.g.rotation.set(.25 + my * .5, t * .00025 + k + mx, 0); b.pts.rotation.z = t * .0003; }
      });
      renderer.render(scene, camera);
    });
    return () => { removeEventListener("resize", resize); removeEventListener("measure", click); removeEventListener("pointermove", move); renderer.setAnimationLoop(null); renderer.dispose(); };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
