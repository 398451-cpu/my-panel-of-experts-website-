import { useGetExperts, useGetQuestions } from '@workspace/api-client-react';
import { ArrowRight, ArrowUpRight, Building2, Plus, Sparkles } from 'lucide-react';
import { Link } from 'wouter';
import { ExpertMark } from '../components/expert-form';
import { PageHeading, LoadError, SkeletonRows } from '../components/member-app';
import { QuestionCard } from '../components/question-card';

export function DashboardPage() {
  const expertsQuery = useGetExperts();
  const questionsQuery = useGetQuestions({ status: 'all' });
  const experts = expertsQuery.data ?? [];
  const questions = questionsQuery.data ?? [];
  if (expertsQuery.isLoading || questionsQuery.isLoading) return <><PageHeading eyebrow="YOUR TECH RESEARCH PANEL" title="Your research, ready." detail="Your company panel and the questions you’re working through." /><SkeletonRows count={4} /></>;
  if (expertsQuery.isError || questionsQuery.isError) return <LoadError onRetry={() => { void expertsQuery.refetch(); void questionsQuery.refetch(); }} />;
  const openCount = questions.filter((question) => !question.answers?.length).length;
  return <div className="dashboard-page">
    <PageHeading eyebrow="YOUR TECH RESEARCH PANEL" title={<>A clearer view,<br /><em>ready when you are.</em></>} detail="A private place to track technology companies and organize your own research." action={<Link href="/ask" className="button-primary" data-testid="button-ask-dashboard"><Plus size={16} /> Add a research question</Link>} />
    <section className="welcome-band"><div className="welcome-mark"><Sparkles size={20} /></div><div><span className="welcome-kicker">Independent research</span><p>Compare one company or your full panel. Questions and notes stay in your workspace; nothing is sent to the companies.</p></div><Link href="/ask" aria-label="Start a research question" data-testid="link-start-question"><ArrowRight size={19} /></Link></section>
    <div className="overview-columns">
      <section className="overview-section experts-overview">
        <div className="section-title-row"><div><span className="section-kicker">TECH COMPANIES YOU TRACK</span><h2>Your panel <span className="count-pill">{experts.length}</span></h2></div><Link href="/experts" className="text-link" data-testid="link-view-experts">View companies <ArrowRight size={14} /></Link></div>
        {experts.length ? <div className="expert-overview-list">{experts.slice(0, 3).map((expert, index) => <Link key={expert.id} href={`/experts/${expert.id}`} className="expert-overview-item" data-testid={`dashboard-expert-${expert.id}`}><ExpertMark name={expert.name} avatarUrl={expert.avatarUrl} /><span className="expert-overview-copy"><strong>{expert.name}</strong><small>{expert.specialty}</small></span><span className={`expert-orbit orbit-tone-${index % 3}`}><ArrowUpRight size={15} /></span></Link>)}</div> : <div className="empty-card"><div className="empty-illustration"><Building2 size={25} /></div><h3>Start with a company you’re researching.</h3><p>Add a technology brand such as ROG (ASUS), NVIDIA, or MSI.</p><Link href="/experts" className="text-link" data-testid="link-add-first-expert">Add your first company <ArrowRight size={14} /></Link></div>}
        {experts.length > 0 && <Link href="/experts" className="add-expert-line" data-testid="link-add-another-expert"><Plus size={15} /> Add a company to your panel</Link>}
      </section>
      <section className="overview-section questions-overview">
        <div className="section-title-row"><div><span className="section-kicker">RESEARCH IN PROGRESS</span><h2>Recent questions</h2></div><Link href="/questions" className="text-link" data-testid="link-all-questions">All questions <ArrowRight size={14} /></Link></div>
        {questions.length ? <div className="recent-question-list">{questions.slice(0, 3).map((question) => <QuestionCard key={question.id} question={question} />)}</div> : <div className="empty-card questions-empty"><div className="empty-number">01</div><h3>No research questions yet.</h3><p>Save a question you want to explore or compare.</p><Link href="/ask" className="text-link" data-testid="link-ask-first">Add a research question <ArrowRight size={14} /></Link></div>}
      </section>
    </div>
    <div className="dashboard-bottom-note"><span className="note-rule" />{openCount ? `${openCount} question${openCount === 1 ? '' : 's'} still need research notes` : 'Your research notes and questions stay private to you.'}<Link href="/questions" data-testid="link-review-questions">Review research <ArrowRight size={13} /></Link></div>
  </div>;
}
