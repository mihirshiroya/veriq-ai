import { Outlet } from 'react-router-dom';
import Header from './Header';

export default function Layout() {
  return (
    <div className="app-frame public-frame">
      <a href="#public-main" className="skip-link">Skip to content</a>
      <Header />
      <main id="public-main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </div>
  );
}
