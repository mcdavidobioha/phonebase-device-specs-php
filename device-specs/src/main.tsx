import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { type Device, deviceName, devices, specRows } from './devices';
import './styles.css';

const maxDevices = 3;
const brands = [...new Set(devices.map((device) => device.brand))];
const deviceIds = new Set(devices.map((device) => device.id));

function initialSelection() {
  const ids = new URLSearchParams(window.location.search).get('compare')?.split(',') ?? [];
  return [...new Set(ids.filter((id) => deviceIds.has(id)))].slice(0, maxDevices);
}

function DeviceCard({
  device, selected, limitReached, onToggle,
}: {
  device: Device;
  selected: boolean;
  limitReached: boolean;
  onToggle: () => void;
}) {
  return (
    <article className="device-card" data-selected={selected}>
      <div className={`device-art ${device.color}`} aria-hidden="true">
        <div className="phone"><span /><span /></div>
      </div>
      <div className="device-body">
        <p className="device-brand">{device.brand}</p>
        <h3>{device.model}</h3>
        <p className="device-summary">
          {device.displayInches.toFixed(1)}″ {device.panel} · {device.storageGb} GB
        </p>
        <button
          type="button"
          className="select-device"
          aria-label={`Compare ${deviceName(device)}`}
          aria-pressed={selected}
          disabled={limitReached && !selected}
          onClick={onToggle}
        >
          <span aria-hidden="true">{selected ? '✓' : '+'}</span>
          {selected ? 'Selected' : 'Compare'}
        </button>
      </div>
    </article>
  );
}

function App() {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('');
  const [selectedIds, setSelectedIds] = useState(initialSelection);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visibleDevices = devices.filter((device) => {
    const searchable = `${deviceName(device)} ${device.panel} ${device.chipset}`.toLowerCase();
    return (!brand || brand === device.brand) && terms.every((term) => searchable.includes(term));
  });
  const selectedDevices = selectedIds
    .map((id) => devices.find((device) => device.id === id))
    .filter((device) => device !== undefined);
  const count = selectedDevices.length;

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedIds.length) {
      url.searchParams.set('compare', selectedIds.join(','));
    } else {
      url.searchParams.delete('compare');
    }
    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, '', url);
    }
  }, [selectedIds]);

  function toggleDevice(id: string) {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((selected) => selected !== id);
      if (current.length >= maxDevices) return current;
      return [...current, id];
    });
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-content">
          <strong>Phonebase<span>.</span></strong>
          <a href="#comparison">Comparison</a>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="container">
            <p className="eyebrow">Device specs · Sample catalog</p>
            <h1>Compare phone specs<br className="wide-only" /> at a glance.</h1>
            <p>Browse the catalog and pick up to three phones to compare displays, performance, cameras, and battery life.</p>
          </div>
        </section>
        <div className="container workspace">
          <section aria-labelledby="catalog-title">
            <div className="section-heading">
              <h2 id="catalog-title">Device catalog</h2>
              <p role="status">{visibleDevices.length} {visibleDevices.length === 1 ? 'device' : 'devices'}</p>
            </div>
            <div className="filters">
              <label>
                <span>Search devices</span>
                <input type="search" value={query} placeholder="Try a model, chipset, or OLED"
                  onChange={(event) => setQuery(event.target.value)} />
              </label>
              <label>
                <span>Brand</span>
                <select value={brand} onChange={(event) => setBrand(event.target.value)}>
                  <option value="">All brands</option>
                  {brands.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
            </div>
            {visibleDevices.length ? (
              <div className="device-grid">
                {visibleDevices.map((device) => (
                  <DeviceCard key={device.id} device={device}
                    selected={selectedIds.includes(device.id)}
                    limitReached={count === maxDevices}
                    onToggle={() => toggleDevice(device.id)} />
                ))}
              </div>
            ) : (
              <p className="empty">No devices match. Try a different search or brand.</p>
            )}
          </section>
          <section id="comparison" aria-labelledby="comparison-title">
            <div className="section-heading">
              <h2 id="comparison-title">Comparison</h2>
              {count > 0 && <button className="clear" onClick={() => setSelectedIds([])}>Clear selection</button>}
            </div>
            <p className="comparison-status" role="status">
              {count} of {maxDevices} selected.
              {count === maxDevices && ' Remove a device to add another.'}
            </p>
            {count === 0 ? (
              <p className="empty">Select a device above to see its specs. Add more to compare them side by side.</p>
            ) : (
              <>
                <ul className="selection-list" aria-label="Selected devices">
                  {selectedDevices.map((device) => (
                    <li key={device.id}>
                      <button onClick={() => toggleDevice(device.id)} aria-label={`Remove ${deviceName(device)}`}>
                        {deviceName(device)} <span aria-hidden="true">×</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="share-note">Copy the page URL to share this selection.</p>
                <div className="table-wrap" role="region" aria-label="Scrollable device specifications" tabIndex={0}>
                  <table aria-label="Device specification comparison">
                    <thead>
                      <tr>
                        <th scope="col">Specification</th>
                        {selectedDevices.map((device) => <th scope="col" key={device.id}>{deviceName(device)}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {specRows.map((spec) => (
                        <tr key={spec.label}>
                          <th scope="row">{spec.label}</th>
                          {selectedDevices.map((device) => <td key={device.id}>{spec.value(device)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      </main>
      <footer className="container">Phonebase · Fictional devices and specifications for demonstration.</footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
);
