import { useClerk, useUser } from '@clerk/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetExpertsQueryKey,
  getGetQuestionsQueryKey,
} from '@workspace/api-client-react';
import { ArrowRight, Building2, CircleHelp, Cpu, LogOut, Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, Route, Switch, useLocation } from 'wouter';
import { CompanyPanelPage } from '../pages/company-panel-page';
import { SimulatorPage } from '../pages/simulator-page';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

export function MemberApp() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const name = user?.firstName || 'Member';
  const links = [
    { href: '/dashboard', label: 'Company panel', icon: Building2 },
    { href: '/simulator', label: 'PC builder game', icon: Cpu },
  ];

  const logout = async () => {
    await signOut({ redirectUrl: basePath || '/' });
  };

  return (
    <div className="member-app">
      <aside className={`member-sidebar${mobileOpen ? ' is-open' : ''}`}>
        <div className="sidebar-top">
          <Link href="/dashboard" className="brand app-brand" data-testid="link-app-brand">
            <img src={`${basePath}/logo.svg`} alt="" />
            <span><span className="brand-name">Panel of Experts</span><span className="brand-caption">COMPANIES · PC BUILDER</span></span>
          </Link>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu" data-testid="button-close-menu"><X size={18} /></button>
        </div>
          <div className="sidebar-label">Your two spaces</div>
        <nav className="side-nav" aria-label="Member navigation">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`side-link${location === href ? ' active' : ''}`} onClick={() => setMobileOpen(false)} data-testid={`nav-${href.slice(1)}`}>
              <Icon size={17} strokeWidth={1.7} /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button type="button" className="user-menu" onClick={logout} data-testid="button-sign-out">
            <span className="user-avatar">{(name[0] || 'M').toUpperCase()}</span>
            <span className="user-meta"><strong>{name}</strong><small>Private member space</small></span>
            <LogOut size={15} className="user-logout" />
          </button>
          <div className="privacy-foot"><span className="privacy-lock" /> Your company panel and game are private.</div>
        </div>
      </aside>
      {mobileOpen && <button className="sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <div className="app-workspace">
        <header className="app-header">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu" data-testid="button-open-menu"><Menu size={19} /></button>
          <div className="header-breadcrumb"><span>{location === '/simulator' ? 'PC BUILDING GAME' : 'TECH COMPANY PANEL'}</span><ArrowRight size={12} /><strong>{location === '/simulator' ? 'shop floor' : 'featured companies'}</strong></div>
          <div className="header-actions">
            <span className="header-status"><i /> Private</span>
          </div>
        </header>
        <main className="page-content" key={location}>
          <Switch>
            <Route path="/dashboard" component={CompanyPanelPage} />
            <Route path="/simulator" component={() => <SimulatorPage key={user?.id ?? 'member'} storageScope={user?.id ?? 'member'} />} />
          </Switch>
        </main>
        <footer className="app-footer"><span>{location === '/simulator' ? 'PC building business simulator.' : 'Curated PC and gaming companies.'}</span><span>{location === '/simulator' ? 'BUY · BUILD · SELL' : 'FEATURED COMPANY PANEL'}</span></footer>
      </div>
    </div>
  );
}

export function PageHeading({ eyebrow, title, detail, action }: { eyebrow: string; title: ReactNode; detail?: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="page-eyebrow">{eyebrow}</div><h1>{title}</h1>{detail && <p>{detail}</p>}</div>{action && <div className="heading-action">{action}</div>}</div>;
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return <div className="state-panel error-panel"><div className="state-icon"><CircleHelp size={21} /></div><h3>We couldn’t open this just now.</h3><p>Your company panel is still here. Try again in a moment.</p><button className="button-secondary" onClick={onRetry} data-testid="button-retry">Try again</button></div>;
}

export function SkeletonRows({ count = 3 }: { count?: number }) {
  return <div className="skeleton-list" aria-label="Loading content">{Array.from({ length: count }, (_, index) => <div className="content-skeleton" key={index}><i /><span><b /><b /></span></div>)}</div>;
}

export function useRefreshPanel() {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: getGetExpertsQueryKey() });
    void client.invalidateQueries({ queryKey: getGetQuestionsQueryKey() });
  };
}
