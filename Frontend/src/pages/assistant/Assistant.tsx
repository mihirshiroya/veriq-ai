import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUp, ChartColumn, Database, FileText, ListChecks, ShieldCheck, Clock, BookOpen } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { assistantApi, assistantKeys, type AgentRun } from '../../api/assistant';
import { AnswerCard } from '../../components/assistant/AnswerCard';
import { Button } from '../../components/primitives/button';
import { ErrorState, PageSkeleton } from '../../components/workspace/Feedback';
import { formatDateTime } from '../../lib/format';
import { FormError, Panel } from '../assurance/AssuranceLayout';
import { Mark } from '../../components/Layout/Brand';
import { useAppSelector } from '../../hooks/redux';

const SUGGESTIONS = [
  ['Vendor risk', 'Which vendors have the highest risk right now?', ChartColumn],
  ['Duplicate payments', 'Which policy clauses cover duplicate payments?', FileText],
  ['Overdue actions', 'Show overdue remediation actions', Clock],
  ['Untested controls', 'Which controls have not been tested?', ShieldCheck],
] as const;

export default function Assistant() {
  const name = useAppSelector(state => state.auth.user?.firstName);
  const [params] = useSearchParams();
  const findingId = params.get('finding');
  const [message, setMessage] = useState('');
  const [answers, setAnswers] = useState<AgentRun[]>([]);
  const queryClient = useQueryClient();
  const history = useQuery({ queryKey: assistantKeys.runs, queryFn: ({ signal }) => assistantApi.runs(signal) });
  const ask = useMutation({
    mutationFn: (question: string) => assistantApi.ask(question, findingId),
    onSuccess: run => {
      setAnswers(current => [run, ...current]);
      setMessage('');
      void queryClient.invalidateQueries({ queryKey: assistantKeys.runs });
    },
  });

  const submit = (question = message) => {
    const trimmed = question.trim();
    if (trimmed && !ask.isPending) ask.mutate(trimmed);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    submit();
  };

  return (
    <section className="mx-auto grid max-w-3xl gap-6">
      <div className={answers.length || ask.isPending ? 'pt-2' : 'assistant-intro'}>
        <div className="mb-8 text-center">
          <div className="mb-5 flex justify-center"><Mark size={44} /></div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[2rem] sm:leading-tight">
            <span className="sr-only">Assistant · </span>Ask about your audits{name && `, ${name}`}.
          </h1>
          <p className="mt-2 text-muted-foreground">Explore findings, vendors, controls and policies. Each answer includes its sources.</p>
        </div>
        <div className="rounded-[22px] bg-muted p-1">
          <form
            className="rounded-[18px] border border-border bg-card p-4 shadow-xs focus-within:border-ring sm:p-5"
            onSubmit={event => { event.preventDefault(); submit(); }}
          >
            <label htmlFor="assistant-question" className="sr-only">Your question</label>
            <textarea
              id="assistant-question"
              className="block min-h-20 w-full resize-y leading-relaxed outline-none placeholder:text-[#76767a]"
              maxLength={1000}
              value={message}
              onChange={event => setMessage(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask about your findings, vendors or policies…"
            />
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2">
                <Database size={14} aria-hidden="true" /> Demo data
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2">
                <BookOpen size={14} aria-hidden="true" /> Read-only
              </span>
              {findingId && <Link className="underline" to={`/findings/${findingId}`}>About this finding</Link>}
              <Button type="submit" size="icon" className="ml-auto disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100" aria-label={ask.isPending ? 'Gathering sources' : 'Ask'} disabled={ask.isPending || !message.trim()}>
                <ArrowUp aria-hidden="true" />
              </Button>
            </div>
            <FormError error={ask.error} />
          </form>
          <aside aria-label="Demo data" className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
            <ListChecks size={16} className="shrink-0" aria-hidden="true" />
            Answers use your organization’s demo records and policy clauses. Review each draft.
          </aside>
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map(([label, suggestion, Icon]) => (
            <button key={suggestion} type="button" disabled={ask.isPending} title={suggestion}
              onClick={() => submit(suggestion)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-input px-3 py-2 text-[13px] hover:bg-muted disabled:opacity-50">
              <Icon size={15} aria-hidden="true" className="text-muted-foreground" />{label}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" className="grid min-w-0 gap-5 empty:hidden">
        {ask.isPending && <PageSkeleton label="Gathering sources" rows={2} />}
        {answers.map(run => <AnswerCard key={run.id} run={run} />)}
      </div>
      <aside id="assistant-history" tabIndex={-1} className="grid scroll-mt-24 items-start gap-4 sm:grid-cols-2">
        <Panel title="Recent runs">
          {history.isPending ? <PageSkeleton label="Loading runs" rows={3} />
            : history.isError ? <ErrorState title="Unable to load runs" onRetry={() => void history.refetch()} />
            : history.data.runs.length === 0 ? <p className="text-sm text-muted-foreground">No runs yet.</p>
            : (
              <ul className="grid divide-y divide-border">
                {history.data.runs.slice(0, 10).map(run => (
                  <li key={run.id} className="grid gap-0.5 py-2">
                    <Link to={`/assistant/runs/${run.id}`} className="line-clamp-2 text-sm font-medium text-primary underline-offset-4 hover:underline">{run.question}</Link>
                    <span className="text-xs text-muted-foreground">{formatDateTime(run.createdAt)}{run.user ? ` · ${run.user.name}` : ''}</span>
                  </li>
                ))}
              </ul>
            )}
        </Panel>
        {history.data && (
          <Panel title="Read-only tools">
            <ul className="grid gap-2 text-sm">
              {history.data.tools.map(tool => (
                <li key={tool.name}>
                  <span className="font-mono text-xs text-foreground">{tool.name}</span>
                  <p className="text-xs leading-relaxed text-muted-foreground">{tool.description}</p>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </aside>
    </section>
  );
}
