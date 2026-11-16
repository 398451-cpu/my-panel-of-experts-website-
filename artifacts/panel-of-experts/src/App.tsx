import { ClerkProvider, SignIn, SignUp, Show } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { ArrowRight, Building2, Cpu, Gamepad2, Laptop, LockKeyhole, Sparkles } from 'lucide-react';
import { Link, Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { MemberApp } from './components/member-app';

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: '#641928',
    colorForeground: '#641928',
    colorMutedForeground: '#76545a',
    colorDanger: '#a51f32',
    colorBackground: '#fff9f8',
    colorInput: '#fff7f6',
    colorInputForeground: '#641928',
    colorNeutral: '#641928',
    fontFamily: 'DM Sans',
    borderRadius: '3px',
  },
  elements: {
    rootBox: 'cl-rootBox',
    cardBox: 'cl-cardBox',
    card: 'cl-card',
    footer: 'cl-footer',
    headerTitle: 'cl-headerTitle',
    headerSubtitle: 'cl-headerSubtitle',
    socialButtonsBlockButtonText: 'cl-socialButtonsBlockButtonText',
    formFieldLabel: 'cl-formFieldLabel',
    footerActionLink: 'cl-footerActionLink',
    footerActionText: 'cl-footerActionText',
    dividerText: 'cl-dividerText',
    identityPreviewEditButton: 'cl-identityPreviewEditButton',
    formFieldSuccessText: 'text-[#8b2939]',
    alertText: 'cl-alertText',
    logoBox: 'cl-logoBox',
    logoImage: 'cl-logoImage',
    socialButtonsBlockButton: 'cl-socialButtonsBlockButton',
    formButtonPrimary: 'cl-formButtonPrimary',
    formFieldInput: 'cl-formFieldInput',
    footerAction: 'cl-footerAction',
    dividerLine: 'cl-dividerLine',
    alert: 'cl-alert',
    otpCodeFieldInput: 'cl-otpCodeFieldInput',
    formFieldRow: 'cl-formFieldRow',
    main: 'cl-main',
  },
};

function Brand({ mobile = false }: { mobile?: boolean }) {
  return (
    <Link href="/" className={`brand${mobile ? ' auth-mobile-brand' : ''}`} data-testid="link-home-brand">
      <img src={`${basePath}/logo.svg`} alt="" />
      <span>
        <span className="brand-name">Panel of Experts</span>
        <span className="brand-caption">COMPANIES · PC BUILDER</span>
      </span>
    </Link>
  );
}

