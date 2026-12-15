import lilyPhoto from '../assets/lily.png?w=1120&format=webp';
import { PageShell, type PageProps } from './PageShell';

export function AboutPage(props: PageProps) {
  return (
    <PageShell {...props}>
      {/* Content */}
      <div
        className="page-content"
        style={{
          // Fills the screen with the footer, so on a laptop nothing scrolls
          flex: '1 0 auto',
          paddingTop: '6rem',
          display: 'flex',
          flexDirection: 'row',
          gap: '3rem',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div className="about-text" style={{ flex: '0 1 auto', maxWidth: 'clamp(300px, 45%, 560px)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <p className="body-text">
            hey! i&#39;m lily, a student at <a href="https://www.hmc.edu/about/facts/" target="_blank" rel="noreferrer" className="text-link">harvey mudd</a> studying cs and math with a concentration in econ. i&#39;ve done national security work with <a href="https://www.infragardlosangeles.org/" target="_blank" rel="noreferrer" className="text-link">infragard</a> and the doj, and research in nlp and secure memory. in summer 2027, i&#39;ll be interning at <a href="https://www.palantir.com/" target="_blank" rel="noreferrer" className="text-link">palantir</a>.
          </p>

          <p className="body-text">
            outside the lab, i swim and i&#39;m getting into <button onClick={() => props.onNavigate?.('gallery')} className="text-link">film photography</button>. i also love wordle, and i&#39;m usually listening to <a href="https://music.youtube.com/@lilysurj" target="_blank" rel="noreferrer" className="text-link">house music</a>.
          </p>

          <p className="body-text">
            reach out at lsurjadinata [at] hmc [dot] edu, or find me on <a href="https://www.linkedin.com/in/lilysurjadinata/" target="_blank" rel="noreferrer" className="text-link">linkedin</a>, <a href="https://github.com/lilysurj" target="_blank" rel="noreferrer" className="text-link">github</a>, and <a href="https://www.instagram.com/lilysurj/" target="_blank" rel="noreferrer" className="text-link">instagram</a>.
          </p>
        </div>

        {/* Photo centered in remaining space */}
        <div className="about-photo" style={{ flex: '1 1 280px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <img
            src={lilyPhoto}
            alt="lily surjadinata"
            width={1120}
            height={840}
            style={{ width: 'clamp(200px, 100%, 560px)', height: 'auto', display: 'block' }}
          />
        </div>
      </div>
    </PageShell>
  );
}
