import { useEffect, useRef, useState } from 'react';

const PHONE = '917926855612';
const wa = (m: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(m)}`;
const BOOK = wa('Hello Sharnam Dental Clinic, I would like to book an appointment.');

type Page = 'home' | 'treatments' | 'team' | 'book';
const PAGES: { id: Page; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'treatments', label: 'Treatments' },
  { id: 'team', label: 'Team' },
  { id: 'book', label: 'Book' },
];
const pageFromHash = (): Page => {
  const h = location.hash.replace('#/', '');
  return (PAGES.some((p) => p.id === h) ? h : 'home') as Page;
};

/* Media ships as .b64 text (GitHub connector cannot push binary) */
const cache = new Map<string, Promise<string>>();
function useB64(path: string, type: string) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let live = true;
    let p = cache.get(path);
    if (!p) {
      p = fetch(path).then((r) => r.text()).then((t) => {
        const bin = atob(t.trim());
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return URL.createObjectURL(new Blob([bytes], { type }));
      });
      cache.set(path, p);
    }
    p.then((u) => live && setUrl(u)).catch(() => {});
    return () => { live = false; };
  }, [path, type]);
  return url;
}
function LoopVideo({ name, className }: { name: string; className?: string }) {
  const src = useB64(`/images/${name}.webp.b64`, 'image/webp');
  return <img className={`${className} drift`} src={src} alt="" loading="lazy" />;
}

/* Letter-stagger headline with shine word (text-effects style) */
function Stagger({ text, shine }: { text: string; shine?: string }) {
  let i = 0;
  return (
    <>
      {text.split('\n').map((line, li) => (
        <span className="line" key={li}>
          {line.split(' ').map((word, wi) => (
            <span key={wi} className={word === shine ? 'word shine-word' : 'word'}>
              {[...word].map((ch, ci) => (
                <span key={ci} className="ch" style={{ animationDelay: `${i++ * 34}ms` }}>{ch}</span>
              ))}
              {'\u00A0'}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/* Scroll reveal — visible by default, animation only (mobile-safe) */
function Reveal({ children, className = '', delay = 0 }: any) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add('reveal-armed');
    const show = () => el.classList.add('reveal-in');
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && show()),
      { threshold: 0, rootMargin: '0px 0px 12% 0px' },
    );
    io.observe(el);
    const t = setTimeout(show, 1400);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

/* 3D tilt + glare card (freefrontend / threeui style, fine-pointer only) */
function Tilt({ children, className = '' }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer:fine)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-5px)`;
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave}>{children}<i className="glare" /></div>;
}

function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1300);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0 });
    io.observe(el);
    const t = setTimeout(() => setN(to), 2600);
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(t); };
  }, [to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

const TREATMENTS = [
  { n: '01', tag: 'Restorative', img: 'implant', title: 'Dental Implants', text: 'Permanent tooth replacement that looks, feels, and functions like your natural teeth.' },
  { n: '02', tag: 'Cosmetic', img: 'whitening', title: 'Teeth Whitening', text: 'A safe, professional whitening treatment to lift stains and restore natural brightness.' },
  { n: '03', tag: 'Aesthetic', img: 'veneers', title: 'Smile Makeovers', text: 'A comprehensive plan to reshape, align, and brighten your complete smile.' },
  { n: '04', tag: 'Orthodontic', img: 'aligners', title: 'Clear Aligners', text: 'Discreet, removable orthodontic treatment fitted to your lifestyle.' },
];
const MARQUEE = ['Dental Implants', 'Teeth Whitening', 'Smile Makeovers', 'Clear Aligners', 'Thaltej · Ahmedabad', 'Thaltej'];

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((m, i) => <span key={i}>{m}<b>✦</b></span>)}
      </div>
    </div>
  );
}

function NextStrip({ page, label }: { page: Page; label: string }) {
  return (
    <a className="next-strip" href={`#/${page}`}>
      <span>Next</span><strong>{label}</strong><i>→</i>
    </a>
  );
}

