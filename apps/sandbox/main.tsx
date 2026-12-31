import { createRoot } from 'react-dom/client';
import * as echarts from 'echarts';
import L from 'leaflet';
import { Activity } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import './style.css';

const samples = [1.2, 1.4, 1.8, 1.5, 1.1, 0.8];

function RouteSample() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-10 text-slate-800">
      <h1 className="flex items-center gap-3 text-2xl font-semibold">
        <Activity className="text-teal-700" /> Route sample
      </h1>
      <p className="mt-1 mb-6 text-sm text-slate-500">Synthetic track · Wave height in metres</p>
      <div className="h-64 rounded-xl" ref={(element) => {
        if (!element) return;
        const map = L.map(element, { attributionControl: false });
        const route = L.polyline([[14, 120], [15, 121], [14, 124], [16, 126]], {
          color: '#0f766e', weight: 3,
        }).addTo(map);
        map.fitBounds(route.getBounds(), { padding: [24, 24] });
        return () => { map.remove(); };
      }} />
      <div className="mt-6 h-64" ref={(element) => {
        if (!element) return;
        const chart = echarts.init(element);
        chart.setOption({
          xAxis: { type: 'category', data: ['00', '04', '08', '12', '16', '20'] },
          yAxis: { type: 'value', name: 'm' },
          series: [{ type: 'line', data: samples, color: '#0f766e' }],
        });
        return () => chart.dispose();
      }} />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<RouteSample />);
