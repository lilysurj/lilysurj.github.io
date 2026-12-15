import { PageShell, type PageProps } from './PageShell';
import { HACKATHONS, RESEARCH, STARTUPS } from '../projects';

export function ProjectsPage(props: PageProps) {
  return (
    <PageShell {...props}>
      {/* Content */}
      <div className="page-content">
        {([['startups', STARTUPS], ['research', RESEARCH], ['hackathons', HACKATHONS]] as const).map(([heading, projects]) => (
          <div key={heading} style={{ marginBottom: '3.5rem' }}>
            <h1 className="section-title">{heading}</h1>
            {projects.map((project) => (
              <section key={project.name} style={{ marginBottom: '2.5rem' }}>
                <h2 className="item-title">{project.name}</h2>
                <p className="meta-text" style={{ marginBottom: '0.75rem' }}>
                  {project.tags.join(' · ')}
                </p>
                <div className="project-row">
                  <div>
                    <p className="body-text">{project.blurb}</p>
                    {project.stack && (
                      <p className="meta-text" style={{ marginTop: '0.6rem' }}>
                        built with {project.stack}
                      </p>
                    )}
                  </div>
                  <div className="project-links body-text">
                    {project.links.map((link) => (
                      <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="text-link">
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        ))}
      </div>
    </PageShell>
  );
}
