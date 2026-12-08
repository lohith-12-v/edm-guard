import React, { useEffect, useRef } from 'react';
import { BaseHazardEvent, EarthquakeSpecificData } from '../../../types/geoguard';
import { Activity, Info } from 'lucide-react';

interface SeismographWaveformProps {
  selectedEarthquake: BaseHazardEvent | null;
}

export const SeismographWaveform: React.FC<SeismographWaveformProps> = ({ selectedEarthquake }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const typeData = selectedEarthquake?.type_specific_data as EarthquakeSpecificData;
  const mag = typeData?.magnitude || 5.0;
  const depth = typeData?.depth_km || 10;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerY = height / 2;

    ctx.clearRect(0, 0, width, height);

    // Draw grid background
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Zero baseline
    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    // Waveform rendering setup
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.8;
    ctx.beginPath();

    const pArrival = Math.round(width * 0.25);
    const sArrival = Math.round(width * 0.50);
    const ampScale = Math.min(height * 0.42, (mag / 7.0) * (height * 0.4));

    for (let x = 0; x < width; x++) {
      let yOffset = 0;
      if (x < pArrival) {
        // Micro ambient noise before P-wave
        yOffset = (Math.sin(x * 0.8) + Math.cos(x * 1.5)) * 1.5;
      } else if (x >= pArrival && x < sArrival) {
        // High frequency, medium amplitude P-wave
        const t = x - pArrival;
        yOffset = Math.sin(t * 0.4) * (ampScale * 0.35) * Math.exp(-t * 0.015);
      } else {
        // High amplitude S-wave & surface coda waves
        const t = x - sArrival;
        yOffset = Math.sin(t * 0.15) * ampScale * Math.exp(-t * 0.008);
      }

      const y = centerY + yOffset;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw P-wave and S-wave markers
    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 10px sans-serif';

    // P-wave marker
    ctx.strokeStyle = '#0284c7';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(pArrival, 10);
    ctx.lineTo(pArrival, height - 10);
    ctx.stroke();
    ctx.fillText('P-Wave Arrival', pArrival + 4, 20);

    // S-wave marker
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(sArrival, 10);
    ctx.lineTo(sArrival, height - 10);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillText('S-Wave Peak (Max Shaking)', sArrival + 4, 20);
    ctx.setLineDash([]);
  }, [selectedEarthquake, mag, depth]);

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-brand-600" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Seismographic Waveform Trace (P/S Arrival Profile)
          </h3>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200">
          Simulated Representative Waveform
        </span>
      </div>

      <div className="relative w-full overflow-x-auto">
        <canvas ref={canvasRef} width={650} height={120} className="w-full h-[120px] rounded-xl bg-slate-50 border border-slate-200" />
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
        <div className="flex items-center space-x-1">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <span>Event Magnitude: <strong>Mw {mag}</strong> • Focal Depth: <strong>{depth} km</strong></span>
        </div>
        <span className="text-[10px] text-slate-400">P-S interval indicates distance to station</span>
      </div>
    </div>
  );
};
