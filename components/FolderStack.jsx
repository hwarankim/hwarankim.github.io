'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

// Where each tab sits across the folder, as a step from the left: shuffled by hand, so the stack
// looks dropped on the desk rather than filed.
const slots = [0, 2, 4, 3, 1, 5, 6];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const when = (d) => (d === 'Present' ? Infinity : Number(d.split(' ')[1]) * 12 + months.indexOf(d.split(' ')[0]));

// The whole time spent at a place: its earliest start to its latest end.
function spanOf(roles) {
  const starts = roles.map((r) => r.dates.split(' to ')[0]);
  const ends = roles.map((r) => r.dates.split(' to ')[1]);
  const first = starts.reduce((a, b) => (when(b) < when(a) ? b : a));
  const last = ends.reduce((a, b) => (when(b) > when(a) ? b : a));
  return `${first} to ${last}`;
}

// A folder opens once its top has risen this far up the screen.
const OPEN_AT = 0.62;
// How long a folder takes to open (the sheet rising out of it, in globals.css). The next folder
// waits this long, so they open one at a time even on a quick scroll.
const OPENING = 640;

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// One folder per workplace, lying on the desk, most recent on top. Scrolling down opens them in
// turn: a folder opens as it rises to the middle of the screen, and a single sheet comes up out
// of it with every role held there, newest first, like the entries on a resume. Nothing needs a
// click; the tabs still work, and jump to their folder.
export default function FolderStack({ work }) {
  // Folders open in order and stay open, so how many are open is the whole state. The page is
  // exported with every folder open (readable without JavaScript); the first measure closes the
  // ones still below the fold.
  const [count, setCount] = useState(work.length);
  const [ready, setReady] = useState(false);
  const stackRef = useRef(null);
  const countRef = useRef(work.length);
  // Folders that open above the screen (a jump, or a fling past them) open at once, and the
  // scroll position is held so the visitor's place does not move.
  const hold = useRef(null);
  const instant = useRef(false);
  const opened = useRef(0);
  const retry = useRef(0);

  const folders = () => [...(stackRef.current?.children ?? [])];

  // How many folders should be open: every one whose top has passed the line. Never fewer than
  // are open already (unless this is the first measure, closing what is still below the fold).
  // Reads five positions and nothing else, so it is cheap to run on scroll.
  const measure = useCallback((first = false) => {
    const list = folders();
    const cur = countRef.current;
    if (!first && cur >= list.length) return;
    const line = window.innerHeight * OPEN_AT;
    const tops = list.map((f) => f.getBoundingClientRect().top);
    let want = Math.max(1, tops.filter((t) => t < line).length);
    if (still()) want = list.length;
    if (first ? want === cur : want <= cur) return;
    if (!first) {
      if (tops.slice(cur, want).some((t) => t < 0)) {
        // Opening above the top of the screen: all at once, and the visitor stays put.
        const anchor = [...stackRef.current.querySelectorAll('.wf-cover')].find((c) => c.getBoundingClientRect().top >= 0);
        hold.current = anchor
          ? { read: () => anchor.getBoundingClientRect().top }
          : { read: () => stackRef.current.getBoundingClientRect().bottom };
        hold.current.was = hold.current.read();
        instant.current = true;
      } else {
        // The folder still opening has not pushed the next one down yet; it waits its turn.
        const wait = OPENING - (performance.now() - opened.current);
        if (wait > 0) {
          window.clearTimeout(retry.current);
          retry.current = window.setTimeout(() => measure(), wait + 20);
          return;
        }
        want = cur + 1;
      }
    }
    countRef.current = want;
    opened.current = performance.now();
    setCount(want);
  }, []);

  // After folders open above the screen, put the visitor back where they were.
  useLayoutEffect(() => {
    const h = hold.current;
    if (h) {
      window.scrollBy(0, h.read() - h.was);
      hold.current = null;
    }
    if (!instant.current) return undefined;
    instant.current = false;
    const raf = requestAnimationFrame(() => stackRef.current?.classList.remove('is-instant'));
    return () => cancelAnimationFrame(raf);
  }, [count]);

  // Open every folder up to this one at once, then bring it, or one of its roles, into view.
  const goTo = useCallback((i, el) => {
    const list = folders();
    if (countRef.current < i + 1) {
      instant.current = true;
      countRef.current = i + 1;
      setCount(i + 1);
    }
    // Wait out the folder's entrance (arriving on a link), or it is measured mid-slide.
    requestAnimationFrame(() => {
      const sliding = list[i]?.getAnimations?.() ?? [];
      Promise.all(sliding.map((a) => a.finished.catch(() => {}))).then(() => {
        (el ?? list[i])?.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
      });
    });
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };

    // Arriving on a role's link (/work-experience/#kpack, from the menu bar's outline): open the
    // folders down to that role and bring it into view.
    const onHash = () => {
      const anchor = decodeURIComponent(window.location.hash.slice(1));
      const role = anchor && document.getElementById(anchor);
      const i = role ? folders().findIndex((f) => f.contains(role)) : -1;
      if (i === -1) return false;
      goTo(i, role);
      return true;
    };

    if (!onHash()) measure(true);
    requestAnimationFrame(() => setReady(true));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(retry.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', onHash);
    };
  }, [measure, goTo]);

  const n = Math.max(...slots.slice(0, work.length)) + 1;

  return (
    <ol ref={stackRef} className={`stack${ready ? ' is-ready' : ''}${instant.current ? ' is-instant' : ''}`} style={{ '--n': n }}>
      {work.map((w, i) => {
        const isOpen = i < count;
        const slot = slots[i] ?? i;
        const id = `folder-${i}`;
        const edge = slot === 0 ? ' wf-at-start' : slot === n - 1 ? ' wf-at-end' : '';
        return (
          <li key={w.org} className={`wf${edge}${isOpen ? ' is-open' : ''}`} style={{ '--i': i, '--slot': slot }}>
            <h2 className="wf-tabrow">
              <button type="button" className="wf-tab" aria-expanded={isOpen} aria-controls={id} onClick={() => goTo(i)}>
                {w.org}
              </button>
            </h2>
            <div className="wf-face" onClick={(e) => { if (!isOpen && !e.target.closest('a, button')) goTo(i); }}>
              <div className="wf-edges" aria-hidden="true"><span style={{ '--k': 0 }} /></div>
              <div className="wf-detail" id={id} role="region" aria-label={`${w.org}, roles`}>
                <div className="wf-detail-inner">
                  <div className="wf-sheet">
                    {w.roles.map((r) => {
                      const line = [r.kind || w.kind, r.place || w.place].filter(Boolean).join(' · ');
                      return (
                        <article key={r.title} id={r.anchor} className="wf-role">
                          <header className="wf-role-head">
                            <h3>{r.title}</h3>
                            <p className="wf-role-dates">{r.dates}</p>
                            <p className="wf-role-unit">{r.unit || w.org}</p>
                            {line && <p className="wf-role-line">{line}</p>}
                          </header>
                          {r.points.length > 0 && (
                            <ul>
                              {r.points.map((p) => <li key={p}>{p}</li>)}
                            </ul>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="wf-cover">
                <p className="wf-dates">{spanOf(w.roles)}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