function LandingPage() {
  return (
    <main className="app-shell">
      <nav className="site-nav" aria-label="Main navigation">
        <Brand />
        <div className="nav-links">
          <a href="#companies">Tech companies</a>
          <a href="#game">PC building game</a>
          <Link href="/sign-in" className="nav-signin" data-testid="link-sign-in-nav">Member sign in</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy-block">
          <div className="eyebrow">Leading PC brands · One building game</div>
          <h1>Great tech<br />companies.<br /><em>Your PC shop.</em></h1>
          <p className="hero-copy">Browse a curated panel of leading computer and gaming companies, then build, buy, and sell PCs in the simulator.</p>
          <div className="hero-actions">
            <Link href="/sign-up" className="button-primary" data-testid="link-create-account">
              Create account <ArrowRight size={16} />
            </Link>
            <Link href="/sign-in" className="button-outline" data-testid="link-sign-in-hero">Sign in</Link>
          </div>
          <div className="hero-note"><LockKeyhole size={13} /> Your company panel and PC shop game</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="orbit-dot dot-a" />
          <div className="orbit-dot dot-b" />
          <div className="orbit-dot dot-c" />
          <div className="orbit-tag tag-top"><strong>Tech companies</strong><span>Featured PC brands</span></div>
          <div className="orbit-tag tag-right"><strong>Build a PC</strong><span>Check every part</span></div>
          <div className="orbit-tag tag-bottom"><strong>Buy · build · sell</strong><span>Start with $10,000</span></div>
          <div className="art-center">
            <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <circle cx="50" cy="50" r="34" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" opacity=".55" />
              <path d="M50 26v48M26 50h48" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
              <path d="m61 38-7 16-16 7 7-16 16-7Z" fill="#c64250" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              <circle cx="50" cy="50" r="3" fill="#f6f3eb" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>
          <div className="hero-stamp">TECH<br />BRANDS<br />+ PC GAME</div>
        </div>
      </section>

      <div className="ticker" aria-label="The two parts of the app">
        <div className="ticker-inner">
          <span className="ticker-label">Two things to explore</span>
          <span className="ticker-stat">Companies <small>featured brands</small></span>
          <span className="ticker-stat">PC shop <small>buy and build</small></span>
          <span className="ticker-stat">Marketplace <small>sell your builds</small></span>
        </div>
      </div>

      <section className="section how-section" id="companies" aria-labelledby="how-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow">The company panel</div>
            <h2 id="how-title">Meet the companies behind your PC.</h2>
          </div>
          <p>A curated shortlist of the companies behind computer hardware, gaming systems, and PC parts.</p>
        </div>
        <div className="steps">
          <article className="step">
            <span className="step-number">01 / COMPANY PANEL</span>
            <Building2 className="step-icon" aria-hidden="true" />
            <h3>Leading PC brands</h3>
            <p>See companies including ROG by ASUS, NVIDIA, AMD, Intel, MSI, Corsair, and more.</p>
          </article>
          <article className="step">
            <span className="step-number">02 / PC SHOP GAME</span>
            <Cpu className="step-icon" aria-hidden="true" />
            <h3>Choose compatible parts</h3>
            <p>Match sockets, memory, case clearance, cooling, and power before assembling a computer.</p>
          </article>
          <article className="step">
            <span className="step-number">03 / BUY · BUILD · SELL</span>
            <Gamepad2 className="step-icon" aria-hidden="true" />
            <h3>Run your PC shop</h3>
            <p>Start with $10,000, review the sale offer and fees, then decide whether to sell.</p>
          </article>
        </div>
      </section>

      <section className="conversation-section" id="game" aria-labelledby="conversation-title">
        <div className="conversation-inner">
          <div className="conversation-copy">
            <div className="eyebrow">PC builder game</div>
            <h2 id="conversation-title">Build it right.<br />Sell it <em>smart.</em></h2>
            <p>Begin with $10,000. Buy parts, check real compatibility rules, assemble your PC, and review a resale offer before you sell.</p>
            <div className="conversation-rule"><span /> Your workshop starts with $10,000.</div>
          </div>
          <article className="conversation-card" aria-label="PC shop simulator overview">
            <div className="conversation-card-top"><span>PC SHOP / DAY 01</span><span className="card-mark">$</span></div>
            <p className="sample-question">“Can this build pass the fit and power checks?”</p>
            <div className="card-divider"><span>ASSEMBLY CHECKS</span><span className="divider-line" /></div>
            <div className="perspective-row"><span className="perspective-icon"><Cpu size={15} /></span><span><strong>CPU + motherboard</strong><small>Socket match required</small></span><ArrowRight size={15} /></div>
            <div className="perspective-row"><span className="perspective-icon second"><Laptop size={15} /></span><span><strong>GPU + case</strong><small>Length clearance required</small></span><ArrowRight size={15} /></div>
            <div className="perspective-row"><span className="perspective-icon"><Gamepad2 size={15} /></span><span><strong>PSU + full system</strong><small>25% power headroom</small></span><ArrowRight size={15} /></div>
            <div className="record-note"><Cpu size={14} /><span>Assemble only when everything fits</span></div>
          </article>
        </div>
      </section>

      <section className="manifesto">
        <div className="manifesto-inner">
          <div>
            <div className="eyebrow">Your PC shop</div>
            <h2>Start with $10,000.<br /><em>Build for the market.</em></h2>
          </div>
          <div className="manifesto-copy">
            <p>Choose parts that work together, track your costs, and see the net offer after marketplace fees.</p>
            <Link href="/sign-up" className="button-primary" data-testid="link-create-account-manifesto">
              Create your account <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section values-section" aria-labelledby="values-title">
        <div className="values-intro">
          <div className="eyebrow">Two parts of the app</div>
          <h2 id="values-title">The companies. The build. Nothing extra.</h2>
          <p>Browse a curated panel of PC brands or open the PC-building shop game.</p>
        </div>
        <div className="value-list">
          <article className="value-item">
            <span className="value-index">A</span>
            <div><h3>Featured companies</h3><p>See key computer and gaming brands including ASUS ROG, NVIDIA, MSI, AMD, and Intel.</p></div>
          </article>
          <article className="value-item">
            <span className="value-index">B</span>
            <div><h3>Real compatibility checks</h3><p>Match sockets, RAM standards, GPU size, cooler support, and power headroom.</p></div>
          </article>
          <article className="value-item">
            <span className="value-index">C</span>
            <div><h3>Transparent resale offers</h3><p>See market value, buyer demand, marketplace fees, and projected profit or loss.</p></div>
          </article>
        </div>
      </section>

      <section className="closing-cta" aria-labelledby="closing-title">
        <div className="closing-ornament" aria-hidden="true"><span /><span /><span /></div>
        <div className="eyebrow">Open your PC workshop</div>
        <h2 id="closing-title">Pick a brand.<br /><em>Build a PC.</em></h2>
        <p>Explore the company panel and start your PC shop game.</p>
        <div className="hero-actions">
          <Link href="/sign-up" className="button-primary" data-testid="link-create-account-bottom">Create account <ArrowRight size={16} /></Link>
          <Link href="/sign-in" className="button-outline" data-testid="link-sign-in-bottom">Member sign in</Link>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <Brand />
          <span className="footer-note">A curated tech company panel and PC-building game.</span>
          <Link href="/sign-in" className="nav-signin" data-testid="link-footer-sign-in">Member sign in</Link>
        </div>
      </footer>
    </main>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in"><Redirect to="/dashboard" /></Show>
      <Show when="signed-out"><LandingPage /></Show>
    </>
  );
}

