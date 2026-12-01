'use client';
// ანაზღაურების კალკულატორი: სამუშაოების ფასების სიიდან ითვლის, რას იხდის კლიენტი,
// რას იღებს თანამშრომელი ხელზე (60%), რამდენია 1% გადასახადი (იხდის კომპანია) და რა რჩება კომპანიას.
import { useEffect, useMemo, useState } from 'react';
import AppShell from '@/components/Layout/AppShell';
import { useApp } from '@/context/AppContext';
import {
  LABOR_RATES, EMPLOYEE_SHARE, ENTREPRENEUR_TAX, RATES_VALID_FROM, calcLines,
} from '@/lib/labor-rates';

const DRAFT_KEY = 'smartpro-labor-calc-draft';
const fmt = n => `${(Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₾`;
const num = { fontFamily: 'var(--font-latin)', whiteSpace: 'nowrap' };

export default function LaborCalculatorPage() {
  const { user } = useApp();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  const [qty, setQty] = useState({});
  const [prices, setPrices] = useState({});
  const [title, setTitle] = useState('');
  const [search, setSearch] = useState('');
  const [onlySelected, setOnlySelected] = useState(false);

  // მონახაზი ინახება მხოლოდ ამ ბრაუზერში
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (d) { setQty(d.qty || {}); setPrices(d.prices || {}); setTitle(d.title || ''); }
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ qty, prices, title })); } catch {}
  }, [qty, prices, title]);

  const lines = useMemo(
    () => Object.keys(qty).map(id => ({ id, qty: qty[id], price: prices[id] })),
    [qty, prices]
  );
  const { rows, totals } = useMemo(() => calcLines(lines), [lines]);
  const rowById = useMemo(() => Object.fromEntries(rows.map(r => [r.id, r])), [rows]);

  const q = search.trim().toLowerCase();
  const groups = LABOR_RATES
    .map(g => ({
      ...g,
      items: g.items.filter(it =>
        (!q || it.name.toLowerCase().includes(q) || g.label.toLowerCase().includes(q))
        && (!onlySelected || rowById[it.id])),
    }))
    .filter(g => g.items.length);

  const setQ = (id, v) => {
    const n = Math.max(0, Number(v) || 0);
    setQty(prev => {
      const next = { ...prev };
      if (n > 0) next[id] = n; else delete next[id];
      return next;
    });
  };
  const step = (id, d) => setQ(id, (Number(qty[id]) || 0) + d);
  const clearAll = () => { setQty({}); setPrices({}); setTitle(''); };

  return (
    <AppShell>
      <div className="page-header no-print">
        <div>
          <div className="page-title">ანაზღაურების კალკულატორი</div>
          <div className="page-subtitle">
            ფასების სია მოქმედებს {RATES_VALID_FROM.split('-').reverse().join('.')}-დან · თანამშრომელს ხელზე {Math.round(EMPLOYEE_SHARE * 100)}%,
            {' '}{Math.round(ENTREPRENEUR_TAX * 100)}% გადასახადს იხდის კომპანია · ფასები მხოლოდ სამუშაოზეა, მასალის გარეშე
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={clearAll} disabled={!rows.length && !title}>გასუფთავება</button>
          <button className="btn btn-primary btn-sm" onClick={() => window.print()} disabled={!rows.length}>🖨 ბეჭდვა</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon">🧾</div>
          <div className="stat-value" style={num}>{fmt(totals.client)}</div>
          <div className="stat-label">კლიენტი იხდის</div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">💵</div>
          <div className="stat-value" style={num}>{fmt(totals.employeeNet)}</div>
          <div className="stat-label">თანამშრომელს ხელზე ({Math.round(EMPLOYEE_SHARE * 100)}%)</div>
        </div>
        <div className="stat-card stat-yellow">
          <div className="stat-icon">🏛</div>
          <div className="stat-value" style={num}>{fmt(totals.tax)}</div>
          <div className="stat-label">1% გადასახადი · სულ ერიცხება {fmt(totals.employeeGross)}</div>
        </div>
        {isAdmin && (
          <div className="stat-card stat-purple">
            <div className="stat-icon">🏢</div>
            <div className="stat-value" style={num}>{fmt(totals.company)}</div>
            <div className="stat-label">კომპანიას რჩება</div>
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <div className="card print-area" style={{ marginBottom: 14 }}>
          <div className="card-header">
            <span className="card-title">არჩეული სამუშაოები{title ? ` — ${title}` : ''}</span>
            <span style={{ color: 'var(--text2)', fontSize: 12 }}>{rows.length} სტრიქონი</span>
          </div>
          <div className="card-body">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>სამუშაო</th>
                    <th style={{ textAlign: 'right' }}>რაოდენობა</th>
                    <th style={{ textAlign: 'right' }}>ერთეულის ფასი</th>
                    <th style={{ textAlign: 'right' }}>კლიენტი იხდის</th>
                    <th style={{ textAlign: 'right' }}>ხელზე</th>
                    <th style={{ textAlign: 'right' }}>ერიცხება (1%-ით)</th>
                    {isAdmin && <th style={{ textAlign: 'right' }}>კომპანიას</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.id}>
                      <td>{r.name}<div style={{ color: 'var(--text3)', fontSize: 11 }}>{r.groupLabel}</div></td>
                      <td style={{ ...num, textAlign: 'right' }}>{r.qty} {r.unit}</td>
                      <td style={{ ...num, textAlign: 'right' }}>{fmt(r.unitPrice)}</td>
                      <td style={{ ...num, textAlign: 'right' }}>{fmt(r.client)}</td>
                      <td style={{ ...num, textAlign: 'right', color: 'var(--success)', fontWeight: 700 }}>{fmt(r.employeeNet)}</td>
                      <td style={{ ...num, textAlign: 'right' }}>{fmt(r.employeeGross)}</td>
                      {isAdmin && <td style={{ ...num, textAlign: 'right' }}>{fmt(r.company)}</td>}
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 700 }}>
                    <td colSpan={3}>სულ</td>
                    <td style={{ ...num, textAlign: 'right' }}>{fmt(totals.client)}</td>
                    <td style={{ ...num, textAlign: 'right', color: 'var(--success)' }}>{fmt(totals.employeeNet)}</td>
                    <td style={{ ...num, textAlign: 'right' }}>{fmt(totals.employeeGross)}</td>
                    {isAdmin && <td style={{ ...num, textAlign: 'right' }}>{fmt(totals.company)}</td>}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <div className="card no-print">
        <div className="card-header">
          <span className="card-title">სამუშაოების ფასები</span>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text2)' }}>
            <input type="checkbox" checked={onlySelected} onChange={e => setOnlySelected(e.target.checked)} />
            მხოლოდ არჩეული
          </label>
        </div>
        <div className="card-body">
          <div className="frow">
            <div className="fg">
              <label>ობიექტი ან კლიენტი (არასავალდებულო)</label>
              <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="მაგალითად: ვაკე, ბინა 12" />
            </div>
            <div className="fg">
              <label>ძებნა</label>
              <input className="input" value={search} onChange={e => setSearch(e.target.value)} placeholder="მაგალითად: შტრობა, კამერა, Wi-Fi" />
            </div>
          </div>

          {groups.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🔍</div>
              <div className="empty-title">სამუშაო ვერ მოიძებნა</div>
              <div className="empty-desc">სცადეთ სხვა სიტყვა ან მოხსენით „მხოლოდ არჩეული“</div>
            </div>
          ) : groups.map(g => (
            <div key={g.id} style={{ marginTop: 14 }}>
              <div style={{ fontWeight: 700, color: 'var(--accent)', marginBottom: 6 }}>{g.icon} {g.label}</div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>სამუშაო</th>
                      <th>ერთეული</th>
                      <th style={{ textAlign: 'right' }}>ფასი</th>
                      <th style={{ textAlign: 'right' }}>ხელზე</th>
                      <th style={{ textAlign: 'center', width: 150 }}>რაოდენობა</th>
                      <th style={{ textAlign: 'right' }}>ჯამი</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.items.map(it => {
                      const r = rowById[it.id];
                      const individual = it.price == null;
                      return (
                        <tr key={it.id} style={r ? { background: 'rgba(201,154,74,0.08)' } : undefined}>
                          <td>{it.name}</td>
                          <td style={{ color: 'var(--text2)' }}>{it.unit}</td>
                          <td style={{ ...num, textAlign: 'right' }}>
                            {individual ? (
                              <input
                                type="number" min="0" className="input" style={{ width: 110, textAlign: 'right' }}
                                placeholder="ფასი ₾" value={prices[it.id] ?? ''}
                                onChange={e => setPrices(p => ({ ...p, [it.id]: e.target.value }))}
                              />
                            ) : fmt(it.price)}
                          </td>
                          <td style={{ ...num, textAlign: 'right', color: 'var(--success)' }}>
                            {individual
                              ? (prices[it.id] ? fmt(Number(prices[it.id]) * EMPLOYEE_SHARE) : 'ინდივიდუალურად')
                              : fmt(it.price * EMPLOYEE_SHARE)}
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                              <button className="btn btn-ghost btn-xs btn-icon" onClick={() => step(it.id, -1)} aria-label="შემცირება">−</button>
                              <input
                                type="number" min="0" className="input" style={{ width: 64, textAlign: 'center' }}
                                value={qty[it.id] ?? ''} placeholder="0"
                                onChange={e => setQ(it.id, e.target.value)}
                              />
                              <button className="btn btn-ghost btn-xs btn-icon" onClick={() => step(it.id, 1)} aria-label="გაზრდა">+</button>
                            </div>
                          </td>
                          <td style={{ ...num, textAlign: 'right', fontWeight: r ? 700 : 400 }}>{r ? fmt(r.client) : '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
