import { ClerkProvider, SignIn, SignUp, Show } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { ArrowRight, BookOpen, LockKeyhole, MessageCircle, MessagesSquare, Search, Sparkles, UsersRound } from 'lucide-react';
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
    colorPrimary: '#203b34',
    colorForeground: '#203b34',
    colorMutedForeground: '#68746c',
    colorDanger: '#9c4939',
    colorBackground: '#fbf9f2',
    colorInput: '#f7f5ed',
    colorInputForeground: '#203b34',
    colorNeutral: '#203b34',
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
    formFieldSuccessText: 'text-[#496b58]',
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
        <span className="brand-caption">A little perspective goes far</span>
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
          <a href="#point-of-view">Our point of view</a>
          <Link href="/sign-in" className="nav-signin" data-testid="link-sign-in-nav">Member sign in</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy-block">
          <div className="eyebrow">A members-only home for thoughtful guidance</div>
          <h1>A little<br />perspective goes<br /><em>a long way.</em></h1>
          <p className="hero-copy">A private place to save advice from people you trust. Build your own panel, organize your questions, and keep real conversations easy to find.</p>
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
          <div className="orbit-tag tag-top"><strong>Your panel</strong><span>People you trust</span></div>
          <div className="orbit-tag tag-right"><strong>A good question</strong><span>One voice or many</span></div>
          <div className="orbit-tag tag-bottom"><strong>Your own record</strong><span>Perspectives, kept</span></div>
          <div className="art-center">
            <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <circle cx="50" cy="50" r="34" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" opacity=".55" />
              <path d="M50 26v48M26 50h48" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
              <path d="m61 38-7 16-16 7 7-16 16-7Z" fill="#c8755d" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              <circle cx="50" cy="50" r="3" fill="#f6f3eb" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>
          <div className="hero-stamp">PANEL<br />OF<br />EXPERTS</div>
        </div>
      </section>

      <div className="ticker" aria-label="The Panel of Experts approach">
        <div className="ticker-inner">
          <span className="ticker-label">A better way to think things through</span>
          <span className="ticker-stat">People <small>you choose</small></span>
          <span className="ticker-stat">Questions <small>worth asking</small></span>
          <span className="ticker-stat">Perspectives <small>you can return to</small></span>
        </div>
      </div>

      <section className="section how-section" id="how-it-works" aria-labelledby="how-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A small space for big questions</div>
            <h2 id="how-title">Bring the right people<br />into the conversation.</h2>
          </div>
          <p>Some decisions need more than a quick search. Organize questions for your personal panel, add the advice you gather, and keep those perspectives close.</p>
        </div>
        <div className="steps">
          <article className="step">
            <span className="step-number">01 / MAKE IT YOURS</span>
            <UsersRound className="step-icon" aria-hidden="true" />
            <h3>Choose your panel</h3>
            <p>Bring together specialists whose experience fits the questions you are working through. Your panel is personal to you.</p>
          </article>
          <article className="step">
            <span className="step-number">02 / ASK WITH INTENTION</span>
            <MessageCircle className="step-icon" aria-hidden="true" />
            <h3>Ask one—or everyone</h3>
            <p>Save a question for one expert or your whole panel. Add the perspectives you gather to the thread and keep them together.</p>
          </article>
          <article className="step">
            <span className="step-number">03 / KEEP THE THREAD</span>
            <BookOpen className="step-icon" aria-hidden="true" />
            <h3>Keep what you learn</h3>
            <p>Record the perspectives you receive and search them later. The useful advice you have gathered stays yours to revisit.</p>
          </article>
        </div>
      </section>

      <section className="conversation-section" id="point-of-view" aria-labelledby="conversation-title">
        <div className="conversation-inner">
          <div className="conversation-copy">
            <div className="eyebrow">Not another answer machine</div>
            <h2 id="conversation-title">Advice should come<br />from <em>people.</em></h2>
            <p>Panel of Experts is a place to organize real human guidance—not a machine that writes answers for you. You choose who belongs on your panel, what to ask, and which perspectives to keep.</p>
            <div className="conversation-rule"><span /> Thoughtful counsel, in your own words.</div>
          </div>
          <article className="conversation-card" aria-label="An example question with collected perspectives">
            <div className="conversation-card-top"><span>THE QUESTION</span><span className="card-mark">01</span></div>
            <p className="sample-question">“What should I consider before making a change?”</p>
            <div className="card-divider"><span>YOUR PANEL'S PERSPECTIVES</span><span className="divider-line" /></div>
            <div className="perspective-row"><span className="perspective-icon"><MessageCircle size={15} /></span><span><strong>One expert</strong><small>A focused point of view</small></span><ArrowRight size={15} /></div>
            <div className="perspective-row"><span className="perspective-icon second"><MessagesSquare size={15} /></span><span><strong>The whole panel</strong><small>More than one way to see it</small></span><ArrowRight size={15} /></div>
            <div className="record-note"><Search size={14} /><span>Saved perspectives, ready to find again</span></div>
          </article>
        </div>
      </section>

      <section className="manifesto">
        <div className="manifesto-inner">
          <div>
            <div className="eyebrow">Room for better judgment</div>
            <h2>Not every question needs a quick answer.<br /><em>Some deserve a conversation.</em></h2>
          </div>
          <div className="manifesto-copy">
            <p>When the stakes are personal, a thoughtful perspective can help you see what you were missing. Make a little room for that kind of conversation.</p>
            <Link href="/sign-up" className="button-primary" data-testid="link-create-account-manifesto">
              Create your account <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section values-section" aria-labelledby="values-title">
        <div className="values-intro">
          <div className="eyebrow">A considered point of view</div>
          <h2 id="values-title">The value is in the people—and the perspective.</h2>
          <p>A private place to ask, listen, and remember. Nothing more complicated than that.</p>
        </div>
        <div className="value-list">
          <article className="value-item">
            <span className="value-index">A</span>
            <div><h3>Your panel is yours</h3><p>You decide which specialists to bring into your personal space and when to ask for their guidance.</p></div>
          </article>
          <article className="value-item">
            <span className="value-index">B</span>
            <div><h3>Human answers, always</h3><p>When you speak with an expert, record the guidance they share. Answers are not generated by AI.</p></div>
          </article>
          <article className="value-item">
            <span className="value-index">C</span>
            <div><h3>Keep the context</h3><p>Record perspectives and make them searchable, so useful conversations do not disappear into the past.</p></div>
          </article>
        </div>
      </section>

      <section className="closing-cta" aria-labelledby="closing-title">
        <div className="closing-ornament" aria-hidden="true"><span /><span /><span /></div>
        <div className="eyebrow">Start with a question</div>
        <h2 id="closing-title">A little perspective<br /><em>goes a long way.</em></h2>
        <p>Your next thoughtful question can start here.</p>
        <div className="hero-actions">
          <Link href="/sign-up" className="button-primary" data-testid="link-create-account-bottom">Create account <ArrowRight size={16} /></Link>
          <Link href="/sign-in" className="button-outline" data-testid="link-sign-in-bottom">Member sign in</Link>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <Brand />
          <span className="footer-note">A private place for thoughtful guidance.</span>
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
          <div className="eyebrow">A little perspective goes far</div>
          <h1>{signingUp ? <>Good counsel starts<br />with a <em>conversation.</em></> : <>Good to have you<br /><em>back.</em></>}</h1>
          <p>{signingUp ? 'Join a thoughtful community of people who share what they know—and make room for what you know, too.' : 'Your circle of thoughtful people is here when you need a fresh perspective.'}</p>
        </div>
        <div className="auth-assurance"><LockKeyhole size={13} /> Private conversations. Considered advice.</div>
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
        <div className="auth-footer-note"><Sparkles size={12} /> A considered community, built on trust.</div>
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
        signIn: { start: { title: 'Welcome back', subtitle: 'Sign in for a thoughtful perspective.' } },
        signUp: { start: { title: 'Join the panel', subtitle: 'Make room for a better conversation.' } },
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
