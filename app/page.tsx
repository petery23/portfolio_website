'use client';

import { useState, useEffect, useRef, useMemo, Fragment } from 'react';
import Image from 'next/image';
import { PROJECTS, type Project } from './data/projects';
import { EXPERIENCE } from './data/experience';
import { BLOG_POSTS } from './data/blog';

const SORTED_POSTS = [...BLOG_POSTS].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
);

// ─── SVG icons ──────────────────────────────────────────────────────────────
function IconFolder() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <path d="M1 3.5A1.5 1.5 0 012.5 2H6l1.5 1.5H14a1.5 1.5 0 011.5 1.5v7A1.5 1.5 0 0114 13.5H2.5A1.5 1.5 0 011 12V3.5z" fill="#dcb67a" />
    </svg>
  );
}

function IconEnv() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <path d="M4 1h5.5L13 4.5V15H4V1z" fill="#fef3c7" stroke="#f0d07a" strokeWidth="0.8" />
      <path d="M9.5 1v3.5H13" fill="none" stroke="#f0d07a" strokeWidth="0.8" />
      <text x="3.5" y="12" fontSize="4.5" fill="#8a5700" fontFamily="monospace" fontWeight="700">.env</text>
    </svg>
  );
}

function IconMd() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <path d="M4 1h5.5L13 4.5V15H4V1z" fill="#d2e3ff" stroke="#aecbf0" strokeWidth="0.8" />
      <path d="M9.5 1v3.5H13" fill="none" stroke="#aecbf0" strokeWidth="0.8" />
      <text x="5" y="12" fontSize="5.5" fill="#0969da" fontFamily="monospace" fontWeight="700">MD</text>
    </svg>
  );
}

function IconPdf() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <path d="M4 1h5.5L13 4.5V15H4V1z" fill="#ffd9d6" stroke="#f0aaa5" strokeWidth="0.8" />
      <path d="M9.5 1v3.5H13" fill="none" stroke="#f0aaa5" strokeWidth="0.8" />
      <text x="4.4" y="12" fontSize="4.5" fill="#a40e26" fontFamily="monospace" fontWeight="700">PDF</text>
    </svg>
  );
}

function IconSettings() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" style={{ flexShrink: 0 }}>
      <path d="M2 5h6M12 5h2M2 11h2M8 11h6" /><circle cx="10" cy="5" r="1.8" /><circle cx="6" cy="11" r="1.8" />
    </svg>
  );
}

function FileIcon({ id }: { id: string }) {
  if (id === 'dotenv') return <IconEnv />;
  if (id === 'resume') return <IconPdf />;
  if (id === 'settings') return <IconSettings />;
  return <IconMd />;
}

// ─── File tree structure ────────────────────────────────────────────────────
interface TreeNodeData {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: TreeNodeData[];
}

const TREE: TreeNodeData[] = [
  { id: 'readme', name: 'README.md', type: 'file' },
  { id: 'experience', name: 'experience.md', type: 'file' },
  { id: 'resume', name: 'resume.pdf', type: 'file' },
  {
    id: 'projects', name: 'projects', type: 'folder',
    children: PROJECTS.map(p => ({ id: p.id, name: p.filename, type: 'file' as const })),
  },
  {
    id: 'blog', name: 'blog', type: 'folder',
    children: SORTED_POSTS.map(p => ({ id: p.id, name: p.filename, type: 'file' as const })),
  },
  { id: 'dotenv', name: '.env', type: 'file' },
];


// ─── Content components ─────────────────────────────────────────────────────
// ─── Search index for command palette ───────────────────────────────────────
interface SearchEntry {
  fileId: string;
  label: string;
  detail: string;
  searchText: string;
}

const SEARCH_INDEX: SearchEntry[] = [
  {
    fileId: 'readme',
    label: 'README.md',
    detail: 'About and contact',
    searchText: 'readme.md peter yungman about contact pinned university of florida cs portfolio linkedin github email',
  },
  { fileId: 'experience', label: 'experience.md', detail: 'Work and school', searchText: ['experience.md work timeline school', ...EXPERIENCE.map(r => r.org + ' ' + r.role)].join(' ').toLowerCase() },
  { fileId: 'resume', label: 'resume.pdf', detail: 'Résumé', searchText: 'resume.pdf résumé cv download' },
  ...PROJECTS.map(p => ({
    fileId: p.id,
    label: p.filename,
    detail: p.title,
    searchText: [p.filename, p.title, p.tagline, ...p.stack].join(' ').toLowerCase(),
  })),
  ...SORTED_POSTS.map(p => ({
    fileId: p.id,
    label: p.filename,
    detail: p.title,
    searchText: [p.filename, p.title, p.date].join(' ').toLowerCase(),
  })),
  {
    fileId: 'settings',
    label: 'Settings',
    detail: 'Appearance, accent color, theme',
    searchText: 'settings appearance accent color theme dark light',
  },
  {
    fileId: 'dotenv',
    label: '.env',
    detail: 'DONT OPEN. PRIVATE KEYS HERE.',
    searchText: '.env linkedin secrets',
  },
];

