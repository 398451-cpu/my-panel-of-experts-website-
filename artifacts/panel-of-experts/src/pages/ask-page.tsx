import { getGetQuestionsQueryKey, getSearchPanelQueryKey, useCreateQuestion, useGetExperts } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Check, LockKeyhole, MessageSquareText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { PageHeading } from '../components/member-app';

const topics = ['Gaming PCs & laptops', 'Graphics & components', 'Monitors & displays', 'Peripherals', 'Software & drivers', 'Support & warranty', 'Other'];

export function AskPage() {
  const [, navigate] = useLocation();
  const [body, setBody] = useState('');
  const [topic, setTopic] = useState('');
  const [expert, setExpert] = useState('');
  const [error, setError] = useState('');
  const expertsQuery = useGetExperts();
  const experts = expertsQuery.data ?? [];
  const create = useCreateQuestion();
  const queryClient = useQueryClient();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('expert');
    if (id) setExpert(id);
  }, []);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!body.trim() || !topic) { setError('Write your research question and choose a product area to continue.'); return; }
    create.mutate({ data: { body: body.trim(), topic, expertId: expert ? Number(expert) : null } }, {
      onSuccess: async (question) => {
        await queryClient.invalidateQueries({ queryKey: getGetQuestionsQueryKey() });
        await queryClient.invalidateQueries({ queryKey: getSearchPanelQueryKey() });
        navigate(`/questions/${question.id}`);
      },
      onError: () => setError('Your question could not be saved. Please try again.'),
    });
  };
  return <div className="ask-page">
    <PageHeading eyebrow="START A RESEARCH QUESTION" title={<>What are you<br /><em>comparing?</em></>} detail="Save a question about the products, services, or companies you’re researching." />
    <div className="ask-layout">
      <form className="ask-form" onSubmit={submit}>
        <label className="form-section-label" htmlFor="question-body"><span>01</span> Research question</label>
        <textarea id="question-body" rows={5} maxLength={3000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="What do you want to know or compare?" data-testid="input-question-body" />
        <div className="character-count">{body.length} / 3,000</div>
        <label className="form-section-label" htmlFor="question-topic"><span>02</span> Product area</label>
        <select id="question-topic" value={topic} onChange={(event) => setTopic(event.target.value)} data-testid="select-question-topic"><option value="">Choose a product area</option>{topics.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <label className="form-section-label" htmlFor="question-expert"><span>03</span> Company to research</label>
        <select id="question-expert" value={expert} onChange={(event) => setExpert(event.target.value)} data-testid="select-question-expert"><option value="">Compare across my panel</option>{experts.map((company) => <option key={company.id} value={company.id}>{company.name} — {company.specialty}</option>)}</select>
        {experts.length === 0 && !expertsQuery.isLoading && <div className="form-hint">Add a technology company to your panel first, such as <a href="/experts">ROG (ASUS), NVIDIA, or MSI</a>.</div>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button-primary ask-submit" type="submit" disabled={create.isPending || expertsQuery.isLoading} data-testid="button-submit-question">{create.isPending ? 'Saving your question…' : 'Save research question'} <ArrowRight size={16} /></button>
        <div className="form-privacy"><LockKeyhole size={14} /> This question is private to your panel.</div>
      </form>
      <aside className="ask-side-note"><div className="ask-side-art"><MessageSquareText size={25} /><span className="art-line line-a" /><span className="art-line line-b" /></div><span className="section-kicker">INDEPENDENT RESEARCH</span><h2>Good comparisons start with a clear question.</h2><p>Your panel is a private research tool, not a company support channel. Save what you want to compare, then add the information you find.</p><div className="manual-note"><Check size={15} /> Companies aren’t contacted; research notes are added by you.</div></aside>
    </div>
  </div>;
}
