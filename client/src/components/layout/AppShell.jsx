import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const BACK_MAP = {
  '/ancestor':   '/',
  '/candidates': '/ancestor',
  '/generating': '/candidates',
  '/story':      '/candidates',
  '/gallery':    '/',
};

const PAGE_TITLES = {
  '/':           null,
  '/ancestor':   'Ancestor Info',
  '/candidates': 'Story Candidates',
  '/generating': 'Crafting Your Story',
  '/story':      'Your Story',
  '/gallery':    'Story Library',
  '/account':    'Create Account',
};

// Pages where the AppShell chrome is hidden (full-screen layouts)
const BARE_PAGES = ['/account'];

export default function AppShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useApp();

  const backPath = BACK_MAP[location.pathname];
  const pageTitle = PAGE_TITLES[location.pathname];
  const isHome = location.pathname === '/';
  const isBare = BARE_PAGES.includes(location.pathname);

  if (isBare) {
    return <div className="min-h-screen flex flex-col bg-parchment-50">{children}</div>;
  }

  const galleryCount = state.publishedStories.length;

  return (
    <div className="min-h-screen flex flex-col bg-parchment-50">
      {/* Top nav */}
      <header className="sticky top-0 z-10 bg-parchment-50/90 backdrop-blur-sm border-b border-bark-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          {/* Back button */}
          {backPath && (
            <button
              onClick={() => navigate(backPath)}
              className="btn-ghost py-1.5 px-3 text-sm"
              aria-label="Go back"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M10 12L6 8l4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Back
            </button>
          )}

          {/* Logo / wordmark */}
          <Link to="/" className="flex items-center gap-2 flex-1">
            {!isHome && (
              <span className="font-serif text-bark-400 text-sm font-normal hidden sm:inline">
                Family Stories
              </span>
            )}
          </Link>

          {/* Page title (centered) */}
          {pageTitle && (
            <span className="font-sans text-sm font-medium text-bark-500 absolute left-1/2 -translate-x-1/2">
              {pageTitle}
            </span>
          )}

          {/* Gallery link */}
          <Link to="/gallery" className="btn-ghost py-1.5 px-3 text-sm ml-auto">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2" width="5" height="5" rx="1" />
              <rect x="9" y="2" width="5" height="5" rx="1" />
              <rect x="2" y="9" width="5" height="5" rx="1" />
              <rect x="9" y="9" width="5" height="5" rx="1" />
            </svg>
            {galleryCount > 0 && (
              <span className="ml-0.5 bg-parchment-300 text-bark-700 text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center">
                {galleryCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        <div className="animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
