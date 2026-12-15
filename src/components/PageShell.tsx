import { useEffect, useState, type ReactNode } from 'react';
import { SiteNav } from './SiteNav';
import type { Page } from '../pages';

export type PageProps = { onBack: () => void; onBackStart?: () => void; onNavigate?: (page: Page) => void };

// Shared frame for every inner page: blue background, fade-in, and the open nav,
// whose links and star fade away once you scroll down, plus the copyright footer.
export function PageShell({ onBack, onBackStart, onNavigate, hideNav = false, children }: PageProps & { hideNav?: boolean; children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      className={visible ? 'page page-visible' : 'page'}
      onScroll={(e) => setIsScrolled((e.target as HTMLDivElement).scrollTop > 80)}
    >
      <div hidden={hideNav} inert={hideNav}>
        <SiteNav startOpen hideNavItems={isScrolled} hideStar={isScrolled} onNavigate={onNavigate} onCloseStart={onBackStart} onClose={onBack} />
      </div>
      {children}
      <footer className="page-footer meta-text">© 2026 lily surjadinata</footer>
    </div>
  );
}
