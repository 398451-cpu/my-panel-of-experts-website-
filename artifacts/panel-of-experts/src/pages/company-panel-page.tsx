import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';

type Company = {
  name: string;
  abbreviation: string;
  category: string;
  focus: string;
  description: string;
  website: string;
  logo: string | null;
  logoColor: string;
};

const companies: Company[] = [
  {
    name: 'ASUS ROG',
    abbreviation: 'ROG',
    category: 'Systems & components',
    focus: 'Gaming systems, motherboards, graphics cards',
    description: 'Republic of Gamers is ASUS’s gaming-focused brand, spanning gaming PCs and laptops alongside motherboards and graphics cards.',
    website: 'https://rog.asus.com/',
    logo: 'asus',
    logoColor: 'b12a35',
  },
  {
    name: 'NVIDIA',
    abbreviation: 'NV',
    category: 'Computing platforms',
    focus: 'Graphics and AI computing',
    description: 'NVIDIA develops graphics processing units and computing platforms used in gaming, professional visualization, and AI workloads.',
    website: 'https://www.nvidia.com/',
    logo: 'nvidia',
    logoColor: '76b900',
  },
  {
    name: 'AMD',
    abbreviation: 'AMD',
    category: 'Computing platforms',
    focus: 'Processors and graphics',
    description: 'AMD designs CPUs and graphics processors for desktop and mobile computers, workstations, servers, and other platforms.',
    website: 'https://www.amd.com/',
    logo: 'amd',
    logoColor: 'ed1c24',
  },
  {
    name: 'Intel',
    abbreviation: 'INT',
    category: 'Computing platforms',
    focus: 'Processors and platforms',
    description: 'Intel develops processors and platform technologies for personal computers, servers, and other computing devices.',
    website: 'https://www.intel.com/',
    logo: 'intel',
    logoColor: '0071c5',
  },
  {
    name: 'MSI',
    abbreviation: 'MSI',
    category: 'Systems & components',
    focus: 'Gaming systems and PC components',
    description: 'MSI makes gaming laptops and desktops, as well as PC components including motherboards and graphics cards.',
    website: 'https://www.msi.com/',
    logo: 'msi',
    logoColor: 'e60012',
  },
  {
    name: 'Gigabyte',
    abbreviation: 'GB',
    category: 'Systems & components',
    focus: 'Motherboards, graphics cards, PC systems',
    description: 'Gigabyte produces motherboards, graphics cards, and complete PC systems for consumer and gaming use.',
    website: 'https://www.gigabyte.com/',
    logo: null,
    logoColor: '263238',
  },
  {
    name: 'Corsair',
    abbreviation: 'COR',
    category: 'Components & cooling',
    focus: 'Memory, power supplies, cooling, cases',
    description: 'Corsair’s PC hardware portfolio includes memory, power supplies, cooling products, and cases.',
    website: 'https://www.corsair.com/',
    logo: 'corsair',
    logoColor: '111111',
  },
  {
    name: 'Samsung',
    abbreviation: 'SAM',
    category: 'Memory & displays',
    focus: 'Memory, storage, displays',
    description: 'Samsung makes memory and storage products and display panels used across consumer electronics and computing.',
    website: 'https://www.samsung.com/',
    logo: 'samsung',
    logoColor: '1428a0',
  },
  {
    name: 'Kingston',
    abbreviation: 'KIN',
    category: 'Memory & storage',
    focus: 'Memory and storage',
    description: 'Kingston supplies memory modules and storage products, including solid-state drives and removable storage.',
    website: 'https://www.kingston.com/',
    logo: 'kingstontechnology',
    logoColor: 'e31837',
  },
  {
    name: 'Logitech G',
    abbreviation: 'G',
    category: 'Gaming peripherals',
    focus: 'Gaming peripherals',
    description: 'Logitech G is Logitech’s gaming brand, with peripherals such as mice, keyboards, headsets, and controllers.',
    website: 'https://www.logitechg.com/',
    logo: null,
    logoColor: '00b8fc',
  },
  {
    name: 'Razer',
    abbreviation: 'RZ',
    category: 'Systems & peripherals',
    focus: 'Gaming laptops and peripherals',
    description: 'Razer develops gaming laptops and peripherals, including keyboards, mice, headsets, and other PC accessories.',
    website: 'https://www.razer.com/',
    logo: 'razer',
    logoColor: '44d62c',
  },
  {
    name: 'NZXT',
    abbreviation: 'NZ',
    category: 'Systems & components',
    focus: 'Cases, cooling, prebuilt systems',
    description: 'NZXT makes PC cases and cooling products, and offers complete prebuilt desktop systems.',
    website: 'https://nzxt.com/',
    logo: 'nzxt',
    logoColor: '000000',
  },
];

