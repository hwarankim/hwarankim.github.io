import CourseDeck from '../../components/CourseDeck';
import { FolderBack, FolderHero, Pic, TopBar } from '../../components/Folder';
import { project, site } from '../../lib/site';

export const metadata = { title: 'Academics' };

const facts = [
  { value: 'NC State', note: 'Home university, Raleigh' },
  { value: 'Marketing', note: 'Business major, class of 2027' },
  { value: 'Philosophy', note: 'Minor' },
  { value: 'International studies', note: 'Minor' },
  { value: 'Seoul National University', note: 'Exchange student' },
];

const themes = [
  {
    title: 'Marketing',
    text: 'The major. How brands find an audience, earn its attention and keep it.',
    courses: [
      { name: 'Marketing Methods', href: `#${project.id}`, hint: 'Team project below' },
      'Consumer Behavior (upcoming, Spring 2027)',
      'Professional Selling (upcoming, Spring 2027)',
      'Marketing Research (upcoming, Spring 2027)',
    ],
    where: 'NC State, Fall 2026 – Spring 2027',
  },
  {
    title: 'Philosophy',
    text: 'A minor. Argument, ethics and how to weigh evidence before reaching a conclusion.',
    courses: ['Contemporary Moral Issues', 'Knowledge and Skepticism', 'Philosophy of Law'],
    where: 'NC State, Spring 2025 – Spring 2027',
  },
  {
    title: 'International studies',
    text: 'A minor. How trade, policy and culture move across borders.',
    courses: ['Intro to International Studies', 'International Law', 'Theories of Globalization'],
    where: 'NC State, Spring 2024 – Spring 2027',
  },
  {
    title: 'Exchange in Seoul',
    text: 'Coursework taken on exchange at Seoul National University.',
    courses: [
      'Korean Literature in a Global Context',
      'Human Rights, NGO, and International Community',
      'Life in Contemporary Korea',
      'Understanding Asian Philosophy',
    ],
    where: 'Seoul National University, Fall 2026',
  },
];

export default function Academics() {
  return (
    <div className="page-academics">
      <TopBar current="/academics/" />
      <main>
        <FolderHero
          title="Academics"
          bg="snuGate"
          sentence="Business marketing student on a long-term pre-law track, with a specialty interest in East Asia."
          actions={
            <>
              <a className="btn btn-primary" href={site.resume}>Resume (PDF)</a>
              <a className="text-link" href="#coursework">Coursework by theme</a>
            </>
          }
        />

        <section className="facts section" aria-labelledby="facts-title">
          <h2 id="facts-title" className="visually-hidden">Academic background</h2>
          <dl className="facts-row">
            {facts.map((f) => (
              <div key={f.value} data-reveal>
                <dt>{f.value}</dt>
                <dd>{f.note}</dd>
              </div>
            ))}
          </dl>
          <div className="facts-essay" data-reveal>
            <p>
              With my philosophy and international studies minors, I&rsquo;ve been able to focus on
              the underlying frameworks that govern global society, while my business marketing
              major provides the technical skills required to navigate the marketplace. After
              taking courses like Social Deviance and Intro to International Studies, I found myself
              yearning for perspectives beyond a Western lens. A five-week language program at
              Yonsei University in 2023 was my first attempt at that, and Seoul National University
              has gone further in shaping my own cultural identity.
            </p>
            <p>
              So far, being seen as a foreigner in a familiar country has put me on the other side
              of what I help students navigate at NC State&rsquo;s Office of International
              Services. There, I&rsquo;ve personally seen how a shift in federal policy lands on real
              people; here, dual citizenship landed me in a kind of administrative purgatory, where
              my Korean passport disqualified me from what exchange students receive, and the lack
              of a resident registration number (similar to a US Social Security number) ruled out
              the rest. Now that I&rsquo;ve finally finished the required paperwork to settle my
              ambiguous citizenship status, I&rsquo;m determined to look on the bright side: I hope
              to return to Korea, and when I do, I&rsquo;m excited to explore the academic and
              career opportunities this change will open up.
            </p>
          </div>
          <div className="facts-pics">
            <Pic name="belltower" className="facts-pic-a" />
            <Pic name="winston" className="facts-pic-b" />
          </div>
        </section>

        <CourseDeck themes={themes} />

        <section className="report section" id={project.id} aria-labelledby="report-title">
          <article className="report-sheet" data-reveal>
            <p className="report-meta">
              <span>{project.course}</span>
              <span>{project.where}</span>
            </p>
            <h2 id="report-title" className="report-title">{project.title}</h2>
            <p className="report-summary">{project.summary}</p>

            <dl className="report-figures">
              {project.figures.map((f) => (
                <div key={f.value}>
                  <dt>{f.value}</dt>
                  <dd>{f.note}</dd>
                </div>
              ))}
            </dl>

            <ol className="report-sections">
              {project.sections.map((s) => (
                <li key={s.title}>
                  <h3 className="report-head">{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>

            <h3 className="report-head report-head-wide">The problem we focused on</h3>
            <p className="report-problem">{project.problem}</p>

            <h3 className="report-head report-head-wide">What we recommended, by the 4 Ps</h3>
            <dl className="report-ps">
              {project.recommendations.map((r) => (
                <div key={r.p}>
                  <dt>{r.p}</dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>

            <div className="report-stub">
              {project.role && <p className="report-role">My part: {project.role}</p>}
              <p>{project.team}. {project.sources}</p>
            </div>
          </article>
        </section>
      </main>
      <FolderBack current="/academics/" stamp="bukchon" credits={['snuGate', 'belltower', 'winston']} />
    </div>
  );
}
