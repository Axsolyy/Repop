import React, { useEffect, useState } from "react";

// Ghost Hunt — Single-file React component
// Usage: paste into a React app (Vite / Next.js page) that supports Tailwind.
// Default export is the main component.

const hauntedLocations = [
  // Sample dataset. Replace or extend with your own locations or load from an API.
  { id: 1, name: "Old Willow Graveyard", country: "GB", countryName: "United Kingdom", type: "grave", lat: 51.5074, lon: -0.1278, notes: "Cold spots reported after midnight." },
  { id: 2, name: "Holloway Manor", country: "US", countryName: "United States", type: "house", lat: 40.7128, lon: -74.006, notes: "Children sometimes heard singing." },
  { id: 3, name: "Saint's End Cemetery", country: "FR", countryName: "France", type: "grave", lat: 48.8566, lon: 2.3522, notes: "A lone lantern that never goes out." },
  { id: 4, name: "Gallows Hill", country: "US", countryName: "United States", type: "grave", lat: 42.3601, lon: -71.0589, notes: "Apparitions near the old oak." },
  { id: 5, name: "Blackmoor House", country: "IE", countryName: "Ireland", type: "house", lat: 53.3498, lon: -6.2603, notes: "Doors slam with no wind." },
  { id: 6, name: "Korai Village Shrine", country: "JP", countryName: "Japan", type: "grave", lat: 35.6895, lon: 139.6917, notes: "Whispers at dawn." },
  { id: 7, name: "Saltwind Lighthouse", country: "AU", countryName: "Australia", type: "house", lat: -33.8688, lon: 151.2093, notes: "Keeper never aged." },
];

const countryList = [...new Map(hauntedLocations.map(l => [l.country, { code: l.country, name: l.countryName }])).values()];

function spookyRandomIntensity(seed = null) {
  const r = seed ? Math.abs(Math.sin(seed)) : Math.random();
  return Math.round((0.2 + r * 0.8) * 100); // between 20 and 100
}

