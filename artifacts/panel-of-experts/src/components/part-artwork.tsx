export function PartArtwork({ category }: { category: string }) {
  const normalized = category.toLowerCase();
  const kind = normalized.includes('motherboard') ? 'Motherboard'
    : normalized.includes('power') || normalized.includes('psu') ? 'Power supply'
      : normalized.includes('cool') ? 'Cooler'
        : normalized.includes('case') ? 'Case'
          : normalized.includes('cpu') || normalized.includes('processor') ? 'CPU'
            : normalized.includes('ram') || normalized.includes('memory') ? 'RAM'
              : normalized.includes('gpu') || normalized.includes('graphics') ? 'GPU'
                : normalized.includes('ssd') || normalized.includes('storage') ? 'SSD' : category;
  return <svg className={`pc-part-artwork pc-art-${kind.toLowerCase().replaceAll(' ', '-')}`} viewBox="0 0 96 72" fill="none" role="img" aria-label={`${kind} component illustration`}>
    <path d="M9 58h78" stroke="#d9c3bd" strokeWidth="1" />
    {kind === 'CPU' && <><path d="M30 14h36v36H30z" fill="#d2c5b7" stroke="#6d4d52" strokeWidth="2" /><path d="M37 21h22v22H37z" fill="#b8a98f" stroke="#a52e44" strokeWidth="2" />{[0, 1, 2, 3].map((n) => <path key={n} d={`M${34 + n * 9} 9v5M${34 + n * 9} 50v5`} stroke="#a52e44" strokeWidth="2" />)}</>}
    {kind === 'Motherboard' && <><path d="M21 8h51v56H21z" fill="#668272" stroke="#49353c" strokeWidth="2" /><path d="M34 20h17v17H34z" fill="#c9bbaa" stroke="#49353c" strokeWidth="2" /><path d="M57 17v27m6-27v27M28 47h31M26 54h13" stroke="#e6c998" strokeWidth="3" /></>}
    {kind === 'RAM' && <>{[0, 1].map((n) => <g key={n} transform={`translate(${31 + n * 20} 12)`}><rect width="12" height="43" rx="2" fill="#373139" stroke="#aa3045" strokeWidth="2" /><path d="M3 8h6M3 15h6M3 22h6M3 29h6" stroke="#d68a83" strokeWidth="2" /><path d="M3 43v5m3-5v5m3-5v5" stroke="#b99b6d" /></g>)}</>}
    {kind === 'GPU' && <><path d="M11 23h69v27H11z" rx="3" fill="#363138" stroke="#211d22" strokeWidth="2" /><circle cx="38" cy="36.5" r="10" fill="#51434a" stroke="#cf8e87" strokeWidth="2" /><circle cx="62" cy="36.5" r="10" fill="#51434a" stroke="#a62e43" strokeWidth="2" /><path d="M10 25h5v23h-5M38 51v5h20" stroke="#bdab8e" strokeWidth="3" /></>}
    {kind === 'SSD' && <><path d="M16 27h62v20H16z" fill="#343136" stroke="#a52e44" strokeWidth="2" /><path d="M27 31h16v12H27zm25 0h15v12H52z" fill="#877c70" /><path d="M78 31v12" stroke="#c7a66d" strokeWidth="4" /></>}
    {kind === 'Power supply' && <><path d="M22 17h53v40H22z" fill="#39343a" stroke="#6d4d52" strokeWidth="2" /><circle cx="48" cy="36" r="12" stroke="#c68b83" strokeWidth="2" /><circle cx="48" cy="36" r="3" fill="#ad3045" /><path d="M48 24v24m-12-12h24" stroke="#aa9994" /></>}
    {kind === 'Cooler' && <><path d="M25 16h45v39H25z" fill="#aaa095" stroke="#55454a" strokeWidth="2" />{[0, 1, 2, 3, 4].map((n) => <path key={n} d={`M${31 + n * 8} 19v32`} stroke="#e2d3c1" strokeWidth="2" />)}<circle cx="47" cy="36" r="11" fill="#4c4448" stroke="#b53247" strokeWidth="2" /></>}
    {kind === 'Case' && <><path d="M31 7h36v57H31z" fill="#4b4046" stroke="#a52e44" strokeWidth="2" /><path d="M37 14h23v42H37z" fill="#d9c8c2" stroke="#f1e2dc" /><circle cx="49" cy="26" r="8" stroke="#ad3045" strokeWidth="2" /><circle cx="49" cy="44" r="8" stroke="#ad3045" strokeWidth="2" /></>}
    {!['CPU', 'Motherboard', 'RAM', 'GPU', 'SSD', 'Power supply', 'Cooler', 'Case'].includes(kind) && <><rect x="24" y="14" width="48" height="42" rx="3" fill="#c7b4af" stroke="#693d48" strokeWidth="2" /><path d="M32 24h32M32 32h22M32 40h28" stroke="#a52e44" strokeWidth="3" /></>}
  </svg>;
}
