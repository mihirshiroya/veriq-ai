import { Mark } from '../components/Layout/Brand';
import { ArrowRight } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { Button } from '../components/primitives/button';
import { useAppSelector } from '../hooks/redux';

export default function Home() {
  const authenticated = useAppSelector(state => state.auth.isAuthenticated);
  if (authenticated) return <Navigate to="/dashboard" replace />;

  return (
    <section className="workspace-feature animate-fade-in flex flex-1 items-center justify-center px-6 py-16 text-center">
      <div className="max-w-160">
        <div className="mb-6 flex justify-center"><Mark size={46} /></div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Internal audit workspace</h1>
        <p className="mx-auto mt-3 max-w-95 text-base leading-relaxed text-workspace-muted sm:text-lg">
          Access Audit Copilot with an account for your assigned audit role.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-workspace-accent text-workspace hover:bg-workspace-accent/85">
            <Link to="/login">Sign in <ArrowRight aria-hidden="true" /></Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/register">Create account</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
