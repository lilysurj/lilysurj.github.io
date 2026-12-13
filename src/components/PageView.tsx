import type { Page } from '../pages';
import { PageShell, type PageProps } from './PageShell';

export function PageView({ page, ...props }: PageProps & { page: Page }) {
  return (
    <PageShell {...props}>
      <div className="page-content">
        <h1 className="page-title">{page}</h1>

        {/* placeholder content */}
        <p className="body-text" style={{ opacity: 0.35 }}>coming soon</p>
      </div>
    </PageShell>
  );
}
