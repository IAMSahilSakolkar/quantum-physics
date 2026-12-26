"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
export default function Scene({ wave, color }: { wave: boolean; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null), mode = useRef({ wave, color });
  mode.current = { wave, color };
  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({ canvas: ref.current! });
    renderer.setPixelRatio(.3);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    scene.background = new THREE.Color(0x0d080b);
    const lamp = new THREE.PointLight(0xffc27a, 60); lamp.position.set(-3, 3, 3);
    scene.add(lamp, new THREE.AmbientLight(0x775566, 1.5));
    const box = (w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, flatShading: true })); m.position.set(x, y, z); scene.add(m); return m; };
    box(14, .3, 6, 0x2a1a1c, 0, -2); box(2.6, .5, 2, 0x223044, 0, -1.5);
    const magnet = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .45, 10), new THREE.MeshStandardMaterial({ color: 0xc9a15a, flatShading: true }));
    scene.add(magnet);
    for (let i = 0; i < 90; i++) box(.18, .24, .05, Math.random() < .2 ? 0xffd27a : 0x1d1a2a, (i % 15) * .7 - 5, Math.floor(i / 15) * .7 - .6, -5);
    const ice = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .2, roughness: .1, flatShading: true });
    const cubes = [[-4.6, 1.6], [-3.4, -.7], [3.2, 2], [4.4, -.2]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.7, 0), ice); m.position.set(x, y, -1.5); scene.add(m); return m; });
    const N = 900, pos = new Float32Array(N * 3), geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: .09 }); scene.add(new THREE.Points(geo, mat));
    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.position.set(0, .4, camera.aspect < 1 ? 15 : 8); camera.updateProjectionMatrix(); };
    addEventListener("resize", resize); resize();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setAnimationLoop(ms => {
      const t = calm ? 0 : ms / 1000;
      magnet.position.y = -.2 + Math.sin(t * 2) * .12; magnet.rotation.y = t;
      cubes.forEach((c, i) => { c.rotation.set(t * .2 + i, t * .3, 0); c.position.y += Math.sin(t + i) * .002; });
      mat.color.set(mode.current.color);
      for (let i = 0; i < N; i++) {
        const line = i % 15, u = ((Math.floor(i / 15) / 60 + t * .08) % 1) * 2 - 1, side = (line - 7) / 7;
        const bulge = Math.exp(-u * u * 8) * Math.sign(side || 1) * (1.3 - Math.abs(side));
        pos.set([side * 2.4 + bulge + (mode.current.wave ? Math.sin(u * 14 - t * 4) * .15 : 0), u * 3.4 - .4, -.3], i * 3);
      }
      geo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    });
    return () => { removeEventListener("resize", resize); renderer.setAnimationLoop(null); renderer.dispose(); };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