const categories = ['All companies', ...Array.from(new Set(companies.map((company) => company.category)))];

function companyLogoFallback(abbreviation: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="18" fill="#f6e8e6"/><path d="M16 18h96v92H16z" fill="none" stroke="#${color}" stroke-width="4"/><text x="64" y="72" text-anchor="middle" dominant-baseline="middle" fill="#${color}" font-family="Arial,sans-serif" font-size="${abbreviation.length > 3 ? 26 : 36}" font-weight="700">${abbreviation}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function CompanyPanelPage() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All companies');
  const visibleCompanies = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return companies.filter((company) => {
      const matchesCategory = activeCategory === 'All companies' || company.category === activeCategory;
      const matchesQuery = !normalizedQuery || [
        company.name,
        company.abbreviation,
        company.category,
        company.focus,
        company.description,
      ].some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  const clearFilters = () => {
    setQuery('');
    setActiveCategory('All companies');
  };

  return (
    <section className="company-panel" aria-labelledby="company-panel-title" data-testid="company-panel">
      <div className="company-panel-inner">
        <header className="company-panel-hero">
          <div className="company-panel-heading">
            <div className="company-panel-eyebrow"><span /> THE PC LANDSCAPE</div>
            <h1 id="company-panel-title" data-testid="heading-company-panel">
              The companies behind<br className="company-panel-break" /> your next build.
            </h1>
            <p className="company-panel-intro">
              A curated panel of leading PC and gaming companies, and the parts of the ecosystem they work in.
            </p>
          </div>
          <div className="company-panel-index" aria-label="12 companies in this panel" data-testid="company-panel-count">
            <span>IN THIS PANEL</span>
            <strong>12</strong>
            <i />
            <small>COMPANIES</small>
          </div>
          <div className="company-panel-rule" aria-hidden="true"><span>01</span><i /></div>
        </header>

        <div className="company-panel-tools">
          <div className="company-panel-search">
            <Search size={17} aria-hidden="true" />
            <label className="visually-hidden" htmlFor="company-panel-search">Find a company or area of focus</label>
            <input
              id="company-panel-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a company or area of focus"
              data-testid="input-company-search"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" data-testid="button-clear-search">
                <X size={15} />
              </button>
            )}
          </div>
          <div className="company-panel-filters" role="group" aria-label="Filter companies by area" data-testid="company-category-filters">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={activeCategory === category ? 'is-active' : ''}
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                data-testid={`filter-company-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="company-panel-list-heading">
          <span>COMPANY DIRECTORY</span>
          <span data-testid="text-visible-company-count">{String(visibleCompanies.length).padStart(2, '0')} / 12</span>
        </div>

        {visibleCompanies.length ? (
          <div className="company-panel-grid" data-testid="company-panel-grid">
            {visibleCompanies.map((company) => (
              <article className="company-card" key={company.name} data-testid={`card-company-${company.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                <div className="company-card-top">
                  <div className="company-logo-frame">
                    <img
                      className="company-logo"
                      src={company.logo ? `https://cdn.simpleicons.org/${company.logo}/${company.logoColor}` : companyLogoFallback(company.abbreviation, company.logoColor)}
                      alt={`${company.name} logo`}
                      loading="lazy"
                      onError={(event) => { event.currentTarget.src = companyLogoFallback(company.abbreviation, company.logoColor); }}
                      data-testid={`image-company-${company.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                    />
                  </div>
                  <span className="company-card-category">{company.category}</span>
                  <span className="company-card-number">{String(companies.indexOf(company) + 1).padStart(2, '0')}</span>
                </div>
                <h2 data-testid={`text-company-name-${company.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{company.name}</h2>
                <p className="company-card-focus" data-testid={`text-company-focus-${company.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{company.focus}</p>
                <p className="company-card-description">{company.description}</p>
                <div className="company-card-bottom">
                  <span /> PC &amp; GAMING
                  <a href={company.website} target="_blank" rel="noreferrer" aria-label={`Visit ${company.name} official website`} data-testid={`link-company-${company.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                    Official site <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="company-panel-empty" data-testid="empty-company-results">
            <span className="company-panel-empty-mark" aria-hidden="true">—</span>
            <h2>No companies found</h2>
            <p>Try a different name or choose another area of focus.</p>
            <button type="button" onClick={clearFilters} data-testid="button-reset-company-filters">Show all companies</button>
          </div>
        )}

        <footer className="company-panel-footnote" data-testid="text-company-panel-note">
          <span className="company-panel-footnote-mark" aria-hidden="true">i</span>
          <p>Selected for a broad view of the PC and gaming ecosystem. This panel is a reference, not a ranking.</p>
          <span className="company-panel-footnote-index">PC HARDWARE</span>
        </footer>
      </div>
    </section>
  );
}
