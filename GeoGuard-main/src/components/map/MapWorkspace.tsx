import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Habitation, RelocationSite } from '../../types/geoguard';
import { LayerControl, MapLayerState } from './LayerControl';
import { MapDrawer } from './MapDrawer';
import { Three3DHazardGlobe } from './Three3DHazardGlobe';
import { Box, Map as MapIcon } from 'lucide-react';

interface MapWorkspaceProps {
  habitations: Habitation[];
  sites: RelocationSite[];
  selectedHabitationForStudio?: Habitation | null;
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const MapWorkspace: React.FC<MapWorkspaceProps> = ({
  habitations,
  sites,
  selectedHabitationForStudio,
  onSelectHabitationForStudio,
}) => {
  const [activeMode, setActiveMode] = useState<'2d-vector' | '3d-threejs'>('3d-threejs');
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const [selectedHabitation, setSelectedHabitation] = useState<Habitation | null>(selectedHabitationForStudio || null);
  const [selectedSite, setSelectedSite] = useState<RelocationSite | null>(null);

  const [layers, setLayers] = useState<MapLayerState>({
    flood: true,
    landslide: true,
    seismic: true,
    cyclone: false,
    popDensity: true,
    infrastructure: true,
    habitations: true,
    sites: true,
    opacity: 0.75,
  });

  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (activeMode !== '2d-vector' || !mapContainerRef.current) return;

    // Initialize MapLibre map centered on Wayanad / Vizag
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '&copy; OpenStreetMap contributors',
          },
        },
        layers: [
          {
            id: 'osm-layer',
            type: 'raster',
            source: 'osm-tiles',
            minzoom: 0,
            maxzoom: 19,
            paint: {
              'raster-saturation': 0.1,
              'raster-brightness-min': 0.2,
              'raster-brightness-max': 0.9,
              'raster-contrast': 0.1,
            },
          },
        ],
      },
      center: [83.2185, 17.6868], // Visakhapatnam Flagship
      zoom: 11,
      pitch: 25,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');
    mapRef.current = map;

    return () => {
      map.remove();
    };
  }, [activeMode]);

  // Update Markers based on layers and selected items
  useEffect(() => {
    if (activeMode !== '2d-vector') return;
    const map = mapRef.current;
    if (!map) return;

    // Clear previous markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add Habitation Markers
    if (layers.habitations) {
      habitations.forEach((h) => {
        const el = document.createElement('div');
        el.className = 'group relative cursor-pointer';

        let color = '#ef4444'; // Red P1
        if (h.priority === 'P2') color = '#f59e0b';
        else if (h.priority === 'P3') color = '#0284c7';
        else if (h.priority === 'P4') color = '#10b981';

        el.innerHTML = `
          <div class="w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-transform transform group-hover:scale-125" style="background-color: ${color}20; border: 2px solid ${color}">
            <div class="w-3 h-3 rounded-full animate-ping absolute" style="background-color: ${color}"></div>
            <div class="w-2.5 h-2.5 rounded-full" style="background-color: ${color}"></div>
          </div>
          <div class="absolute bottom-9 left-1/2 -translate-x-1/2 hidden group-hover:block bg-white text-slate-900 text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-xl whitespace-nowrap border border-slate-200 z-30">
            ${h.name} (${h.priority}) — Risk ${h.vulnerability_score}/100
          </div>
        `;

        el.addEventListener('click', () => {
          setSelectedHabitation(h);
          setSelectedSite(null);
          map.flyTo({ center: h.coordinates, zoom: 13, speed: 1.2 });
        });

        const marker = new maplibregl.Marker({ element: el }).setLngLat(h.coordinates).addTo(map);
        markersRef.current.push(marker);
      });
    }

    // Add Candidate Site Markers
    if (layers.sites) {
      sites.forEach((s) => {
        const el = document.createElement('div');
        el.className = 'group relative cursor-pointer';

        el.innerHTML = `
          <div class="w-7 h-7 rounded-lg bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center shadow-md transition-transform transform group-hover:scale-125">
            <div class="w-2 h-2 rounded-sm bg-emerald-600"></div>
          </div>
          <div class="absolute bottom-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-white text-emerald-800 text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap border border-emerald-300 z-30">
            ${s.name} (Cap: ${s.max_safe_capacity.toLocaleString()})
          </div>
        `;

        el.addEventListener('click', () => {
          setSelectedSite(s);
          setSelectedHabitation(null);
          map.flyTo({ center: s.coordinates, zoom: 13, speed: 1.2 });
        });

        const marker = new maplibregl.Marker({ element: el }).setLngLat(s.coordinates).addTo(map);
        markersRef.current.push(marker);
      });
    }
  }, [habitations, sites, layers, activeMode]);

  return (
    <div className="relative w-full h-full bg-[#f4f6fc] overflow-hidden select-none flex flex-col">
      {/* Top View Mode Switcher Header */}
      <div className="absolute top-4 right-4 z-20 flex items-center bg-white/95 border border-slate-200 p-1 rounded-xl shadow-lg backdrop-blur-md text-xs font-semibold">
        <button
          onClick={() => setActiveMode('3d-threejs')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition ${
            activeMode === '3d-threejs'
              ? 'bg-brand-600 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Box className="w-4 h-4" />
          <span>3D Three.js Hazard Digital Twin</span>
        </button>

        <button
          onClick={() => setActiveMode('2d-vector')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition ${
            activeMode === '2d-vector'
              ? 'bg-brand-600 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>2D GIS Vector Map</span>
        </button>
      </div>

      {/* Main Workspace Render */}
      {activeMode === '3d-threejs' ? (
        <Three3DHazardGlobe
          habitations={habitations}
          sites={sites}
          onSelectHabitation={onSelectHabitationForStudio}
        />
      ) : (
        <div className="relative w-full h-full">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Layer Control Panel */}
          <LayerControl layers={layers} onLayerChange={setLayers} />

          {/* Map Drawer Preview */}
          <MapDrawer
            selectedHabitation={selectedHabitation}
            selectedSite={selectedSite}
            onClose={() => {
              setSelectedHabitation(null);
              setSelectedSite(null);
            }}
            onSelectHabitationForStudio={onSelectHabitationForStudio}
          />

          {/* Quick Location Fly-to Buttons */}
          <div className="absolute bottom-4 left-4 z-10 flex items-center space-x-2 bg-white/90 border border-slate-200 p-1.5 rounded-xl backdrop-blur-md text-xs shadow-md">
            <span className="text-slate-500 font-semibold px-2 text-[10px]">Jump to Region:</span>
            <button
              onClick={() => mapRef.current?.flyTo({ center: [83.2185, 17.6868], zoom: 11 })}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-brand-50 text-brand-700 border border-slate-200 font-medium transition"
            >
              Visakhapatnam (AP)
            </button>
            <button
              onClick={() => mapRef.current?.flyTo({ center: [76.13, 11.53], zoom: 11 })}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-brand-50 text-brand-700 border border-slate-200 font-medium transition"
            >
              Wayanad (Kerala)
            </button>
            <button
              onClick={() => mapRef.current?.flyTo({ center: [94.18, 26.93], zoom: 10 })}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-brand-50 text-brand-700 border border-slate-200 font-medium transition"
            >
              Majuli (Assam)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