// ─── Command Palette ────────────────────────────────────────────────────────
function CommandPalette({ open, onClose, openFile }: {
  open: boolean;
  onClose: () => void;
  openFile: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX;
    return SEARCH_INDEX.filter(e => e.searchText.includes(q));
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => { setActiveIdx(0); }, [results]);

  // While open: Escape closes from anywhere, Tab stays on the search box, and closing gives focus back
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab') { e.preventDefault(); inputRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus();
    };
  }, [open]);

  const select = (idx: number) => {
    if (results[idx]) {
      openFile(results[idx].fileId);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIdx(i => Math.min(i + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIdx(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        select(activeIdx);
        break;
    }
  };

  if (!open) return null;

  return (
    <div className="palette-backdrop" onClick={onClose}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search files" onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="palette-input"
          aria-label="Search files by name"
          placeholder="Search files by name..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="palette-results">
          {results.length === 0 ? (
            <div className="palette-empty">No matching files</div>
          ) : (
            results.map((entry, i) => (
              <div
                key={entry.fileId}
                ref={i === activeIdx ? el => el?.scrollIntoView({ block: 'nearest' }) : undefined}
                className={`palette-row${i === activeIdx ? ' active' : ''}`}
                onClick={() => select(i)}
                onMouseEnter={() => setActiveIdx(i)}
              >
                <FileIcon id={entry.fileId} />
                <span className="palette-label">{entry.label}</span>
                <span className="palette-detail">{entry.detail}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const FEATURED: { id: string; image: string; blurb: string }[] = [
  { id: 'ask-coil', image: '/askcoil/ote6bfs3wRo.jpg', blurb: 'Tech explainers. One reel hit 62K views' },
  { id: 'postmark', image: '/postmark/1.jpg', blurb: 'A Roblox story game with eight islands' },
  { id: 'exospace', image: '/exospace/demo.jpg', blurb: 'Control any computer or phone by voice' },
];

function ReadmeContent({ openFile }: { openFile: (id: string) => void }) {
  return (
    <div className="md">
      <div className="profile-row">
        <div className="avatar-wrap">
          <Image
            src="/headshot.jpg"
            alt="Peter Yungman"
            width={150}
            height={150}
            priority
          />
        </div>
        <div style={{ paddingTop: 8 }}>
          <h1 className="profile-name">Peter Yungman</h1>
          <div className="profile-sub">CS at the University of Florida &middot; Class of 2028 &middot; GPA 4.0</div>
        </div>
      </div>

      <p>
        I&apos;m a junior studying computer science at UF. Below is what I&apos;m doing now and next, then the
        projects I&apos;d most like you to see.
      </p>

      <button type="button" className="now-block" onClick={() => openFile('experience')} aria-label="Open my experience timeline">
        <span><b>next</b> Datadog, software engineering intern in New York, summer 2027</span>
        <span><b>now</b> Vispero (assistive technology), contract software engineer</span>
        <span><b>now</b> Dream Team Engineering, VP Technology</span>
        <span><b>2026</b> Chicago Cubs, software engineering intern</span>
      </button>

      <h2>Start here</h2>
      <div className="cards">
        {FEATURED.map(f => {
          const p = PROJECTS.find(x => x.id === f.id)!;
          return (
            <button type="button" key={f.id} className="card" onClick={() => openFile(f.id)}>
              <span className="card-img"><Image src={f.image} alt="" fill loading="eager" sizes="(max-width: 600px) 100vw, 260px" /></span>
              <span className="card-title">{p.title.split(':')[0]}</span>
              <span className="card-desc">{f.blurb}</span>
            </button>
          );
        })}
      </div>

      <h2>Contact</h2>
      <p>If something here looks interesting, email me or message me on LinkedIn.</p>
      <div className="contact-grid">
        {[
          ['linkedin', '/in/peter-yungman', 'https://www.linkedin.com/in/peter-yungman/'],
          ['github', '@petery23', 'https://github.com/petery23'],
          ['email', 'peter.yungman@ufl.edu', 'mailto:peter.yungman@ufl.edu'],
        ].map(([label, value, href]) => (
          <a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className="contact-card">
            <div className="cc-dot" />
            <div>
              <div className="cc-label">{label}</div>
              <div className="cc-value">{value}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

// Wide videos play in place. Upright ones open in a player on top, so the grid never moves.
function VideoCard({ id, title, image, wide }: { id: string; title: string; image: string; wide?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (playing) dialog.current?.showModal();
  }, [playing]);

  const player = <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />;

  return (
    <figure className={`video${wide ? ' wide' : ''}`}>
      <div className="video-frame">
        {playing && wide ? player : (
          <button type="button" onClick={e => { e.currentTarget.focus(); setPlaying(true); }} aria-label={`Play: ${title}`}>
            <Image src={image} alt="" fill sizes={wide ? '(max-width: 768px) 100vw, 780px' : '220px'} />
            <span className="play" aria-hidden="true" />
          </button>
        )}
      </div>
      <figcaption>{title}</figcaption>
      {playing && !wide && (
        <dialog ref={dialog} className="player" aria-label={title} onClose={() => setPlaying(false)}
          onKeyDown={e => e.stopPropagation()}
          onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
          <div className="player-box">
            <div className="player-bar">
              <span>{title}</span>
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>Close</button>
            </div>
            {player}
          </div>
        </dialog>
      )}
    </figure>
  );
}

// Counts up to the real number, such as "62K views". Screen readers get the finished text.
function CountUp({ text, go }: { text: string; go: number }) {
  const [, digits, rest] = text.match(/^(\d+)(.*)$/)!;
  const goal = Number(digits);
  const [n, setN] = useState(goal);
  useEffect(() => {
    if (!go) return;
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / 1500);
      setN(Math.round(goal * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); setN(goal); };
  }, [go, goal]);
  return (
    <b>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true"><span className="hl-num" style={{ minWidth: `${digits.length}ch` }}>{n}</span>{rest}</span>
    </b>
  );
}

// The most watched reel. The counts run up and hearts rise once when it comes into view, and again on hover.
function Highlight({ h }: { h: NonNullable<Project['highlight']> }) {
  const [go, setGo] = useState(0);
  const ref = useRef<HTMLAnchorElement>(null);
  const last = useRef(0);

  const play = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (last.current && performance.now() - last.current < 3500) return; // let the last run finish
    last.current = performance.now();
    setGo(g => g + 1);
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.6) { play(); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <a ref={ref} className="highlight" href={h.href} target="_blank" rel="noopener noreferrer"
      onPointerEnter={e => { if (e.pointerType === 'mouse') play(); }}>
      <span className="hl-pic">
        <Image src={h.image} alt="" width={108} height={192} />
        {go > 0 && (
          <span key={go} className="hearts" aria-hidden="true">
            {[62, 38, 74, 50, 28, 66, 44, 78, 34, 58].map((x, i) => (
              <svg key={i} viewBox="0 0 24 24" style={{ left: `${x}%`, '--i': i, '--size': `${14 + (i * 5) % 9}px` } as React.CSSProperties}>
                <path d="M12 21C5 15 2 11.500 2 7.500A5 5 0 0 1 12 6a5 5 0 0 1 10 1.500C22 11.500 19 15 12 21z" />
              </svg>
            ))}
          </span>
        )}
      </span>
      <span className="hl-body">
        <span className="hl-label">{h.label}</span>
        <span className="hl-title">{h.title}</span>
        <span className="hl-stats">{h.stats.map(t => <CountUp key={t} text={t} go={go} />)}</span>
        <span className="hl-label">{h.asOf}</span>
        <span className="btn primary">{h.cta}</span>
      </span>
    </a>
  );
}

// The two-model race from ExoSpace. It ends on the finished picture, so it still reads with motion off.
function ModelRace() {
  const [sure, setSure] = useState(true);
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  const play = (s: boolean) => { setSure(s); setRound(r => r + 1); };

  return (
    <div ref={ref} className={`race ${sure ? 'sure' : 'unsure'}${seen ? ' go' : ''}`}>
      <div className="race-head">
        <span>&ldquo;{sure ? "Open Janet's email" : "Reply saying I'll be late"}&rdquo;</span>
        <span className="race-pick">
          <button type="button" className={sure ? 'on' : ''} aria-pressed={sure} onClick={() => play(true)}>Jev is sure</button>
          <button type="button" className={sure ? '' : 'on'} aria-pressed={!sure} onClick={() => play(false)}>Jev isn&apos;t sure</button>
        </span>
      </div>
      <div key={round} className="race-lanes">
        <div className="lane jev">
          <span className="lane-name">Jev</span>
          <span className="lane-track"><span className="lane-bar" /></span>
          <span className="lane-end">{sure ? 'clicks, about 1 s' : 'passes'}</span>
        </div>
        <div className="lane gemini">
          <span className="lane-name">Gemini</span>
          <span className="lane-track"><span className="lane-bar" /></span>
          <span className="lane-end">{sure ? 'plan dropped' : 'plan used'}</span>
        </div>
      </div>
    </div>
  );
}

// Four twitches that fade while the relaxant is working. Drag to see the ratio the app reports.
function TwitchTrace() {
  const [ratio, setRatio] = useState(0.4);
  const points = Array.from({ length: 241 }, (_, x) => {
    const y = [0, 1, 2, 3].reduce((sum, n) => {
      const height = 1 - (1 - ratio) * (n / 3);
      return sum + height * Math.exp(-(((x - 30 - n * 60) / 7) ** 2));
    }, 0);
    return `${x * 2.5},${(100 - y * 82).toFixed(1)}`;
  }).join(' ');
  return (
    <div className="trace">
      <svg viewBox="0 0 600 108" role="img" aria-label={`Four twitches. The last is ${Math.round(ratio * 100)}% as strong as the first.`}>
        <polyline pathLength={1} points={points} />
      </svg>
      <div className="trace-row">
        <label htmlFor="relaxant">Relaxant wearing off</label>
        <input id="relaxant" type="range" min={0} max={1} step={0.01} value={ratio} onChange={e => setRatio(Number(e.target.value))} />
        <output htmlFor="relaxant">4th / 1st = {ratio.toFixed(2)}</output>
      </div>
      <p className="note">A drawing of the idea, not patient data.</p>
    </div>
  );
}

// One task going round the loop that built Postmark Isles: it fails review once, then passes.
const LOOP_STAGES = [
  ['Queue', 'one text file per task'],
  ['Build', 'a fresh Claude session'],
  ['Test', 'the script runs the checks'],
  ['Review', 'a different session'],
  ['Done', 'saved to git'],
];
const LOOP_STEPS = [
  { at: 0, text: 'A task waits in the queue with a list of pass/fail checks.' },
  { at: 1, text: 'The loop starts a fresh Claude session to do it.' },
  { at: 2, text: 'The script runs the tests. If they fail, the task goes back.' },
  { at: 3, text: 'A different session reviews the work against the list.' },
  { at: 0, text: 'One check failed, so the task goes back with the reason.' },
  { at: 1, text: 'A new session reads the reason and fixes it.' },
  { at: 2, text: 'The tests run again.' },
  { at: 3, text: 'The reviewer goes through the list again.' },
  { at: 4, text: 'Approved. The loop saves it and picks up the next task.' },
];

function TaskLoop() {
  const last = LOOP_STEPS.length - 1;
  const [step, setStep] = useState(last);
  const [running, setRunning] = useState(false);
  const [pressed, setPressed] = useState(false); // read the steps aloud only once someone asks for them
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.6) { setStep(0); setRunning(true); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    if (step === last) { setRunning(false); return; }
    const t = setTimeout(() => setStep(step + 1), 1700);
    return () => clearTimeout(t);
  }, [running, step, last]);

  const press = () => {
    if (!running && step === last) setStep(0);
    setRunning(!running);
    setPressed(true);
  };

  const { at, text } = LOOP_STEPS[step];
  return (
    <div ref={ref} className="loop" style={{ '--at': at } as React.CSSProperties}>
      <div className="loop-map">
        <ol>
          {LOOP_STAGES.map(([name, detail], i) => (
            <li key={name} className={i === at ? 'on' : ''} aria-current={i === at ? 'step' : undefined}>
              <b>{name}</b>
              <span>{detail}</span>
            </li>
          ))}
        </ol>
        <svg className="loop-letter" viewBox="0 0 24 17" aria-hidden="true">
          <rect x="1" y="1" width="22" height="15" rx="2" /><path d="M2 3l10 7 10-7" />
        </svg>
        <div className={`loop-back${step === 4 ? ' on' : ''}`}><span>sent back<i> with the reason</i></span></div>
      </div>
      <div className="loop-foot">
        <p aria-live={pressed ? 'polite' : 'off'}>{text}</p>
        <button type="button" className="btn" onClick={press}>{running ? 'Pause' : step === last ? 'Run it again' : 'Continue'}</button>
      </div>
    </div>
  );
}

function ProjectContent({ project: p, openFile }: { project: Project; openFile: (id: string) => void }) {
  const [shown, setShown] = useState(0);
  const hero = p.media?.[shown];
  return (
    <div className="md proj">
      <h1>{p.title}</h1>
      <p className="tagline">{p.tagline}</p>
      <ul className="meta">{p.meta.map(m => <li key={m}>{m}</li>)}</ul>

      {p.links.length > 0 && (
        <div className="actions">
          {p.links.map((l, i) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={i === 0 ? 'btn primary' : 'btn'}>{l.label}</a>
          ))}
        </div>
      )}

      {p.highlight && <Highlight h={p.highlight} />}

      {hero && (
        <div className="hero">
          <Image key={hero.src} src={hero.src} alt={hero.alt} width={1536} height={864} sizes="(max-width: 768px) 100vw, 780px" priority />
        </div>
      )}
      {p.media && p.media.length > 1 && (
        <div className="thumbs">
          {p.media.map((m, i) => (
            <button type="button" key={m.src} className={i === shown ? 'on' : ''} onClick={() => setShown(i)} aria-label={`Show ${m.alt}`} aria-pressed={i === shown}>
              <Image src={m.src} alt="" width={96} height={54} loading="eager" />
            </button>
          ))}
        </div>
      )}
      {p.videos && <div className="videos">{p.videos.map(v => <VideoCard key={v.id} {...v} />)}</div>}

      <h2>What it is</h2>
      {p.what.map(t => <p key={t}>{t}</p>)}

      {p.how && (
        <>
          <h2>{p.how.heading}</h2>
          {p.how.intro && <p>{p.how.intro}</p>}
          {p.id === 'postmark' && <TaskLoop />}
          {p.id === 'exospace' && <ModelRace />}
          {p.id === 'train-of-four' && <TwitchTrace />}
          <ul>{p.how.points.map(t => <li key={t}>{t}</li>)}</ul>
        </>
      )}

      <ul className="chips" aria-label="Stack">{p.stack.map(t => <li key={t}>{t}</li>)}</ul>
      {p.note && <p className="note">{p.note}</p>}
      {p.writeup && <button type="button" className="btn" onClick={() => openFile(p.writeup!)}>Read the write-up</button>}
    </div>
  );
}

function ExperienceContent({ openFile }: { openFile: (id: string) => void }) {
  return (
    <div className="md">
      <div className="exp-head">
        <h1>Experience</h1>
        <button type="button" className="btn" onClick={() => openFile('resume')}>Résumé</button>
      </div>
      <ol className="log">
        {EXPERIENCE.map((r, i) => (
          <li key={r.org + r.role} className={r.kind} style={{ '--i': i } as React.CSSProperties}>
            <span className="node" aria-hidden="true" />
            <div className="log-row">
              <span><strong>{r.org}</strong>{r.kind === 'incoming' && <em>incoming</em>}</span>
              <span className="log-dates">{r.dates}</span>
            </div>
            <div className="log-role">{r.role}</div>
            {r.text && <p>{r.text}</p>}
            {r.points && <ul>{r.points.map(t => <li key={t}>{t}</li>)}</ul>}
          </li>
        ))}
      </ol>
    </div>
  );
}

// ─── Accent colors for settings ─────────────────────────────────────────────
const ACCENTS = [
  { color: '#0969da', label: 'Blue' },
  { color: '#1a7f37', label: 'Green' },
  { color: '#8957e5', label: 'Purple' },
  { color: '#bc4c00', label: 'Orange' },
  { color: '#b91c1c', label: 'Red' },
  { color: '#444444', label: 'Slate' },
];

function SettingsContent({ accent, setAccent, dark, setDark }: {
  accent: string;
  setAccent: (c: string) => void;
  dark: boolean;
  setDark: (d: boolean) => void;
}) {
  return (
    <div className="md">
      <h1>Settings</h1>
      <h2>Appearance</h2>

      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>Accent color</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {ACCENTS.map(a => (
            <button type="button"
              aria-pressed={accent === a.color}
              key={a.color}
              onClick={() => setAccent(a.color)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 14px', border: '1px solid',
                borderColor: accent === a.color ? a.color : 'var(--border)',
                borderRadius: 5, cursor: 'pointer',
                background: accent === a.color ? a.color + '18' : 'transparent',
                transition: 'all 0.12s',
              }}
            >
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: a.color, flexShrink: 0 }} />
              <span style={{ fontSize: 12.5, fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>Color theme</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ label: 'Light', val: false }, { label: 'Dark', val: true }].map(opt => (
            <button type="button"
              aria-pressed={dark === opt.val}
              key={opt.label}
              onClick={() => setDark(opt.val)}
              style={{
                padding: '6px 20px', border: '1px solid',
                borderColor: dark === opt.val ? 'var(--accent)' : 'var(--border)',
                borderRadius: 5, cursor: 'pointer', fontSize: 13,
                background: dark === opt.val ? 'var(--accent-light)' : 'transparent',
                color: dark === opt.val ? 'var(--accent)' : 'var(--text)',
                fontWeight: dark === opt.val ? 500 : 400,
                transition: 'all 0.12s',
              }}
            >{opt.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── File metadata ──────────────────────────────────────────────────────────
interface FileMeta {
  name: string;
  crumb: string[];
}

const FILES: Record<string, FileMeta> = {
  readme:   { name: 'README.md', crumb: ['README.md'] },
  experience: { name: 'experience.md', crumb: ['experience.md'] },
  resume:   { name: 'resume.pdf', crumb: ['resume.pdf'] },
  settings: { name: 'Settings',  crumb: ['Settings'] },
  ...Object.fromEntries(PROJECTS.map(p => [p.id, { name: p.filename, crumb: ['projects', p.filename] }])),
  ...Object.fromEntries(SORTED_POSTS.map(p => [p.id, { name: p.filename, crumb: ['blog', p.filename] }])),
};

// Shareable addresses, e.g. #/projects/postmark-isles
const slug = (id: string) => FILES[id].crumb.join('/').replace(/\.(md|pdf)$/, '');
const idFromHash = (hash: string) => Object.keys(FILES).find(id => `#/${slug(id)}` === hash);

// ─── Tree node component ────────────────────────────────────────────────────
function TreeNode({ node, depth, activeTab, openFile, expanded, toggleFolder }: {
  node: TreeNodeData;
  depth: number;
  activeTab: string | null;
  openFile: (id: string) => void;
  expanded: Set<string>;
  toggleFolder: (id: string) => void;
}) {
  const isOpen = expanded.has(node.id);
  const isActive = activeTab === node.id;

  if (node.type === 'folder') {
    return (
      <>
        <button type="button" className="tree-row" aria-expanded={isOpen} style={{ paddingLeft: `${depth * 9 + 6}px` }} onClick={() => toggleFolder(node.id)}>
          <span className="tree-arrow">{isOpen ? '\u25BE' : '\u25B8'}</span>
          <IconFolder />
          <span className="tree-name">{node.name}</span>
        </button>
        {isOpen && node.children?.map(c => (
          <TreeNode key={c.id} node={c} depth={depth + 1} activeTab={activeTab}
            openFile={openFile} expanded={expanded} toggleFolder={toggleFolder} />
        ))}
      </>
    );
  }

  return (
    <button type="button" className={`tree-row${isActive ? ' active' : ''}`} style={{ paddingLeft: `${depth * 9 + 6}px` }} onClick={() => openFile(node.id)}>
      <span className="tree-arrow" />
      <FileIcon id={node.id} />
      <span className="tree-name">{node.name}</span>
    </button>
  );
}

// The small overview at the right edge: one bar per line of text, one block per picture.
// It only repeats what the scrollbar does, so it is hidden from screen readers.
type Mark = { x: number; y: number; w: number; h: number; kind: string };
const MAP_WIDTH = 76;

function Minimap({ scroller, line }: { scroller: React.RefObject<HTMLDivElement | null>; line: React.RefObject<HTMLSpanElement | null> }) {
  const [marks, setMarks] = useState<Mark[]>([]);
  const [view, setView] = useState({ top: 0, height: 0 });
  const box = useRef<HTMLDivElement>(null);
  const scale = useRef(0.1);

  useEffect(() => {
    const el = scroller.current;
    const content = el?.firstElementChild;
    if (!el || !content) return;

    const place = () => {
      setView({ top: el.scrollTop * scale.current, height: el.clientHeight * scale.current });
      const room = el.scrollHeight - el.clientHeight;
      const lines = Math.round(el.scrollHeight / 24);
      const ln = room > 0 ? 1 + Math.round(Math.min(1, Math.max(0, el.scrollTop / room)) * (lines - 1)) : 1;
      if (line.current) line.current.textContent = `Ln ${ln}`;
    };

    const measure = () => {
      if (box.current?.clientWidth) {
        const origin = el.getBoundingClientRect();
        const k = Math.min(MAP_WIDTH / (content.clientWidth + 56), box.current.clientHeight / el.scrollHeight);
        scale.current = k;
        const found: Mark[] = [];
        const add = (r: DOMRect, kind: string) => {
          if (r.width < 2 || r.height < 2) return;
          found.push({ x: (r.left - origin.left) * k, y: (r.top - origin.top + el.scrollTop) * k, w: r.width * k, h: r.height * k, kind });
        };
        content.querySelectorAll('img').forEach(img => add(img.getBoundingClientRect(), 'pic'));
        const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (!node.textContent?.trim()) continue;
          const kind = node.parentElement?.closest('h1, h2, h3') ? 'head' : node.parentElement?.closest('a') ? 'link' : 'text';
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) add(r, kind);
        }
        setMarks(found);
      }
      place();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(content);
    el.addEventListener('scroll', place, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener('scroll', place); };
  }, [scroller, line]);

  const jump = (e: React.PointerEvent, smooth: boolean) => {
    const el = scroller.current;
    if (!el) return;
    const y = (e.clientY - e.currentTarget.getBoundingClientRect().top) / scale.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: y - el.clientHeight / 2, behavior: smooth && !calm ? 'smooth' : 'instant' });
  };

  return (
    <div ref={box} className="minimap" aria-hidden="true"
      onPointerDown={e => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); jump(e, true); } }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) jump(e, false); }}>
      <svg>
        {marks.map((m, i) => (
          <rect key={i} className={m.kind} x={m.x} width={m.w}
            y={m.kind === 'pic' ? m.y : m.y + m.h * 0.2} height={m.kind === 'pic' ? m.h : Math.max(1, m.h * 0.6)} />
        ))}
      </svg>
      <div className="minimap-view" style={{ top: view.top, height: view.height }} />
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────────────────
export default function VSCodePortfolio() {
  const [active, setActive] = useState('readme');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['projects', 'blog']));
  const [accent, setAccentState] = useState('#8957e5');
  const [dark, setDarkState] = useState(true);
  const [time, setTime] = useState<Date | null>(null); // set in the browser: the prerendered page can't know the time
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  const setAccent = (c: string) => {
    setAccentState(c);
    document.documentElement.style.setProperty('--accent', c);
  };

  const setDark = (val: boolean) => {
    setDarkState(val);
    document.body.classList.toggle('dark', val);
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
    document.body.classList.toggle('dark', dark);
  }, [accent, dark]);

  useEffect(() => {
    setTime(new Date());
    const t = setInterval(() => setTime(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const openFile = (id: string) => {
    setDrawerOpen(false);
    if (id === 'dotenv') {
      window.open('https://www.linkedin.com/in/peter-yungman/', '_blank', 'noopener,noreferrer');
      return;
    }
    if (id === active) return;
    setActive(id);
    window.history.pushState(null, '', id === 'readme' ? window.location.pathname : `#/${slug(id)}`);
  };

  useEffect(() => {
    const read = () => {
      const id = idFromHash(window.location.hash);
      if (!id && window.location.hash) window.history.replaceState(null, '', window.location.pathname);
      setActive(id ?? 'readme');
      setDrawerOpen(false);
    };
    read();
    window.addEventListener('popstate', read);
    window.addEventListener('hashchange', read);
    return () => {
      window.removeEventListener('popstate', read);
      window.removeEventListener('hashchange', read);
    };
  }, []);

  const toggleFolder = (id: string) => setExpanded(prev => {
    const s = new Set(prev);
    if (s.has(id)) s.delete(id); else s.add(id);
    return s;
  });

  const onBreadcrumbClick = (segment: string) => {
    const folder = TREE.find(n => n.type === 'folder' && n.name === segment);
    if (folder) {
      setExpanded(prev => {
        const s = new Set(prev);
        s.add(folder.id);
        return s;
      });
    }
  };

  const meta = FILES[active];
  const timeStr = time?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const renderContent = () => {
    switch (active) {
      case 'readme': return <ReadmeContent openFile={openFile} />;
      case 'experience': return <ExperienceContent openFile={openFile} />;
      case 'settings': return <SettingsContent accent={accent} setAccent={setAccent} dark={dark} setDark={setDark} />;
      default: {
        const project = PROJECTS.find(p => p.id === active);
        if (project) return <ProjectContent key={project.id} project={project} openFile={openFile} />;
        const post = SORTED_POSTS.find(p => p.id === active);
        if (post) {
          const Content = post.content;
          return (
            <div className="md">
              <h1>{post.title}</h1>
              <blockquote>{post.date}</blockquote>
              <Content />
            </div>
          );
        }
        return null;
      }
    }
  };

  return (
    <div className="vscode-app">
      <button type="button" className="skip" onClick={() => mainRef.current?.focus()}>Skip to content</button>
      {/* Title bar */}
      <div className="titlebar">
        <div className="traffic-lights">
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f57' }} />
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#febc2e' }} />
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#28c840' }} />
        </div>
        <button type="button" className="hamburger" onClick={() => setDrawerOpen(p => !p)} aria-label="Toggle file tree">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="2" y1="4" x2="14" y2="4" />
            <line x1="2" y1="8" x2="14" y2="8" />
            <line x1="2" y1="12" x2="14" y2="12" />
          </svg>
        </button>
        <div className="titlebar-title">
          {`${meta.name} \u2014 peter-yungman`}
        </div>
        <div className="titlebar-spacer" style={{ width: 52 }} />
      </div>

      {/* Activity bar */}
      <div className="activity-bar">
        <button type="button" className={`act-icon${active === 'experience' ? '' : ' active'}`} title="Explorer" aria-label="Explorer" onClick={() => openFile('readme')}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
          </svg>
        </button>
        <button type="button" className="act-icon" title="Search (Ctrl+K)" aria-label="Search" onClick={() => setPaletteOpen(true)}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" />
          </svg>
        </button>
        <button type="button" className={`act-icon${active === 'experience' ? ' active' : ''}`} title="Experience" aria-label="Experience" onClick={() => openFile('experience')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="7" cy="5" r="2.5" /><circle cx="7" cy="19" r="2.5" /><circle cx="17" cy="9" r="2.5" /><path d="M7 7.5v9M17 11.5c0 4-6 3-10 5" />
          </svg>
        </button>
        <button type="button" className="act-icon bottom" title="Settings" aria-label="Settings" onClick={() => openFile('settings')}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>
      </div>

      {/* Drawer overlay — mobile only */}
      {drawerOpen && <div className="drawer-overlay" onClick={() => setDrawerOpen(false)} />}

      {/* Sidebar */}
      <div className={`sidebar${drawerOpen ? ' open' : ''}`}>
        <div className="sidebar-label">Explorer</div>
        <div className="repo-row">
          <span style={{ fontSize: 9, color: 'var(--muted)' }}>{'\u25BE'}</span>
          peter-yungman
        </div>
        {TREE.map(n => (
          <TreeNode key={n.id} node={n} depth={0} activeTab={active}
            openFile={openFile} expanded={expanded} toggleFolder={toggleFolder} />
        ))}
      </div>

      {/* Editor */}
      <main ref={mainRef} tabIndex={-1} className="editor-area">
        <div className="tab-bar">
          <div key={active} className="tab active">
            <FileIcon id={active} />
            {meta.name}
          </div>
        </div>

        {meta && (
          <div className="breadcrumb">
            {meta.crumb.map((part, i, arr) => (
              <Fragment key={i}>
                {i < arr.length - 1 ? (
                  <span className="breadcrumb-link" onClick={() => onBreadcrumbClick(part)}>{part}</span>
                ) : (
                  <span style={{ color: 'var(--text)' }}>{part}</span>
                )}
                {i < arr.length - 1 && <span style={{ color: 'var(--border)' }}>&rsaquo;</span>}
              </Fragment>
            ))}
          </div>
        )}

        {active === 'resume' ? (
          <div key={active} className="resume">
            <div className="resume-bar">
              <span>Updated December 2026</span>
              <a className="btn primary" href="/Peter_Yungman_Resume.pdf" download>Download PDF</a>
            </div>
            <iframe src="/Peter_Yungman_Resume.pdf#navpanes=0&view=FitH" title="Résumé" />
            {/* Phones can't show a PDF inside a page, so they get a picture that opens it */}
            <a className="resume-img" href="/Peter_Yungman_Resume.pdf" target="_blank" rel="noopener noreferrer">
              <Image src="/resume.png" alt="Peter Yungman's résumé. Opens the PDF." width={1445} height={1870} sizes="100vw" />
            </a>
          </div>
        ) : (
          <div key={active} className="editor-body">
            <div ref={scrollRef} className="editor-scroll">
              {renderContent()}
            </div>
            <Minimap scroller={scrollRef} line={lineRef} />
          </div>
        )}
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} openFile={openFile} />

      {/* Status bar */}
      <div className="statusbar">
        <a className="s-item s-link" href="https://github.com/petery23" target="_blank" rel="noopener noreferrer">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 01-9 9" />
          </svg>
          main
        </a>
        <span className="s-item s-file">
          {meta.name}
        </span>
        <button type="button" className="s-item s-link s-next" onClick={() => openFile('experience')}>next: Datadog, summer 2027</button>
        <span className="s-item right">{active === 'resume' ? 'PDF' : 'Markdown'}</span>
        {active !== 'resume' && <span ref={lineRef} className="s-item s-line">Ln 1</span>}
        <span className="s-item">UTF-8</span>
        <span className="s-item">{timeStr}</span>
      </div>
    </div>
  );
}
