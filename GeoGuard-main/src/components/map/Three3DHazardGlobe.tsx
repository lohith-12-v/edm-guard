import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Habitation, RelocationSite } from '../../types/geoguard';
import { ShieldAlert, Layers } from 'lucide-react';

interface Three3DHazardGlobeProps {
  habitations: Habitation[];
  sites: RelocationSite[];
  onSelectHabitation: (h: Habitation) => void;
}

export const Three3DHazardGlobe: React.FC<Three3DHazardGlobeProps> = ({
  habitations,
  sites,
  onSelectHabitation,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredHabitation, setHoveredHabitation] = useState<Habitation | null>(null);
  const [viewMode, setViewMode] = useState<'3d-relief' | '3d-pillars'>('3d-pillars');

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f4f6fc');

    // Soft fog for aesthetic depth
    scene.fog = new THREE.FogExp2('#f4f6fc', 0.015);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 35, 45);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // Ambient & Directional Lighting (Light Theme Palette)
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.85);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight('#38bdf8', 1.2);
    dirLight.position.set(30, 50, 30);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight('#818cf8', 0.6);
    fillLight.position.set(-30, 20, -30);
    scene.add(fillLight);

    // Main Base Relief Terrain Plane
    const planeGeo = new THREE.PlaneGeometry(60, 60, 64, 64);
    const posAttr = planeGeo.attributes.position;

    // Generate procedural mountain terrain elevation
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z =
        Math.sin(x * 0.15) * Math.cos(y * 0.15) * 2.5 +
        Math.sin(x * 0.3 + y * 0.2) * 1.2 +
        Math.cos(x * 0.08) * 2.0;
      posAttr.setZ(i, z);
    }
    planeGeo.computeVertexNormals();

    const planeMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.7,
      metalness: 0.1,
      wireframe: viewMode === '3d-relief',
    });

    const terrainMesh = new THREE.Mesh(planeGeo, planeMat);
    terrainMesh.rotation.x = -Math.PI / 2;
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // Grid Floor Helper for Precision Digital Twin Look
    const gridHelper = new THREE.GridHelper(60, 30, '#cbd5e1', '#f1f5f9');
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    // Map latitude/longitude offsets into 3D world space
    const centerLon = 76.13;
    const centerLat = 11.53;
    const scaleFactor = 15;

    const interactiveObjects: { mesh: THREE.Mesh; data: Habitation }[] = [];

    // Create 3D Risk Beacons for Habitations
    habitations.forEach((h) => {
      const dx = (h.coordinates[0] - centerLon) * scaleFactor;
      const dz = -(h.coordinates[1] - centerLat) * scaleFactor;

      const heightVal = Math.max(1, (h.vulnerability_score / 100) * 12);
      const pillarGeo = new THREE.CylinderGeometry(0.6, 0.8, heightVal, 16);

      let colorHex = '#ef4444'; // Red P1
      if (h.priority === 'P2') colorHex = '#f59e0b';
      else if (h.priority === 'P3') colorHex = '#0284c7';
      else if (h.priority === 'P4') colorHex = '#10b981';

      const pillarMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.3,
        metalness: 0.2,
        emissive: colorHex,
        emissiveIntensity: 0.25,
      });

      const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pillarMesh.position.set(dx, heightVal / 2, dz);
      pillarMesh.castShadow = true;
      scene.add(pillarMesh);

      // Top glowing indicator sphere
      const sphereGeo = new THREE.SphereGeometry(0.8, 16, 16);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.6,
      });
      const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
      sphereMesh.position.set(dx, heightVal + 0.8, dz);
      scene.add(sphereMesh);

      interactiveObjects.push({ mesh: pillarMesh, data: h });
    });

    // Create 3D Safe Relocation Sites (Emerald Hexagonal Bases)
    sites.forEach((s) => {
      const dx = (s.coordinates[0] - centerLon) * scaleFactor;
      const dz = -(s.coordinates[1] - centerLat) * scaleFactor;

      const siteGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.8, 6);
      const siteMat = new THREE.MeshStandardMaterial({
        color: '#10b981',
        roughness: 0.2,
        emissive: '#10b981',
        emissiveIntensity: 0.4,
      });

      const siteMesh = new THREE.Mesh(siteGeo, siteMat);
      siteMesh.position.set(dx, 0.4, dz);
      siteMesh.castShadow = true;
      scene.add(siteMesh);
    });

    // Interactive Pulsing Hazard Ring
    const ringGeo = new THREE.RingGeometry(3, 3.4, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#ef4444',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const pulseRing = new THREE.Mesh(ringGeo, ringMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.set(0, 0.1, 0);
    scene.add(pulseRing);

    // Raycaster for mouse hovering
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleMouseMove = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects.map((o) => o.mesh));

      if (intersects.length > 0) {
        const matched = interactiveObjects.find((o) => o.mesh === intersects[0].object);
        if (matched) {
          setHoveredHabitation(matched.data);
          document.body.style.cursor = 'pointer';
        }
      } else {
        setHoveredHabitation(null);
        document.body.style.cursor = 'default';
      }
    };

    const handleClick = () => {
      if (hoveredHabitation) {
        onSelectHabitation(hoveredHabitation);
      }
    };

    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('click', handleClick);

    // Animation Loop
    let animationFrameId: number;
    let ringScale = 1;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Slow ambient rotation of scene
      scene.rotation.y += 0.002;

      // Pulse hazard shockwave ring
      ringScale += 0.015;
      if (ringScale > 4) ringScale = 1;
      pulseRing.scale.set(ringScale, ringScale, 1);
      (pulseRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - ringScale / 4);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        renderer.domElement.removeEventListener('click', handleClick);
      }
      renderer.dispose();
    };
  }, [habitations, sites, viewMode]);

  return (
    <div className="relative w-full h-full bg-[#f4f6fc] rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex flex-col">
      {/* 3D Canvas Viewport */}
      <div ref={containerRef} className="w-full h-full min-h-[400px] cursor-grab active:cursor-grabbing" />

      {/* Top Floating Control Bar */}
      <div className="absolute top-4 left-4 z-10 flex items-center space-x-2 bg-white/90 border border-slate-200 px-3 py-1.5 rounded-xl shadow-md backdrop-blur-md text-xs">
        <div className="flex items-center space-x-1.5 font-bold text-slate-800">
          <ShieldAlert className="w-4 h-4 text-brand-600 animate-pulse" />
          <span>GeoGuard 3D Interactive Risk Digital Twin (Three.js)</span>
        </div>

        <div className="h-4 w-px bg-slate-200 my-auto mx-1" />

        <button
          onClick={() => setViewMode(viewMode === '3d-pillars' ? '3d-relief' : '3d-pillars')}
          className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-700 font-semibold border border-slate-200 transition"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Toggle {viewMode === '3d-pillars' ? 'Wireframe Relief' : '3D Risk Pillars'}</span>
        </button>
      </div>

      {/* Bottom Floating Hover Card */}
      {hoveredHabitation && (
        <div className="absolute bottom-4 left-4 z-10 bg-white/95 border border-slate-200 p-3.5 rounded-xl shadow-xl backdrop-blur-md space-y-1 text-xs animate-in fade-in duration-150 max-w-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900">{hoveredHabitation.name}</span>
            <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-rose-50 text-rose-700 border border-rose-200">
              {hoveredHabitation.priority} {hoveredHabitation.classification}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            District: {hoveredHabitation.district} • Population: {hoveredHabitation.population.toLocaleString()}
          </p>
          <div className="flex justify-between items-center pt-1 border-t border-slate-100 text-[11px]">
            <span className="text-slate-600 font-medium">Vulnerability Index:</span>
            <strong className="text-rose-600 font-extrabold">{hoveredHabitation.vulnerability_score}/100</strong>
          </div>
          <p className="text-[10px] text-brand-600 font-semibold text-center pt-1">Click to open Relocation Studio →</p>
        </div>
      )}
    </div>
  );
};
