import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, Cpu, Package, RotateCcw, ShoppingCart, Wrench, X } from 'lucide-react';
import { Link } from 'wouter';
import { PartArtwork } from '../components/part-artwork';
import type { AssemblyPart } from '../components/pc-assembly-view';

const PcAssemblyView = lazy(() => import('../components/pc-assembly-view').then((module) => ({ default: module.PcAssemblyView })));

type Category = 'CPU' | 'Motherboard' | 'RAM' | 'GPU' | 'SSD' | 'Power supply' | 'Case' | 'Cooler';
type Part = {
  id: string; name: string; category: Category; price: number; market: number; detail: string;
  socket?: string; ramType?: string; form?: string; length?: number; watts?: number;
  draw?: number; supports?: string[]; heat?: number; capacity?: string;
};
type StockItem = { uid: string; partId: string; paid: number };
type Build = { id: string; name: string; parts: Part[]; originalCost: number; demand: number; status: 'ready' | 'sold'; sale?: { gross: number; fee: number; net: number; profit: number } };
type Entry = { id: string; kind: 'purchase' | 'assembly' | 'sale'; label: string; amount: number; note: string; at: string };
type SaveData = { cash: number; inventory: StockItem[]; builds: Build[]; ledger: Entry[] };

const STORAGE_KEY = 'panel-experts-pc-shop-v1';
const BENCH_FEE = 150;
const categories: Category[] = ['CPU', 'Motherboard', 'RAM', 'GPU', 'SSD', 'Power supply', 'Case', 'Cooler'];
const assemblyOrder: Category[] = ['Motherboard', 'CPU', 'RAM', 'SSD', 'Cooler', 'Power supply', 'GPU'];
const catalog: Part[] = [
  { id: 'cpu-01', name: 'Aster 5 7600', category: 'CPU', price: 185, market: 205, detail: '6 cores · 3.8 GHz', socket: 'AM5', draw: 95, heat: 95 },
  { id: 'cpu-02', name: 'Aster 7 7800X', category: 'CPU', price: 315, market: 350, detail: '8 cores · 4.2 GHz', socket: 'AM5', draw: 125, heat: 125 },
  { id: 'cpu-03', name: 'Northlake i5-14600', category: 'CPU', price: 265, market: 290, detail: '14 cores · 2.6 GHz', socket: 'LGA1700', draw: 145, heat: 145 },
  { id: 'mb-01', name: 'Kestrel B650M', category: 'Motherboard', price: 145, market: 165, detail: 'AM5 · mATX · DDR5', socket: 'AM5', ramType: 'DDR5', form: 'mATX' },
  { id: 'mb-02', name: 'Kestrel X670E', category: 'Motherboard', price: 245, market: 270, detail: 'AM5 · ATX · DDR5', socket: 'AM5', ramType: 'DDR5', form: 'ATX' },
  { id: 'mb-03', name: 'Foundry B760M', category: 'Motherboard', price: 155, market: 175, detail: 'LGA1700 · mATX · DDR5', socket: 'LGA1700', ramType: 'DDR5', form: 'mATX' },
  { id: 'mb-04', name: 'Foundry B760M D4', category: 'Motherboard', price: 140, market: 158, detail: 'LGA1700 · mATX · DDR4', socket: 'LGA1700', ramType: 'DDR4', form: 'mATX' },
  { id: 'ram-01', name: 'Vela 16 GB Kit', category: 'RAM', price: 48, market: 58, detail: '16 GB · DDR5 · 5600 MT/s', ramType: 'DDR5', capacity: '16 GB' },
  { id: 'ram-02', name: 'Vela 32 GB Kit', category: 'RAM', price: 82, market: 96, detail: '32 GB · DDR5 · 6000 MT/s', ramType: 'DDR5', capacity: '32 GB' },
  { id: 'ram-03', name: 'Arc 32 GB Kit', category: 'RAM', price: 70, market: 84, detail: '32 GB · DDR4 · 3600 MT/s', ramType: 'DDR4', capacity: '32 GB' },
  { id: 'gpu-01', name: 'Meridian 4060 8 GB', category: 'GPU', price: 285, market: 315, detail: '8 GB · 2-slot · 242 mm', length: 242, draw: 115 },
  { id: 'gpu-02', name: 'Meridian 4070 12 GB', category: 'GPU', price: 525, market: 575, detail: '12 GB · 2.5-slot · 300 mm', length: 300, draw: 200 },
  { id: 'gpu-03', name: 'Meridian 4080 16 GB', category: 'GPU', price: 895, market: 960, detail: '16 GB · 3-slot · 336 mm', length: 336, draw: 320 },
  { id: 'ssd-01', name: 'Pioneer NVMe 1 TB', category: 'SSD', price: 65, market: 74, detail: 'PCIe 4.0 · 1 TB', capacity: '1 TB' },
  { id: 'ssd-02', name: 'Pioneer NVMe 2 TB', category: 'SSD', price: 108, market: 124, detail: 'PCIe 4.0 · 2 TB', capacity: '2 TB' },
  { id: 'psu-01', name: 'Anchor Gold 650', category: 'Power supply', price: 84, market: 98, detail: '650 W · 80+ Gold', watts: 650 },
  { id: 'psu-02', name: 'Anchor Gold 850', category: 'Power supply', price: 125, market: 145, detail: '850 W · 80+ Gold', watts: 850 },
  { id: 'psu-03', name: 'Anchor Gold 1000', category: 'Power supply', price: 175, market: 195, detail: '1000 W · 80+ Gold', watts: 1000 },
  { id: 'case-01', name: 'Morrow Compact', category: 'Case', price: 72, market: 84, detail: 'mATX / Mini-ITX · 280 mm GPU', form: 'mATX', length: 280 },
  { id: 'case-02', name: 'Morrow Tower', category: 'Case', price: 105, market: 124, detail: 'ATX / mATX · 360 mm GPU', form: 'ATX', length: 360 },
  { id: 'case-03', name: 'Morrow Airflow XL', category: 'Case', price: 145, market: 165, detail: 'ATX / mATX · 400 mm GPU', form: 'ATX', length: 400 },
  { id: 'cool-01', name: 'Boreal Tower 120', category: 'Cooler', price: 42, market: 52, detail: 'Air · up to 150 W', supports: ['AM5', 'LGA1700'], heat: 150 },
  { id: 'cool-02', name: 'Boreal Twin 140', category: 'Cooler', price: 68, market: 79, detail: 'Dual tower · up to 200 W', supports: ['AM5', 'LGA1700'], heat: 200 },
  { id: 'cool-03', name: 'Boreal Liquid 240', category: 'Cooler', price: 98, market: 115, detail: '240 mm liquid · up to 250 W', supports: ['AM5', 'LGA1700'], heat: 250 },
];
const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
const marketDemand = (parts: Part[]) => {
  const gpu = parts.find((part) => part.category === 'GPU');
  const cpu = parts.find((part) => part.category === 'CPU');
  const ram = parts.find((part) => part.category === 'RAM');
  const storage = parts.find((part) => part.category === 'SSD');
  let index = gpu && gpu.market >= 900 ? 1.04 : gpu && gpu.market >= 500 ? 1 : 0.96;
  if (ram?.capacity === '32 GB') index += 0.02;
  if (storage?.capacity === '2 TB') index += 0.01;
  if (cpu && gpu && gpu.market / cpu.market > 3.3) index -= 0.02;
  return Math.round(index * 100) / 100;
};
const freshSave = (): SaveData => ({ cash: 10000, inventory: [], builds: [], ledger: [] });
const readSave = (storageKey: string): SaveData => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return freshSave();
    const value = JSON.parse(raw) as Partial<SaveData>;
    if (typeof value.cash !== 'number' || !Array.isArray(value.inventory) || !Array.isArray(value.builds) || !Array.isArray(value.ledger)) return freshSave();
    const validParts = new Set(catalog.map((part) => part.id));
    return {
      cash: Math.max(0, value.cash),
      inventory: value.inventory.filter((item): item is StockItem => Boolean(item && typeof item.uid === 'string' && validParts.has(item.partId) && typeof item.paid === 'number')),
      builds: value.builds.filter((build): build is Build => Boolean(build && typeof build.id === 'string' && Array.isArray(build.parts) && ['ready', 'sold'].includes(build.status) && build.parts.every((part) => validParts.has(part.id)))),
      ledger: value.ledger.filter((entry): entry is Entry => Boolean(entry && typeof entry.id === 'string' && typeof entry.amount === 'number' && typeof entry.label === 'string')),
    };
  } catch {
    return freshSave();
  }
};
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function SimulatorPage({ storageScope }: { storageScope: string }) {
  const storageKey = `${STORAGE_KEY}:${storageScope}`;
  const [save, setSave] = useState<SaveData>(() => readSave(storageKey));
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [selection, setSelection] = useState<Record<Category, string>>({} as Record<Category, string>);
  const [assemblyStep, setAssemblyStep] = useState(0);
  const [notice, setNotice] = useState('');
  const [saleBuild, setSaleBuild] = useState<Build | null>(null);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(save)); } catch { setNotice('This browser could not save locally. Free some storage and reload to keep progress.'); }
  }, [save, storageKey]);

  const counts = useMemo(() => categories.reduce((result, kind) => {
    result[kind] = save.inventory.reduce((total, item) => total + (catalog.find((part) => part.id === item.partId)?.category === kind ? 1 : 0), 0);
    return result;
  }, {} as Record<Category, number>), [save.inventory]);
  const visibleCatalog = category === 'All' ? catalog : catalog.filter((part) => part.category === category);
  const setMessage = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(''), 3800); };

  const purchase = (part: Part) => {
    if (save.cash < part.price) { setMessage(`Not enough cash for ${part.name}.`); return; }
    const item = { uid: newId(), partId: part.id, paid: part.price };
    setSave((current) => ({
      ...current, cash: current.cash - part.price, inventory: [...current.inventory, item],
      ledger: [{ id: newId(), kind: 'purchase', label: part.name, amount: -part.price, note: `Supplier purchase · ${part.category}`, at: new Date().toISOString() }, ...current.ledger],
    }));
    setMessage(`${part.name} added to inventory.`);
  };

  const inventoryByCategory = (kind: Category) => save.inventory.filter((item) => catalog.find((part) => part.id === item.partId)?.category === kind);
  const selectedParts = categories.map((kind) => {
    const item = inventoryByCategory(kind).find((entry) => entry.uid === selection[kind]) ?? inventoryByCategory(kind)[0];
    return item ? { item, part: catalog.find((part) => part.id === item.partId)! } : null;
  });
  const chosen = selectedParts.filter((entry): entry is { item: StockItem; part: Part } => Boolean(entry));
  const selectionSignature = chosen.map((entry) => entry.item.uid).join('|');
  useEffect(() => setAssemblyStep(0), [selectionSignature]);
  const assemblyParts: AssemblyPart[] = chosen.map(({ part }) => ({ id: part.id, name: part.name, category: part.category, detail: part.detail }));
  const partFor = (kind: Category) => chosen.find((entry) => entry.part.category === kind)?.part;
  const installedCategories = [...(partFor('Case') ? ['Case'] : []), ...assemblyOrder.slice(0, assemblyStep)];
  const fittedPartCount = (partFor('Case') ? 1 : 0) + assemblyStep;
  const nextCategory = assemblyOrder[assemblyStep] ?? null;
  const cpu = partFor('CPU'), board = partFor('Motherboard'), ram = partFor('RAM'), gpu = partFor('GPU'), psu = partFor('Power supply'), pcCase = partFor('Case'), cooler = partFor('Cooler');
  const estimatedLoad = (cpu?.draw ?? 0) + (gpu?.draw ?? 0) + 100;
  const checks = [
    { label: 'Required parts', ok: categories.every((kind) => Boolean(partFor(kind))), why: 'One CPU, board, RAM kit, GPU, SSD, PSU, case and cooler.' },
    { label: 'CPU socket', ok: Boolean(cpu && board && cpu.socket === board.socket), why: cpu && board ? `${cpu.socket} CPU / ${board.socket} board` : 'Choose a CPU and motherboard.' },
    { label: 'Memory standard', ok: Boolean(ram && board && ram.ramType === board.ramType), why: ram && board ? `${ram.ramType} memory / ${board.ramType} board` : 'Choose RAM and a motherboard.' },
    { label: 'Board fits case', ok: Boolean(board && pcCase && (board.form === 'mATX' || pcCase.form === 'ATX')), why: board && pcCase ? `${board.form} board / ${pcCase.form} case` : 'Choose a board and case.' },
    { label: 'Graphics clearance', ok: Boolean(gpu && pcCase && gpu.length! <= pcCase.length!), why: gpu && pcCase ? `${gpu.length} mm GPU / ${pcCase.length} mm clearance` : 'Choose a GPU and case.' },
    { label: 'Cooler supports CPU', ok: Boolean(cpu && cooler && cooler.supports?.includes(cpu.socket!)), why: cpu && cooler ? `${cooler.supports?.join(' / ')} mount / ${cpu.socket} socket` : 'Choose a cooler and CPU.' },
    { label: 'Thermal capacity', ok: Boolean(cpu && cooler && cooler.heat! >= cpu.heat!), why: cpu && cooler ? `${cooler.heat} W cooler / ${cpu.heat} W CPU rating` : 'Choose a cooler and CPU.' },
    { label: 'Power + 25% headroom', ok: Boolean(psu && psu.watts! >= estimatedLoad * 1.25), why: psu ? `${psu.watts} W PSU / ${Math.ceil(estimatedLoad * 1.25)} W target` : 'Choose a power supply.' },
  ];
  const buildReady = checks.every((check) => check.ok);
  const selectedCost = chosen.reduce((total, entry) => total + entry.item.paid, 0);
  const readyBuilds = save.builds.filter((build) => build.status === 'ready');

  const assemble = () => {
    if (!buildReady || assemblyStep < assemblyOrder.length || save.cash < BENCH_FEE) return;
    const parts = chosen.map((entry) => entry.part);
    const ids = new Set(chosen.map((entry) => entry.item.uid));
    const build: Build = { id: newId(), name: `${cpu?.name} / ${gpu?.name}`, parts, originalCost: selectedCost + BENCH_FEE, demand: marketDemand(parts), status: 'ready' };
    setSave((current) => ({
      ...current, cash: current.cash - BENCH_FEE, inventory: current.inventory.filter((item) => !ids.has(item.uid)), builds: [build, ...current.builds],
      ledger: [{ id: newId(), kind: 'assembly', label: build.name, amount: -BENCH_FEE, note: 'Bench fee · components consumed', at: new Date().toISOString() }, ...current.ledger],
    }));
    setSelection({} as Record<Category, string>);
    setAssemblyStep(0);
    setMessage('Build assembled. Your parts are now tied up in this PC.');
  };
  const installNextPart = () => {
    if (!buildReady || assemblyStep >= assemblyOrder.length) return;
    setAssemblyStep((current) => Math.min(current + 1, assemblyOrder.length));
  };

  const quote = (build: Build) => {
    const componentValue = build.parts.reduce((total, part) => total + part.market, 0);
    const gross = Math.round((componentValue * 1.12 * build.demand) / 5) * 5;
    const fee = Math.round(gross * 0.08);
    const net = gross - fee;
    return { componentValue, gross, fee, net, profit: net - build.originalCost };
  };
  const confirmSale = () => {
    if (!saleBuild) return;
    const result = quote(saleBuild);
    setSave((current) => ({
      ...current, cash: current.cash + result.net,
      builds: current.builds.map((build) => build.id === saleBuild.id ? { ...build, status: 'sold', sale: result } : build),
      ledger: [{ id: newId(), kind: 'sale', label: saleBuild.name, amount: result.net, note: `Gross ${money(result.gross)} · fee ${money(result.fee)} · ${result.profit >= 0 ? 'profit' : 'loss'} ${money(Math.abs(result.profit))}`, at: new Date().toISOString() }, ...current.ledger],
    }));
    setSaleBuild(null);
    setMessage(`Sale complete. ${money(result.net)} added to cash.`);
  };
  const reset = () => {
    if (window.confirm('Start a new shop? This permanently clears this browser’s saved game.')) {
      setSave(freshSave()); setSelection({} as Record<Category, string>); setSaleBuild(null); setMessage('New shop opened with $10,000.');
    }
  };

  return (
    <div className="simulator-shell">
      <header className="sim-topbar">
        <Link className="sim-brand" href="/dashboard" data-testid="link-simulator-home"><span className="sim-brand-mark"><Cpu size={20} /></span><span>Panel of Experts <small>SHOP FLOOR / 01</small></span></Link>
        <div className="sim-top-meta"><span className="sim-save-indicator"><i /> LOCAL SAVE</span><button className="sim-reset" onClick={reset} data-testid="button-reset-game"><RotateCcw size={14} /> New shop</button></div>
      </header>
      <section className="sim-intro">
        <div><div className="sim-eyebrow">Independent PC workshop · Day 01</div><h1>Make every<br /><em>part count.</em></h1><p>Buy carefully. Build something that fits. Sell it for more than it cost.</p></div>
        <div className="sim-capital"><span>AVAILABLE CASH</span><strong data-testid="text-cash-balance">{money(save.cash)}</strong><small>Starting capital <b>$10,000</b></small><div className="capital-rule"><i style={{ transform: `scaleX(${Math.max(0, Math.min(1, save.cash / 10000))})` }} /></div></div>
      </section>
      <div className="sim-market-note"><span className="sim-live-mark" /> SIMULATED MARKET <span>Supplier and resale prices are in-game values, not live retailer quotes.</span></div>
      {notice && <div className="sim-toast" role="status" data-testid="status-notice">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notice" data-testid="button-dismiss-notice"><X size={14} /></button></div>}

      <div className="sim-workbench">
        <section className="sim-panel parts-panel">
          <div className="sim-section-head"><div><span className="sim-index">01 / SOURCE</span><h2>Supplier catalog</h2></div><span className="sim-count">{catalog.length} PARTS</span></div>
          <div className="sim-category-tabs" aria-label="Filter catalog">
            {(['All', ...categories] as const).map((kind) => <button key={kind} className={category === kind ? 'selected' : ''} onClick={() => setCategory(kind)} data-testid={`filter-category-${kind.toLowerCase().replaceAll(' ', '-')}`}>{kind}</button>)}
          </div>
          <div className="sim-part-list">
            {visibleCatalog.map((part) => <article className="sim-part-row" key={part.id} data-testid={`card-part-${part.id}`}>
              <div className="sim-part-icon"><PartArtwork category={part.category} /></div>
              <div className="sim-part-info"><span>{part.category}</span><strong>{part.name}</strong><small>{part.detail}</small></div>
              <div className="sim-part-price"><strong>{money(part.price)}</strong><small>market {money(part.market)}</small></div>
              <button className="sim-buy-button" onClick={() => purchase(part)} disabled={save.cash < part.price} data-testid={`button-buy-${part.id}`} aria-label={`Buy ${part.name}`}><ShoppingCart size={15} /><span>Buy</span></button>
            </article>)}
          </div>
          <div className="sim-footnote">Each purchase is charged immediately and logged. Inventory is kept until used in a build.</div>
        </section>

        <section className="sim-panel assembly-panel">
          <div className="sim-section-head"><div><span className="sim-index">02 / ASSEMBLE</span><h2>Build bench</h2></div><span className="sim-fee">BENCH {money(BENCH_FEE)}</span></div>
          <p className="sim-panel-copy">Start with your selected case on the bench, then fit the internal parts into the 3D build.</p>
          <div className="sim-select-list">
            {categories.map((kind) => {
              const options = inventoryByCategory(kind);
              return <label className="sim-select-row" key={kind}><span>{kind}<b>{options.length ? `${options.length} in stock` : 'missing'}</b></span>
                <select value={selection[kind] ?? options[0]?.uid ?? ''} onChange={(event) => setSelection((current) => ({ ...current, [kind]: event.target.value }))} disabled={!options.length} data-testid={`select-part-${kind.toLowerCase().replaceAll(' ', '-')}`}>
                  {!options.length && <option value="">No parts in inventory</option>}
                  {options.map((item) => { const part = catalog.find((entry) => entry.id === item.partId)!; return <option key={item.uid} value={item.uid}>{part.name} · paid {money(item.paid)}</option>; })}
                </select>
              </label>;
            })}
          </div>
          <div className="sim-compatibility">
            <div className="sim-compat-head"><strong>Compatibility check</strong><span>{checks.filter((check) => check.ok).length}/{checks.length} PASS</span></div>
            {checks.map((check) => <div key={check.label} className={`sim-check ${check.ok ? 'pass' : 'fail'}`} data-testid={`check-${check.label.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`}><i>{check.ok ? <Check size={11} /> : <X size={11} />}</i><span><b>{check.label}</b><small>{check.why}</small></span></div>)}
          </div>
          <div className="sim-assemble-footer"><div><small>PART COST · {fittedPartCount}/8 FITTED</small><strong>{money(selectedCost)}</strong></div><button onClick={assemble} disabled={!buildReady || assemblyStep < assemblyOrder.length || save.cash < BENCH_FEE} data-testid="button-assemble"><Wrench size={15} />{!buildReady ? 'Resolve checks to build' : assemblyStep < assemblyOrder.length ? 'Fit all parts first' : save.cash < BENCH_FEE ? 'Bench fee unavailable' : 'Finish build'}</button></div>
        </section>

        <aside className="sim-side-column">
          <section className="sim-panel inventory-panel">
            <div className="sim-section-head"><div><span className="sim-index">ON HAND</span><h2>Inventory</h2></div><Package size={17} /></div>
            <div className="sim-inventory-list">{categories.map((kind) => <div key={kind} className="sim-inventory-line"><span>{kind}</span><strong>{(counts[kind] ?? 0).toString().padStart(2, '0')}</strong></div>)}</div>
            <div className="sim-inventory-total"><span>Stock value · paid</span><b>{money(save.inventory.reduce((total, item) => total + item.paid, 0))}</b></div>
          </section>
          <section className="sim-panel builds-panel">
            <div className="sim-section-head"><div><span className="sim-index">03 / TURN OVER</span><h2>Completed PCs</h2></div><span className="sim-count">{readyBuilds.length} READY</span></div>
            {!save.builds.length ? <div className="sim-empty"><span className="sim-empty-mark"><Wrench size={17} /></span><strong>No builds yet</strong><p>Your first assembled PC will appear here, ready for a buyer.</p></div> : <div className="sim-build-list">{save.builds.map((build) => <article key={build.id} className={`sim-build-card ${build.status}`} data-testid={`card-build-${build.id}`}><div className="sim-build-title"><span>{build.status === 'ready' ? 'READY TO SELL' : 'SOLD'}</span><strong>{build.name}</strong></div>{build.status === 'ready' ? <><div className="sim-build-value"><span>Estimated net</span><b>{money(quote(build).net)}</b></div><button className="sim-sell-button" onClick={() => setSaleBuild(build)} data-testid={`button-sell-${build.id}`}><ArrowUpRight size={15} /> Review offer</button></> : <div className="sim-sold-line"><Check size={13} /> Net {money(build.sale?.net ?? 0)} · {build.sale && build.sale.profit >= 0 ? 'profit' : 'loss'} {money(Math.abs(build.sale?.profit ?? 0))}</div>}</article>)}</div>}
          </section>
        </aside>
      </div>

      <Suspense fallback={<section className="pc-assembly-view pc-assembly-loading" aria-label="Loading 3D assembly bench"><span>Preparing the 3D assembly bench…</span></section>}>
        <PcAssemblyView
          parts={assemblyParts}
          installedCategories={installedCategories}
          nextCategory={nextCategory}
          canInstall={buildReady}
          onInstallNext={installNextPart}
          resetKey={selectionSignature}
        />
      </Suspense>

      <section className="sim-panel ledger-panel">
        <div className="sim-section-head"><div><span className="sim-index">CASH MOVEMENT</span><h2>Shop ledger</h2></div><span className="sim-count">{save.ledger.length.toString().padStart(2, '0')} ENTRIES</span></div>
        {!save.ledger.length ? <div className="sim-ledger-empty"><span>01</span><p>Your first supplier purchase will leave a mark here.</p><span>NO ACTIVITY</span></div> : <div className="sim-ledger-table"><div className="sim-ledger-labels"><span>ENTRY</span><span>DETAIL</span><span>DATE</span><span>AMOUNT</span></div>{save.ledger.map((entry) => <div className="sim-ledger-row" key={entry.id} data-testid={`row-ledger-${entry.id}`}><span className="sim-ledger-name"><i className={entry.amount < 0 ? 'out' : 'in'}>{entry.amount < 0 ? <ArrowUpRight size={13} /> : <ArrowDownLeft size={13} />}</i><b>{entry.label}</b></span><span className="sim-ledger-detail">{entry.note}</span><time>{new Date(entry.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</time><strong className={entry.amount < 0 ? 'negative' : 'positive'}>{entry.amount < 0 ? '−' : '+'}{money(Math.abs(entry.amount))}</strong></div>)}</div>}
      </section>
      <footer className="sim-footer"><span>THE ONE-PERSON PC SHOP SIM</span><span>SELECT WELL. FIT EVERYTHING. EARN THE MARGIN.</span></footer>

      {saleBuild && <div className="sim-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSaleBuild(null); }}>
        <section className="sim-sale-modal" role="dialog" aria-modal="true" aria-labelledby="sale-title" data-testid="dialog-sale-quote">
          <button className="sim-modal-close" onClick={() => setSaleBuild(null)} aria-label="Close offer" data-testid="button-close-sale"><X size={17} /></button>
          <div className="sim-index">BUYER OFFER / CONFIRM SALE</div><h2 id="sale-title">A real number.<br /><em>Before you let it go.</em></h2><p className="sim-sale-build-name">{saleBuild.name}</p>
          <div className="sim-quote-lines"><div><span>Component used-market value</span><b>{money(quote(saleBuild).componentValue)}</b></div><div><span>Completed-build premium</span><b>+12%</b></div><div><span>Buyer demand</span><b>{saleBuild.demand.toFixed(2)}×</b></div><div className="quote-total"><span>Gross offer</span><b>{money(quote(saleBuild).gross)}</b></div><div><span>Marketplace fee · 8%</span><b>−{money(quote(saleBuild).fee)}</b></div><div className="quote-net"><span>NET PROCEEDS</span><b>{money(quote(saleBuild).net)}</b></div><div><span>Original cost · parts + bench</span><b>{money(saleBuild.originalCost)}</b></div><div className={`quote-profit ${quote(saleBuild).profit >= 0 ? 'profit' : 'loss'}`}><span>{quote(saleBuild).profit >= 0 ? 'Projected profit' : 'Projected loss'}</span><b>{quote(saleBuild).profit < 0 ? '−' : ''}{money(Math.abs(quote(saleBuild).profit))}</b></div></div>
          <p className="sim-quote-note">Quote = component market values × 1.12 completed-build premium × buyer demand. 8% fee is deducted from gross.</p>
          <div className="sim-modal-actions"><button className="sim-cancel-button" onClick={() => setSaleBuild(null)} data-testid="button-cancel-sale">Keep the PC</button><button className="sim-confirm-sale" onClick={confirmSale} data-testid="button-confirm-sale">Sell for {money(quote(saleBuild).net)} <ArrowUpRight size={15} /></button></div>
        </section>
      </div>}
    </div>
  );
}
