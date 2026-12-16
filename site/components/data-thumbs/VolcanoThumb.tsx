// Volcano Explorer: Etna's panel — status, key facts and its VEI history. Values from
// volcano-explorer public/data/volcanoes.json; colors and type from its tokens (tokens/tokens.json).
const ETNA = {
  name: "Etna", place: "Italy · Sicily", elevation: "3,329 m", type: "Stratovolcano", last: "2026",
  coords: "37.73°, 15.00°",
  eruptions: [[1669, 3], [2001, 2], [2022, 3], [2024, 2], [2025, 2], [2026, 2]] as [number, number][],
};
// the app's VEI bar color: redder with intensity (EruptionChart.jsx)
const veiColor = (vei: number) => { const t = Math.min(vei / 8, 1); return `rgb(${Math.round(120 + t * 135)},${Math.round(50 - t * 30)},30)`; };

export default function VolcanoThumb() {
  const maxVei = Math.max(...ETNA.eruptions.map(([, v]) => v));
  const stats: [string, string][] = [["Elevation", ETNA.elevation], ["Type", ETNA.type], ["Last eruption", ETNA.last], ["Eruptions rec.", String(ETNA.eruptions.length)], ["Coordinates", ETNA.coords], ["Max VEI", String(maxVei)]];
  return (
    <div className="dt dt-volcano" aria-hidden="true" data-name="Data project thumbnail" data-spec="source:volcano-explorer|status:--color-status-active|font:JetBrains Mono">
      <div className="dv-main">
        <div className="dv-tags"><span className="dv-active"><i />Active</span><span className="dv-recent">▲ Erupted in the last 6 months</span></div>
        <p className="dv-name">{ETNA.name}</p>
        <p className="dv-place">{ETNA.place}</p>
        <dl className="dv-stats">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <div className="dv-chart">
        <p className="dv-label">VEI history</p>
        <div className="dv-bars">
          {ETNA.eruptions.map(([y, v]) => (
            <span key={y}><i style={{ height: `${(v / 4) * 100}%`, background: veiColor(v) }} /><b>{y}</b></span>
          ))}
        </div>
      </div>
    </div>
  );
}
