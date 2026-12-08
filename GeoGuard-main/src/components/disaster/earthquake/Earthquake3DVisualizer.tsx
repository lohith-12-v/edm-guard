import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BaseHazardEvent, EarthquakeSpecificData } from '../../../types/geoguard';
import { Play, Pause, RotateCcw, Layers, ShieldAlert } from 'lucide-react';

interface Earthquake3DVisualizerProps {
  earthquakes: BaseHazardEvent[];
  selectedEarthquake: BaseHazardEvent | null;
  onSelectEarthquake: (eq: BaseHazardEvent) => void;
}

export const Earthquake3DVisualizer: React.FC<Earthquake3DVisualizerProps> = ({
  earthquakes,
  selectedEarthquake,
  onSelectEarthquake,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'3d-vault' | 'cross-section'>('3d-vault');
  const [isPlayingTimeLapse, setIsPlayingTimeLapse] = useState(false);
  const [playbackSpeed] = useState<number>(1);
  const [visibleCount, setVisibleCount] = useState<number>(earthquakes.length);
  const [hoveredEq, setHoveredEq] = useState<BaseHazardEvent | null>(null);

  // Animation frame reference
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    setVisibleCount(earthquakes.length);
  }, [earthquakes]);

  // Handle Time-Lapse playback counter
  useEffect(() => {
    let interval: any;
    if (isPlayingTimeLapse) {
      interval = setInterval(() => {
        setVisibleCount((prev) => {
          if (prev >= earthquakes.length) return 1;
          return prev + 1;
        });
      }, 1200 / playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlayingTimeLapse, playbackSpeed, earthquakes.length]);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8fafc');
    scene.fog = new THREE.FogExp2('#f8fafc', 0.008);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    if (viewMode === '3d-vault') {
      camera.position.set(0, 30, 45);
      camera.lookAt(0, -5, 0);
    } else {
      // 2D Cross-Section View (looking directly from front X-Y profile)
      camera.position.set(0, -10, 50);
      camera.lookAt(0, -10, 0);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight('#38bdf8', 1.0);
    dirLight.position.set(20, 40, 20);
    scene.add(dirLight);

    // Ground Surface Plane (Zero Depth Level)
    const surfaceGeo = new THREE.PlaneGeometry(60, 60, 32, 32);
    const surfaceMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.6,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      wireframe: viewMode === 'cross-section',
    });
    const surfaceMesh = new THREE.Mesh(surfaceGeo, surfaceMat);
    surfaceMesh.rotation.x = -Math.PI / 2;
    surfaceMesh.position.y = 0;
    scene.add(surfaceMesh);

    // Surface Grid Line Overlay
    const grid = new THREE.GridHelper(60, 30, '#94a3b8', '#cbd5e1');
    grid.position.y = 0.05;
    scene.add(grid);

    // Subsurface Depth Cage Reference Planes (10km, 30km, 100km depth marks)
    const depthLevels = [10, 30, 100];
    depthLevels.forEach((d) => {
      const yPos = -(d / 150) * 20; // Scale 150km depth into 20 units down
      const depthGrid = new THREE.GridHelper(60, 15, '#e2e8f0', '#f1f5f9');
      depthGrid.position.y = yPos;
      scene.add(depthGrid);
    });

    // 3D Fault Lines (Main Central Thrust, Eastern Ghats Lineament)
    const faultMat = new THREE.LineDashedMaterial({
      color: '#ef4444',
      linewidth: 2,
      dashSize: 1,
      gapSize: 0.5,
    });

    // Fault Line 1: MCT Zone
    const mctPoints = [
      new THREE.Vector3(-25, 0.2, -10),
      new THREE.Vector3(-10, 0.2, -5),
      new THREE.Vector3(5, 0.2, 5),
      new THREE.Vector3(20, 0.2, 15),
    ];
    const mctGeo = new THREE.BufferGeometry().setFromPoints(mctPoints);
    const mctLine = new THREE.Line(mctGeo, faultMat);
    scene.add(mctLine);

    // Map Center coordinates reference (India Center ~ 78°E, 20°N)
    const centerLat = 20.0;
    const centerLng = 78.0;
    const scaleFactor = 1.2;

    const interactiveObjects: { mesh: THREE.Mesh; data: BaseHazardEvent }[] = [];
    const displayedEvents = earthquakes.slice(0, visibleCount);

    displayedEvents.forEach((eq) => {
      const typeData = eq.type_specific_data as EarthquakeSpecificData;
      const mag = typeData?.magnitude || 4.0;
      const depth = typeData?.depth_km || 10;

      // Coordinate offset
      const dx = (eq.region.lng - centerLng) * scaleFactor;
      const dz = -(eq.region.lat - centerLat) * scaleFactor;
      const dy = -(Math.min(150, depth) / 150) * 20; // Y axis depth down into ground

      // Size encoded by magnitude (M3 -> radius 0.6, M7+ -> radius 2.2)
      const radius = 0.5 + Math.max(0, (mag - 3.0) * 0.4);

      // Color encoded by magnitude
      let colorHex = '#38bdf8'; // Sky Blue M < 4.5
      if (mag >= 7.0) colorHex = '#881337'; // Deep Maroon M7+
      else if (mag >= 6.0) colorHex = '#e11d48'; // Red M6
      else if (mag >= 5.0) colorHex = '#f97316'; // Orange M5
      else if (mag >= 4.5) colorHex = '#eab308'; // Yellow M4.5

      const sphereGeo = new THREE.SphereGeometry(radius, 24, 24);
      const isSelected = selectedEarthquake?.id === eq.id;

      const sphereMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: isSelected ? 0.8 : 0.3,
        roughness: 0.2,
      });

      const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
      sphereMesh.position.set(dx, dy, dz);
      sphereMesh.castShadow = true;
      scene.add(sphereMesh);

      // Vertical Depth Guide Line (connecting epicenter sphere down to ground surface)
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(dx, 0, dz),
        new THREE.Vector3(dx, dy, dz),
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color: isSelected ? '#ef4444' : '#cbd5e1',
        transparent: true,
        opacity: isSelected ? 0.9 : 0.4,
      });
      const guideLine = new THREE.Line(lineGeo, lineMat);
      scene.add(guideLine);

      // Epicenter Surface Ring Marker
      const ringGeo = new THREE.RingGeometry(radius * 0.8, radius * 1.1, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.set(dx, 0.08, dz);
      scene.add(ringMesh);

      interactiveObjects.push({ mesh: sphereMesh, data: eq });
    });

    // Raycaster for Hover & Click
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
          setHoveredEq(matched.data);
          document.body.style.cursor = 'pointer';
        }
      } else {
        setHoveredEq(null);
        document.body.style.cursor = 'default';
      }
    };

    const handleClick = () => {
      if (hoveredEq) {
        onSelectEarthquake(hoveredEq);
      }
    };

    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('click', handleClick);

    // Render loop
    const animate = () => {
      animRef.current = requestAnimationFrame(animate);

      if (viewMode === '3d-vault') {
        scene.rotation.y += 0.0015; // Slow rotation of 3D vault
      } else {
        scene.rotation.y = 0; // Lock rotation in Cross-Section Profile
      }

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
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        renderer.domElement.removeEventListener('click', handleClick);
      }
      renderer.dispose();
    };
  }, [earthquakes, visibleCount, viewMode, selectedEarthquake]);

  return (
    <div className="relative w-full h-[460px] bg-[#f8fafc] rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex flex-col">
      {/* 3D WebGL Canvas */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Control Toolbar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pointer-events-none">
        {/* Left Info Badge */}
        <div className="pointer-events-auto flex items-center space-x-2 bg-white/90 border border-slate-200 px-3 py-1.5 rounded-xl shadow-md backdrop-blur-md text-xs font-bold text-slate-800">
          <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />
          <span>3D Subsurface Earthquake Vault (Three.js Engine)</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-brand-100 text-brand-700">
            {earthquakes.length} Events Encoded
          </span>
        </div>

        {/* Right Action Controls */}
        <div className="pointer-events-auto flex items-center space-x-2 bg-white/90 border border-slate-200 px-3 py-1 rounded-xl shadow-md backdrop-blur-md text-xs">
          {/* Cross-Section View Toggle */}
          <button
            onClick={() => setViewMode(viewMode === '3d-vault' ? 'cross-section' : '3d-vault')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-700 font-semibold border border-slate-200 transition cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-brand-600" />
            <span>{viewMode === '3d-vault' ? '2D Cross-Section View' : '3D Orbit Vault'}</span>
          </button>

          <div className="h-4 w-px bg-slate-200 my-auto" />

          {/* Time-Lapse Playback Control */}
          <button
            onClick={() => setIsPlayingTimeLapse(!isPlayingTimeLapse)}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-semibold border border-slate-200 transition cursor-pointer"
          >
            {isPlayingTimeLapse ? (
              <Pause className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-600" />
            )}
            <span>{isPlayingTimeLapse ? 'Pause Time-Lapse' : 'Play Sequence'}</span>
          </button>

          <button
            onClick={() => {
              setIsPlayingTimeLapse(false);
              setVisibleCount(earthquakes.length);
            }}
            className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            title="Reset Time-Lapse"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Subsurface Depth Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/90 border border-slate-200 px-3 py-2 rounded-xl shadow-md backdrop-blur-md text-[11px] space-y-1.5 max-w-md">
        <div className="flex items-center justify-between font-bold text-slate-800">
          <span>Depth & Magnitude Legend</span>
          <span className="text-[10px] text-slate-400 font-mono">0km — 150km Subsurface</span>
        </div>

        <div className="flex items-center space-x-3 text-[10px]">
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <span>M &lt; 4.5</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <span>M 4.5-5.9</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3.5 h-3.5 rounded-full bg-rose-600" />
            <span>M 6.0-6.9</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-4 h-4 rounded-full bg-rose-900" />
            <span>M 7.0+</span>
          </div>
        </div>
      </div>

      {/* Floating Hover Card */}
      {hoveredEq && (
        <div className="absolute bottom-4 right-4 z-10 bg-white/95 border border-slate-200 p-3.5 rounded-xl shadow-xl backdrop-blur-md space-y-1.5 text-xs max-w-xs animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1">
            <span className="font-extrabold text-slate-900">M {(hoveredEq.type_specific_data as EarthquakeSpecificData).magnitude} Earthquake</span>
            <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-rose-100 text-rose-800 border border-rose-200">
              MMI {(hoveredEq.type_specific_data as EarthquakeSpecificData).intensity_mmi}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 font-medium">{hoveredEq.title}</p>
          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 pt-1">
            <div>Depth: <strong>{(hoveredEq.type_specific_data as EarthquakeSpecificData).depth_km} km</strong></div>
            <div>District: <strong>{hoveredEq.region.district}</strong></div>
            <div className="col-span-2 truncate">Setting: <strong>{(hoveredEq.type_specific_data as EarthquakeSpecificData).tectonic_setting}</strong></div>
          </div>
          <p className="text-[10px] text-brand-600 font-bold text-center pt-1">Click to select earthquake →</p>
        </div>
      )}
    </div>
  );
};
