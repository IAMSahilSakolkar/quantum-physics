"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
export default function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({ canvas: ref.current!, alpha: true, antialias: true });
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
    const N = 12000, r = () => Math.random() * 2 - 1, g = () => (r() + r() + r()) / 3;
    const make = (f: (i: number) => number[]) => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(f(i), i * 3); return a; };
    const shapes = [
      make(i => [(i % 2 ? 2 : -2) + g(), g() * 1.6, g() * 1.6]),
      make(() => { let x; do x = r() * 6; while (Math.random() > Math.cos(x * 2.6) ** 2 * Math.exp(-x * x / 10)); return [x, g() * 4, g() * .3]; }),
      make(i => { const t = Math.random() * 6.283, c = 2 * Math.cos(t), d = 2 * Math.sin(t); return i % 2 ? [c - 1 + g() * .3, d + g() * .3, g() * .3] : [c + 1 + g() * .3, g() * .3, d + g() * .3]; })
    ];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(shapes[0].slice(), 3));
    const mat = new THREE.PointsMaterial({ color: 0xff8a1f, size: .035, transparent: true, opacity: .6, depthWrite: false });
    const cloud = new THREE.Points(geo, mat); scene.add(cloud);
    let hit = 0;
    const click = () => { hit = performance.now(); };
    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.position.z = camera.aspect < 1 ? 18 : 11; camera.updateProjectionMatrix(); };
    addEventListener("resize", resize); addEventListener("measure", click); resize();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setAnimationLoop(t => {
      const s = Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight)) * 2;
      const k = Math.min(1, Math.floor(s)), m = THREE.MathUtils.smoothstep(s - k, 0, 1);
      const p = geo.attributes.position.array as Float32Array, squeeze = performance.now() - hit < 900 ? .05 : 1;
      for (let i = 0; i < p.length; i++) p[i] += ((shapes[k][i] + (shapes[k + 1][i] - shapes[k][i]) * m) * squeeze - p[i]) * .07;
      geo.attributes.position.needsUpdate = true;
      if (!calm) cloud.rotation.y = Math.sin(t * .0002) * .5;
      renderer.render(scene, camera);
    });
    return () => { removeEventListener("resize", resize); removeEventListener("measure", click); renderer.setAnimationLoop(null); renderer.dispose(); geo.dispose(); mat.dispose(); };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
