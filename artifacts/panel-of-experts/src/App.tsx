import { ClerkProvider, SignIn, SignUp, Show } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { ArrowRight, BookOpen, Building2, Cpu, Gamepad2, Laptop, LockKeyhole, Search, Sparkles } from 'lucide-react';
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
        <span className="brand-caption">Tech, seen more clearly</span>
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
          <a href="#how-it-works">How it works</a>
          <a href="#point-of-view">Our approach</a>
          <Link href="/sign-in" className="nav-signin" data-testid="link-sign-in-nav">Member sign in</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy-block">
          <div className="eyebrow">A private research desk for technology brands</div>
          <h1>A better view<br />of the tech<br /><em>you choose.</em></h1>
          <p className="hero-copy">Build a private panel of technology companies like ROG (ASUS), NVIDIA, and MSI. Keep questions, comparisons, and your own research together in one place.</p>
          <div className="hero-actions">
            <Link href="/sign-up" className="button-primary" data-testid="link-create-account">
              Create account <ArrowRight size={16} />
            </Link>
            <Link href="/sign-in" className="button-outline" data-testid="link-sign-in-hero">Sign in</Link>
          </div>
          <div className="hero-note"><LockKeyhole size={13} /> A private space for members</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="orbit-dot dot-a" />
          <div className="orbit-dot dot-b" />
          <div className="orbit-dot dot-c" />
          <div className="orbit-tag tag-top"><strong>Your tech panel</strong><span>Brands you compare</span></div>
          <div className="orbit-tag tag-right"><strong>A clear question</strong><span>Research, not contact</span></div>
          <div className="orbit-tag tag-bottom"><strong>Your own record</strong><span>Notes you keep</span></div>
          <div className="art-center">
            <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <circle cx="50" cy="50" r="34" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" opacity=".55" />
              <path d="M50 26v48M26 50h48" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
              <path d="m61 38-7 16-16 7 7-16 16-7Z" fill="#c8755d" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              <circle cx="50" cy="50" r="3" fill="#f6f3eb" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>
          <div className="hero-stamp">TECH<br />RESEARCH<br />PANEL</div>
        </div>
      </section>

      <div className="ticker" aria-label="The Panel of Experts approach">
        <div className="ticker-inner">
          <span className="ticker-label">Company research, organized</span>
          <span className="ticker-stat">Companies <small>you compare</small></span>
          <span className="ticker-stat">Questions <small>you shape</small></span>
          <span className="ticker-stat">Notes <small>you can return to</small></span>
        </div>
      </div>

      <section className="section how-section" id="how-it-works" aria-labelledby="how-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A research space for tech decisions</div>
            <h2 id="how-title">Keep the brands you compare in view.</h2>
          </div>
          <p>Build a personal panel of technology companies, organize what you learn, and keep your comparisons easy to revisit.</p>
        </div>
        <div className="steps">
          <article className="step">
            <span className="step-number">01 / BUILD YOUR PANEL</span>
            <Building2 className="step-icon" aria-hidden="true" />
            <h3>Pick your companies</h3>
            <p>Track brands you’re researching, from ROG (ASUS) and NVIDIA to MSI and others. Your panel is personal to you.</p>
          </article>
          <article className="step">
            <span className="step-number">02 / ASK WITH INTENTION</span>
            <Search className="step-icon" aria-hidden="true" />
            <h3>Save a research question</h3>
            <p>Frame what you want to compare. Your questions stay in your workspace; nothing is sent to the companies.</p>
          </article>
          <article className="step">
            <span className="step-number">03 / KEEP YOUR RESEARCH</span>
            <BookOpen className="step-icon" aria-hidden="true" />
            <h3>Record what you find</h3>
            <p>Add your own research notes and source details so useful comparisons are easy to find again.</p>
          </article>
        </div>
      </section>

      <section className="conversation-section" id="point-of-view" aria-labelledby="conversation-title">
        <div className="conversation-inner">
          <div className="conversation-copy">
            <div className="eyebrow">Independent by design</div>
            <h2 id="conversation-title">Your research,<br />not a brand’s <em>pitch.</em></h2>
            <p>Keep company profiles, product questions, comparisons, and your own notes in one private workspace. No company is connected to, answers questions for, or endorses this service.</p>
            <div className="conversation-rule"><span /> Independent research, in your own words.</div>
          </div>
          <article className="conversation-card" aria-label="Example technology companies in a personal research panel">
            <div className="conversation-card-top"><span>YOUR TECH PANEL</span><span className="card-mark">03</span></div>
            <p className="sample-question">“Which graphics card fits my next PC build?”</p>
            <div className="card-divider"><span>COMPANIES TO RESEARCH</span><span className="divider-line" /></div>
            <div className="perspective-row"><span className="perspective-icon"><Laptop size={15} /></span><span><strong>ROG by ASUS</strong><small>Gaming PCs and hardware</small></span><ArrowRight size={15} /></div>
            <div className="perspective-row"><span className="perspective-icon second"><Cpu size={15} /></span><span><strong>NVIDIA</strong><small>Graphics and computing</small></span><ArrowRight size={15} /></div>
            <div className="perspective-row"><span className="perspective-icon"><Gamepad2 size={15} /></span><span><strong>MSI</strong><small>Gaming systems and hardware</small></span><ArrowRight size={15} /></div>
            <div className="record-note"><Search size={14} /><span>Your notes and comparisons stay yours</span></div>
          </article>
        </div>
      </section>

      <section className="manifesto">
        <div className="manifesto-inner">
          <div>
            <div className="eyebrow">Room for better decisions</div>
            <h2>Good tech choices need context.<br /><em>Keep yours close.</em></h2>
          </div>
          <div className="manifesto-copy">
            <p>Compare the details that matter to you. Keep company information, open questions, and your own research together as you decide what fits.</p>
            <Link href="/sign-up" className="button-primary" data-testid="link-create-account-manifesto">
              Create your account <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section values-section" aria-labelledby="values-title">
        <div className="values-intro">
          <div className="eyebrow">A considered point of view</div>
          <h2 id="values-title">The value is in the research—and the context.</h2>
          <p>A private place to compare technology companies, save questions, and keep what you find.</p>
        </div>
        <div className="value-list">
          <article className="value-item">
            <span className="value-index">A</span>
            <div><h3>Your panel is yours</h3><p>Choose the technology companies you want to research, from ROG (ASUS) to the brands on your shortlist.</p></div>
          </article>
          <article className="value-item">
            <span className="value-index">B</span>
            <div><h3>Independent research</h3><p>This app is not affiliated with the companies you track. Research and notes are added by you.</p></div>
          </article>
          <article className="value-item">
            <span className="value-index">C</span>
            <div><h3>Keep the context</h3><p>Keep your questions and research notes together, so useful details are easy to find later.</p></div>
          </article>
        </div>
      </section>

      <section className="closing-cta" aria-labelledby="closing-title">
        <div className="closing-ornament" aria-hidden="true"><span /><span /><span /></div>
        <div className="eyebrow">Start with a company</div>
        <h2 id="closing-title">A clearer view of tech<br /><em>starts with a question.</em></h2>
        <p>Build your panel and keep your research in one private place.</p>
        <div className="hero-actions">
          <Link href="/sign-up" className="button-primary" data-testid="link-create-account-bottom">Create account <ArrowRight size={16} /></Link>
          <Link href="/sign-in" className="button-outline" data-testid="link-sign-in-bottom">Member sign in</Link>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <Brand />
          <span className="footer-note">A private place for tech research.</span>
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
          <div className="eyebrow">Your private tech research space</div>
          <h1>{signingUp ? <>A clearer view<br />starts with a <em>question.</em></> : <>Welcome back to<br /><em>your panel.</em></>}</h1>
          <p>{signingUp ? 'Track technology companies, save product questions, and keep your own comparisons together.' : 'Your company panel, research questions, and notes are ready when you are.'}</p>
        </div>
        <div className="auth-assurance"><LockKeyhole size={13} /> Private workspace. Independent research.</div>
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
        <div className="auth-footer-note"><Sparkles size={12} /> Your research stays in your hands.</div>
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
        signIn: { start: { title: 'Welcome back', subtitle: 'Open your technology research panel.' } },
        signUp: { start: { title: 'Build your tech panel', subtitle: 'Keep your company research in one place.' } },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <Switch>
        <Route path="/" component={HomeRedirect} />
        <Route path="/sign-in/*?" component={() => <AuthPage mode="sign-in" />} />
        <Route path="/sign-up/*?" component={() => <AuthPage mode="sign-up" />} />
        <Route path="/dashboard" component={ProtectedMemberPage} />
        <Route path="/ask" component={ProtectedMemberPage} />
        <Route path="/questions" component={ProtectedMemberPage} />
        <Route path="/questions/:id" component={ProtectedMemberPage} />
        <Route path="/experts" component={ProtectedMemberPage} />
        <Route path="/experts/:id" component={ProtectedMemberPage} />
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
