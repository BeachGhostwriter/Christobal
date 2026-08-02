'use client';
import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Node, flattenSites } from './data';

const C = {
  danger: '#e05545', warn: '#f0a830', success: '#2ecc71', accent: '#3b9eff',
};

function vulnColor(v: number): number {
  if (v >= 0.45) return 0xe05545;
  if (v >= 0.35) return 0xf0a830;
  if (v >= 0.25) return 0x3b9eff;
  return 0x2ecc71;
}

function latLngToVec3(lat: number, lng: number, r: number): THREE.Vector3 {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  );
}

interface Props {
  portfolioNode: Node;
  selectedPath: string[];
}

export default function GlobeView({ portfolioNode, selectedPath }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const W = el.clientWidth || 500;
    const H = el.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000);
    camera.position.z = 2.8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    // Globe
    const geo = new THREE.SphereGeometry(1, 64, 64);
    const mat = new THREE.MeshPhongMaterial({
      color: 0x182a3c, emissive: 0x0a1520, specular: 0x1e3550,
      shininess: 30, transparent: true, opacity: 0.95,
    });
    const globe = new THREE.Mesh(geo, mat);
    scene.add(globe);

    // Wireframe overlay
    const wfGeo = new THREE.SphereGeometry(1.002, 24, 24);
    const wfMat = new THREE.MeshBasicMaterial({ color: 0x1e3550, wireframe: true, transparent: true, opacity: 0.15 });
    scene.add(new THREE.Mesh(wfGeo, wfMat));

    // Atmosphere glow
    const atmGeo = new THREE.SphereGeometry(1.08, 32, 32);
    const atmMat = new THREE.MeshBasicMaterial({
      color: 0x1a4a7c, transparent: true, opacity: 0.12, side: THREE.BackSide,
    });
    scene.add(new THREE.Mesh(atmGeo, atmMat));

    // Lights
    scene.add(new THREE.AmbientLight(0x334455, 0.8));
    const sun = new THREE.DirectionalLight(0x6699cc, 1.2);
    sun.position.set(5, 3, 5);
    scene.add(sun);

    // Site markers
    const sites = flattenSites(portfolioNode);
    const markerGroup = new THREE.Group();
    scene.add(markerGroup);

    sites.forEach(([, node]) => {
      if (!node.lat || !node.lng || !node.vuln) return;
      const pos = latLngToVec3(node.lat, node.lng, 1.02);
      const col = vulnColor(node.vuln);
      const size = 0.006 + Math.sqrt((node.assets || 10) / 5000) * 0.025;

      const mGeo = new THREE.SphereGeometry(size, 8, 8);
      const mMat = new THREE.MeshBasicMaterial({ color: col });
      const marker = new THREE.Mesh(mGeo, mMat);
      marker.position.copy(pos);
      markerGroup.add(marker);

      // Halo ring
      const rGeo = new THREE.RingGeometry(size * 1.5, size * 2, 12);
      const rMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.position.copy(pos);
      ring.lookAt(new THREE.Vector3(0, 0, 0));
      markerGroup.add(ring);
    });

    // Auto-rotate
    let animId: number;
    let isDragging = false;
    let prevX = 0;
    let rotY = 0.3;

    function onMouseDown(e: MouseEvent) { isDragging = true; prevX = e.clientX; }
    function onMouseUp() { isDragging = false; }
    function onMouseMove(e: MouseEvent) {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      globe.rotation.y += dx * 0.005;
      markerGroup.rotation.y += dx * 0.005;
      rotY = 0;
    }

    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);

    function animate() {
      animId = requestAnimationFrame(animate);
      if (!isDragging) {
        globe.rotation.y += 0.002;
        markerGroup.rotation.y += 0.002;
      }
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [portfolioNode]);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div ref={mountRef} style={{ width: '100%', height: 420, borderRadius: 8, overflow: 'hidden' }} />
      {/* Legend */}
      <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {[
          { col: C.success, label: 'Low (<25%)' },
          { col: C.accent,  label: 'Moderate (25-35%)' },
          { col: C.warn,    label: 'High (35-45%)' },
          { col: C.danger,  label: 'Critical (>45%)' },
        ].map(({ col, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: 'rgba(176,196,216,0.8)' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: col }} />
            {label}
          </div>
        ))}
      </div>
      <p style={{ position: 'absolute', top: 8, right: 12, fontSize: 9, color: 'rgba(86,115,144,0.7)', fontStyle: 'italic' }}>
        drag to rotate
      </p>
    </div>
  );
}