function Home() {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / (el.scrollWidth / TREATMENTS.length));
    setActive(Math.min(3, Math.max(0, i)));
  };
  return (
    <>
      <section className="hero">
        <LoopVideo name="hero" className="hero-bg" />
        <div className="hero-scrim" />
        <p className="hero-side left">
          Specialist dental care designed around your smile, with clear advice,
          modern technology and a more natural, positive experience.
        </p>
        <ul className="hero-side right">
          <li>Digital scans</li><li>Clear treatment plans</li>
          <li>Gentle care</li><li>Natural results</li>
        </ul>
        <span className="badge">✦ Thaltej<span>Thaltej, Ahmedabad</span></span>
        <div className="hero-copy">
          <h1><Stagger text={'Brighter smiles\nstart with\nexpert care'} shine="expert" /></h1>
          <p className="hero-sub">Confident days begin here</p>
          <a className="cta jiggle" href="#/book">Book an appointment</a>
        </div>
        <span className="scroll-hint">Scroll</span>
      </section>

      <Marquee />

      <section className="treatments">
        <div className="sec-head">
          <Reveal>
            <p className="eyebrow">Our treatments</p>
            <h2>Care designed<br />around your smile</h2>
          </Reveal>
          <p className="counter"><b>0{active + 1}</b> / 04 <span>— Swipe to explore</span></p>
        </div>
        <div className="track" ref={trackRef} onScroll={onScroll}>
          {TREATMENTS.map((t) => (
            <Tilt className="tcard" key={t.n}>
              <LoopVideo name={t.img} className="tcard-img" />
              <span className="tag">{t.tag}</span>
              <span className="tnum">{t.n}</span>
              <div className="tcard-copy">
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <a href={wa(`Hello Sharnam Dental Clinic, I would like a consultation for ${t.title}.`)} target="_blank" rel="noreferrer">
                  Book consultation →
                </a>
              </div>
            </Tilt>
          ))}
        </div>
        <div className="dots">
          {TREATMENTS.map((t, i) => <i key={t.n} className={i === active ? 'on' : ''} />)}
        </div>
      </section>
      <Journey />
      <NextStrip page="treatments" label="All treatments" />
    </>
  );
}