export default function GhostHuntApp() {
  const [mode, setMode] = useState('country'); // 'country' or 'ip'
  const [chosenCountry, setChosenCountry] = useState(countryList[0]?.code || 'US');
  const [ipInput, setIpInput] = useState('');
  const [nearby, setNearby] = useState([]);
  const [selected, setSelected] = useState(null);
  const [log, setLog] = useState([]);
  const [scareLevel, setScareLevel] = useState(0);
  const [isHunting, setIsHunting] = useState(false);

  useEffect(() => {
    // When country switches, show matching locations
    if (mode === 'country') {
      const list = hauntedLocations.filter(h => h.country === chosenCountry);
      setNearby(list);
      setSelected(list[0] || null);
    }
  }, [mode, chosenCountry]);

  async function locateByIP(ip) {
    // Try a real geolocation API; falls back to a random pick from dataset if it fails.
    // Note: For production, replace with a paid API or proxy to avoid CORS limits.
    try {
      const resp = await fetch(`https://ipapi.co/${ip || ''}/json/`);
      const json = await resp.json();
      if (json && json.country) {
        return { country: json.country, lat: parseFloat(json.latitude), lon: parseFloat(json.longitude) };
      }
    } catch (e) {
      // ignore — we'll use fallback
    }
    // fallback: pick random location from dataset
    const pick = hauntedLocations[Math.floor(Math.random() * hauntedLocations.length)];
    return { country: pick.country, lat: pick.lat, lon: pick.lon };
  }

  async function handleLocate() {
    setLog([]);
    setSelected(null);
    setNearby([]);
    setScareLevel(0);
    if (mode === 'ip') {
      setIsHunting(true);
      const geo = await locateByIP(ipInput.trim());
      setChosenCountry(geo.country);
      const list = hauntedLocations.filter(h => h.country === geo.country);
      setNearby(list);
      setSelected(list[0] || null);
      addLog(`Located IP in ${geo.country}. Found ${list.length} nearby haunted sites.`);
      setIsHunting(false);
    } else {
      addLog(`Showing haunted locations in ${chosenCountry}.`);
    }
  }

  function addLog(msg) {
    setLog(l => [{ time: new Date().toLocaleTimeString(), msg }, ...l].slice(0, 50));
  }

  function startHunt(loc) {
    setSelected(loc);
    addLog(`Started hunt at ${loc.name} (${loc.type}).`);
    setScareLevel(0);
    setIsHunting(true);

    // Simulate a progressing hunt with intervals
    let steps = 0;
    const seed = loc.id + Date.now();
    const iv = setInterval(() => {
      steps += 1;
      const intensity = spookyRandomIntensity(seed + steps);
      setScareLevel(intensity);
      addLog(`EMF spike: ${intensity}%`);
      if (steps >= 6 || intensity > 90) {
        clearInterval(iv);
        setIsHunting(false);
        addLog(intensity > 90 ? 'Something answered back!' : 'Hunt ended.');
      }
    }, 1200);
  }

  function QuickPick() {
    const pick = hauntedLocations[Math.floor(Math.random() * hauntedLocations.length)];
    setMode('country');
    setChosenCountry(pick.country);
    setSelected(pick);
    setNearby(hauntedLocations.filter(h => h.country === pick.country));
    addLog(`Quick pick: ${pick.name} in ${pick.countryName}`);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black text-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold">👻 GhostHunt — choose a country or IP</h1>
          <button onClick={QuickPick} className="bg-purple-700 hover:bg-purple-600 px-4 py-2 rounded-lg">Quick Pick</button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 md:col-span-1 bg-gray-900/40 p-4 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-3">Mode</h2>
            <div className="flex gap-3 mb-4">
              <button onClick={() => setMode('country')} className={`px-3 py-2 rounded ${mode==='country' ? 'bg-green-600 text-black' : 'bg-gray-800'}`}>By Country</button>
              <button onClick={() => setMode('ip')} className={`px-3 py-2 rounded ${mode==='ip' ? 'bg-green-600 text-black' : 'bg-gray-800'}`}>By IP</button>
            </div>

            {mode === 'country' && (
              <div>
                <label className="block text-sm mb-2">Choose country</label>
                <select value={chosenCountry} onChange={e => setChosenCountry(e.target.value)} className="w-full bg-gray-800 p-2 rounded mb-3">
                  {countryList.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
                </select>

                <button onClick={handleLocate} className="w-full bg-indigo-600 py-2 rounded">Find haunted places</button>
              </div>
            )}

            {mode === 'ip' && (
              <div>
                <label className="block text-sm mb-2">Enter IP (or leave blank to autodetect)</label>
                <input value={ipInput} onChange={e => setIpInput(e.target.value)} placeholder="e.g. 8.8.8.8" className="w-full bg-gray-800 p-2 rounded mb-3" />
                <button onClick={handleLocate} className="w-full bg-indigo-600 py-2 rounded">Locate & show haunted</button>
                <p className="mt-2 text-xs text-gray-400">Tip: This demo tries ipapi.co for free geolocation; for production use a paid provider or server-side proxy.</p>
              </div>
            )}

            <div className="mt-4 border-t border-gray-700 pt-3">
              <h3 className="font-semibold">Nearby/Results</h3>
              {nearby.length===0 && <p className="text-sm text-gray-400">No results yet — click Find haunted places.</p>}
              <ul className="mt-2 space-y-2 max-h-48 overflow-auto">
                {nearby.map(l => (
                  <li key={l.id} className="p-2 bg-gray-800 rounded flex items-center justify-between">
                    <div>
                      <div className="font-medium">{l.name}</div>
                      <div className="text-xs text-gray-400">{l.type} — {l.notes}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => startHunt(l)} className="px-2 py-1 bg-red-600 rounded">Hunt</button>
                      <button onClick={() => setSelected(l)} className="px-2 py-1 bg-gray-700 rounded">View</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 bg-gray-900/30 p-4 rounded-xl shadow-lg">
            <div className="flex items-start gap-6">
              <div className="flex-1">
                <h2 className="text-xl font-semibold">Location</h2>
                {!selected && <p className="text-sm text-gray-400">Select a haunted location to see details and start a hunt.</p>}

                {selected && (
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-800 rounded">
                      <h3 className="font-bold text-lg">{selected.name}</h3>
                      <div className="text-sm text-gray-400">{selected.countryName || selected.country} • {selected.type}</div>
                      <p className="mt-2 text-gray-300">{selected.notes}</p>

                      <div className="mt-4">
                        <button onClick={() => startHunt(selected)} disabled={isHunting} className="px-4 py-2 bg-red-600 rounded mr-2">Start Hunt</button>
                        <button onClick={() => { addLog(`Pinned ${selected.name}`); }} className="px-4 py-2 bg-gray-700 rounded">Pin</button>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-800 rounded">
                      <h4 className="font-semibold">EMF Meter</h4>
                      <div className="w-full h-3 bg-gray-700 rounded mt-3 overflow-hidden">
                        <div style={{ width: `${scareLevel}%` }} className="h-3 bg-gradient-to-r from-green-400 via-yellow-400 to-red-600" />
                      </div>
                      <div className="mt-2 text-sm">Intensity: {scareLevel}%</div>

                      <div className="mt-4">
                        <h5 className="font-semibold">Fake Map Preview</h5>
                        <div className="mt-2 h-36 bg-black/40 rounded flex items-center justify-center text-gray-400">Map preview (lat: {selected.lat}, lon: {selected.lon})</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <h3 className="font-semibold">Hunt Log</h3>
                  <div className="mt-2 bg-gray-800 p-3 rounded max-h-40 overflow-auto text-sm">
                    {log.length===0 && <div className="text-gray-400">Logs will appear here.</div>}
                    <ul>
                      {log.map((l, i) => (
                        <li key={i} className="mb-1"><span className="text-xs text-gray-500">[{l.time}]</span> {l.msg}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <aside className="w-48">
                <div className="p-3 bg-gray-800 rounded mb-3 text-center">
                  <div className="text-sm text-gray-400">Hunting Status</div>
                  <div className="text-2xl font-bold mt-2">{isHunting ? 'ACTIVE' : 'IDLE'}</div>
                </div>

                <div className="p-3 bg-gray-800 rounded">
                  <div className="text-sm text-gray-400">Filters</div>
                  <div className="mt-2 flex flex-col gap-2">
                    <label className="text-xs">Type</label>
                    <select onChange={e => setNearby(cur => hauntedLocations.filter(h => h.country===chosenCountry && (e.target.value==='any' ? true : h.type===e.target.value)))} className="bg-gray-700 p-1 rounded">
                      <option value="any">Any</option>
                      <option value="grave">Grave</option>
                      <option value="house">House</option>
                    </select>
                  </div>
                </div>

              </aside>
            </div>
          </div>
        </section>

        <footer className="mt-8 text-center text-sm text-gray-500">This is a demo ghost-hunting site. Replace the dataset with your own list or wire up real geolocation APIs and a map provider for production use.</footer>
      </div>
    </div>
  );
}
