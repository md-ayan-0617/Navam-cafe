import { Component, useEffect } from 'react';
import {
  Link,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  createBrowserRouter,
  useLocation,
  useRouteError,
} from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CeilingHeader } from './components/layout/CeilingHeader';
import { StageFooter } from './components/layout/StageFooter';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { VibePage } from './pages/VibePage';
import { ReservePage } from './pages/ReservePage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '70svh',
            display: 'grid',
            placeItems: 'center',
            padding: '2rem',
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)',
          }}
        >
          <div
            style={{
              maxWidth: 560,
              border: '3px solid #141414',
              background: 'var(--bg-card)',
              boxShadow: '6px 6px 0 #141414',
              padding: '2rem',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#D93829' }}>
              SIDE B • PLAYBACK INTERRUPTED
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', margin: '0.6rem 0' }}>
              SOMETHING WENT OFF-TRACK.
            </h1>
            <p style={{ fontSize: '0.92rem', opacity: 0.85, marginBottom: '1.25rem' }}>
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.65rem 1.2rem',
                background: '#141414',
                color: '#F2EFE9',
                border: '2px solid #141414',
                cursor: 'pointer',
              }}
            >
              RELOAD PAGE ↻
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const RouteErrorFallback = () => {
  const error = useRouteError();
  const message =
    (error && (error.statusText || error.message)) || 'Unable to load this cafe track.';

  return (
    <section style={{ minHeight: '70svh', display: 'grid', placeItems: 'center', padding: '2rem' }}>
      <div
        style={{
          maxWidth: 540,
          border: '3px solid #141414',
          background: 'var(--bg-card)',
          boxShadow: '6px 6px 0 #141414',
          padding: '2rem',
        }}
      >
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#D93829' }}>
          ROUTER • TRACK ERROR
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', margin: '0.5rem 0' }}>
          COULDN&apos;T LOAD THIS PAGE.
        </h1>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          {message}
        </p>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 44,
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            fontWeight: 700,
            padding: '0.6rem 1.15rem',
            background: '#D93829',
            color: '#fff',
            border: '2px solid #141414',
          }}
        >
          ← BACK TO THE 90&apos;S CAFE HOME
        </Link>
      </div>
    </section>
  );
};

const ScrollManager = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 240);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [pathname]);

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return () => window.removeEventListener('load', onLoad);
    }

    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('load', onLoad);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
};

const RootLayout = () => (
  <AppErrorBoundary>
    <ScrollManager />
    <ScrollRestoration />
    <CeilingHeader />
    <main>
      <AppErrorBoundary>
        <Outlet />
      </AppErrorBoundary>
    </main>
    <StageFooter />
  </AppErrorBoundary>
);

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: (
      <>
        <CeilingHeader />
        <main>
          <RouteErrorFallback />
        </main>
        <StageFooter />
      </>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'menu', element: <MenuPage /> },
      { path: 'vibe', element: <VibePage /> },
      { path: 'reserve', element: <ReservePage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: '404', element: <NotFoundPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export const App = () => <RouterProvider router={router} />;

export default App;