function Journey() {
  const steps = [
    ['01', 'Consult', 'Digital scan and a clear, honest treatment plan.'],
    ['02', 'Plan', 'Options, timeline and cost explained before we begin.'],
    ['03', 'Treat', 'Gentle, precise treatment with modern technology.'],
    ['04', 'Smile', 'Review, care guidance and recall reminders on WhatsApp.'],
  ];
  return (
    <section className="journey">
      <Reveal><p className="eyebrow">Your journey</p><h2>Four calm steps<br />to your smile</h2></Reveal>
      <div className="timeline">
        {steps.map(([n, t, d], i) => (
          <Reveal key={n} delay={i * 140} className="tstep-wrap">
            <div className="tstep"><span className="tdot">{n}</span><h3>{t}</h3><p>{d}</p></div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Treatments() {
  return (
    <main className="page-body">
      <Reveal>
        <p className="eyebrow">Our treatments</p>
        <h2 className="page-title"><Stagger text={'Care designed\naround your smile'} shine="smile" /></h2>
        <p className="lead">Four signature treatments, one calm coastal experience — every plan explained clearly before we begin.</p>
      </Reveal>
      <div className="grid">
        {TREATMENTS.map((t, i) => (
          <Reveal key={t.n} delay={i * 90}>
            <Tilt className="gcard">
              <LoopVideo name={t.img} className="gcard-img" />
              <span className="tag">{t.tag}</span>
              <span className="tnum">{t.n}</span>
              <div className="tcard-copy">
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <a href={wa(`Hello Sharnam Dental Clinic, I would like a consultation for ${t.title}.`)} target="_blank" rel="noreferrer">
                  Book consultation →
                </a>
              </div>
            </Tilt>
          </Reveal>
        ))}
      </div>
      <Marquee />
      <NextStrip page="team" label="Meet the team" />
    </main>
  );
}

function Team() {
  const roles = [
    ['Lead Dentist', 'Principal clinician and smile design lead'],
    ['Cosmetic Dentist', 'Whitening, veneers and smile aesthetics'],
    ['Dental Specialist', 'Implants and complex restorative cases'],
    ['Patient Care Coordinator', 'Treatment plans and visit support'],
  ];
  return (
    <>
      <section className="team">
        <LoopVideo name="team" className="team-bg" />
        <div className="team-scrim" />
        <div className="team-copy">
          <p className="eyebrow">Meet the team</p>
          <h2><Stagger text={'Expert care\nwith a human\ntouch'} shine="human" /></h2>
          <p className="team-lead">
            A dedicated team of dentists focused on healthier, brighter smiles
            and a calm experience at every visit.
          </p>
          <ul className="team-list">
            <li>Experienced clinicians</li>
            <li>Personal treatment planning</li>
            <li>Calm patient experience</li>
            <li>Modern dental technology</li>
          </ul>
          <div className="roles">
            {roles.map(([r, d], i) => (
              <Reveal key={r} delay={i * 90}>
                <Tilt className="role"><b>{r}</b><span>{d}</span></Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <NextStrip page="book" label="Book your visit" />
    </>
  );
}

function Book() {
  const [name, setName] = useState('');
  const [treatment, setTreatment] = useState('General checkup');
  const [slot, setSlot] = useState('');
  const [err, setErr] = useState('');
  const slots = ['10:00 AM', '11:30 AM', '1:00 PM', '4:00 PM', '5:30 PM', '7:00 PM'];
  const submit = () => {
    if (!name.trim()) return setErr('Please enter your name.');
    if (!slot) return setErr('Please pick a time slot.');
    setErr('');
    const msg = `Hello Sharnam Dental Clinic, I am ${name.trim()}. I would like to book ${treatment} at ${slot}.`;
    window.open(wa(msg), '_blank');
  };
  return (
    <main className="page-body book">
      <Reveal>
        <p className="eyebrow">Book a visit</p>
        <h2 className="page-title"><Stagger text={'Your slot is\n30 seconds away'} shine="30" /></h2>
        <p className="lead">
          Sharnam Dental Clinic, Ghosha Society, Thaltej, Ahmedabad.
        </p>
      </Reveal>
      <div className="stats">
        <Reveal><div className="stat"><b><Counter to={24} suffix="/7" /></b><span>WhatsApp booking</span></div></Reveal>
        <Reveal delay={90}><div className="stat"><b><Counter to={30} suffix="s" /></b><span>To book on WhatsApp</span></div></Reveal>
        <Reveal delay={180}><div className="stat"><b><Counter to={4} /></b><span>Signature treatments</span></div></Reveal>
      </div>
      <Reveal>
        <Tilt className="form-card">
          <label>Your name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Patel" autoComplete="name" />
          </label>
          <label>Treatment
            <select value={treatment} onChange={(e) => setTreatment(e.target.value)}>
              {['General checkup', ...TREATMENTS.map((t) => t.title)].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <p className="slot-label">Preferred time</p>
          <div className="slots">
            {slots.map((s) => (
              <button key={s} type="button" className={slot === s ? 'slot on' : 'slot'} onClick={() => setSlot(s)}>{s}</button>
            ))}
          </div>
          {err && <p className="err">{err}</p>}
          <button type="button" className="cta dark jiggle wide" onClick={submit}>Book on WhatsApp</button>
          <a className="cta ghost wide" href="tel:+917926855612">Call +91 79 2685 5612</a>
          <p className="fine">Instant WhatsApp confirmation, a reminder before your visit, and directions to the clinic.</p>
        </Tilt>
      </Reveal>
      <NextStrip page="home" label="Back to home" />
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onHash = () => { setPage(pageFromHash()); setMenu(false); window.scrollTo(0, 0); };
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('scroll', onScroll); };
  }, []);

  const dark = page === 'treatments' || page === 'book';
  return (
    <div className="page">
      <header className={`nav${scrolled || dark || menu ? ' solid' : ''}`}>
        <a className="logo" href="#/home">SHARNAM<span>Dental Clinic · Thaltej</span></a>
        <nav className="links">
          {PAGES.map((p) => (
            <a key={p.id} href={`#/${p.id}`} className={page === p.id ? 'active' : ''}>{p.label}</a>
          ))}
        </nav>
        <a className="book-pill jiggle" href="#/book">Book</a>
        <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <i /><i /><i />
        </button>
      </header>
      {menu && (
        <nav className="mobile-menu">
          {PAGES.map((p) => (
            <a key={p.id} href={`#/${p.id}`} className={page === p.id ? 'active' : ''}>{p.label}</a>
          ))}
          <a className="cta dark jiggle" href={BOOK} target="_blank" rel="noreferrer">Book on WhatsApp</a>
          <a className="menu-call" href="tel:+917926855612">Call +91 79 2685 5612</a>
        </nav>
      )}

      <div className="page-enter" key={page}>
        {page === 'home' && <Home />}
        {page === 'treatments' && <Treatments />}
        {page === 'team' && <Team />}
        {page === 'book' && <Book />}
      </div>

      <footer>
        <span>Sharnam Dental Clinic · Thaltej, Ahmedabad</span>
        <span>Get Patients · Grow Trust · Manage Seamlessly</span>
        <span className="socials">
          <a aria-label="Instagram" href="https://www.instagram.com/" target="_blank" rel="noreferrer">◎</a>
          <a aria-label="Facebook" href="https://www.facebook.com/" target="_blank" rel="noreferrer">f</a>
          <a aria-label="WhatsApp" href={BOOK} target="_blank" rel="noreferrer">✆</a>
          <a aria-label="Directions" href="https://www.google.com/maps/search/?api=1&query=Sharnam+Dental+Clinic+Ghosha+Society+Thaltej+Ahmedabad" target="_blank" rel="noreferrer">⌖</a>
        </span>
      </footer>

      <div className="sticky-bar">
        <a href="tel:+917926855612">Call</a>
        <a className="sticky-book jiggle" href="#/book">Book Appointment</a>
        <a href={BOOK} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>
    </div>
  );
}