function AuthPage({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const signingUp = mode === 'sign-up';
  return (
    <main className="auth-layout">
      <aside className="auth-aside">
        <Brand />
        <div className="auth-aside-copy">
          <div className="eyebrow">Your tech panel and PC game</div>
          <h1>{signingUp ? <>Meet the brands.<br />Build your <em>shop.</em></> : <>Welcome back to<br /><em>your panel.</em></>}</h1>
          <p>{signingUp ? 'Browse leading computer companies and run a PC-building shop simulator.' : 'Your company panel and PC-building game are ready.'}</p>
        </div>
        <div className="auth-assurance"><LockKeyhole size={13} /> Company panel. PC-building game.</div>
      </aside>
      <section className="auth-main">
        <Brand mobile />
        <div className="auth-topline">
          {signingUp ? 'Already a member?' : 'New to the panel?'}
          <Link href={signingUp ? '/sign-in' : '/sign-up'} data-testid={signingUp ? 'link-auth-sign-in' : 'link-auth-sign-up'}>
            {signingUp ? 'Sign in' : 'Create an account'}
          </Link>
        </div>
        {signingUp ? (
          <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
        ) : (
          <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
        )}
        <div className="auth-footer-note"><Sparkles size={12} /> Choose a brand or build a PC.</div>
      </section>
    </main>
  );
}

function ProtectedMemberPage() {
  return (
    <>
      <Show when="signed-in"><MemberApp /></Show>
      <Show when="signed-out"><Redirect to="/" /></Show>
    </>
  );
}

function ClerkRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: { start: { title: 'Welcome back', subtitle: 'Open the company panel or PC-building game.' } },
        signUp: { start: { title: 'Build your tech panel', subtitle: 'Browse leading PC companies and start your shop.' } },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <Switch>
        <Route path="/" component={HomeRedirect} />
        <Route path="/sign-in/*?" component={() => <AuthPage mode="sign-in" />} />
        <Route path="/sign-up/*?" component={() => <AuthPage mode="sign-up" />} />
        <Route path="/dashboard" component={ProtectedMemberPage} />
        <Route path="/simulator" component={ProtectedMemberPage} />
        <Route><Redirect to="/" /></Route>
      </Switch>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkRoutes />
    </WouterRouter>
  );
}

export default App;
