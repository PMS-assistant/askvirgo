import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  AlertTriangle, ArrowUp, BedDouble, CalendarX, Check, Inbox, Mail, Network, PoundSterling, TrendingUp, Users,
} from 'lucide-react';
import { prefersReducedMotion } from '../../lib/motion';

/* Phones only (≤760px; HomePage picks these over the desktop ProductTour).

   MobileBriefing, "Inside Virgo": the general manager's morning as one calm
   dashboard that fits a phone screen (virgo.pdf §4): occupancy, RevPAR, OTA
   share, revenue, the next 14 nights, what needs her today (UC-2 room 214,
   UC-4 cancellations, UC-17 slow check-in) and the guest inbox at a glance
   (UC-14, UC-15, R9). Nothing plays on its own beyond the figures counting in
   once; drafting a message is a button the manager would press (R10).

   MobileAsk, "Ask Virgo": a chat in the style people know from AI
   assistants. A question goes in, Virgo shows which systems it is reading,
   then answers once with the figures, the sources and the period (R3). Four
   questions play in turn, and any of them can be tapped. Read-only throughout
   (R1): the RMS rate is shown as a suggestion, not applied.

   All figures are sample data for the fictional Meridian (the same as the
   desktop demo); sources are named by category, never by vendor. Under
   reduced motion everything shows finished and nothing moves on by itself. */

// Same figures as the desktop demo.
const ON_BOOKS = [82, 58, 71, 84, 88, 64, 60, 55, 66, 79, 91, 86, 61, 57];
const LOW = 60;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/* A clock in seconds that only runs while the element is on screen. */
function useOnScreenClock(ref: RefObject<HTMLElement>, enabled: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let raf = 0, last = 0, prev = 0, acc = 0, visible = false;
    const tick = (now: number) => {
      acc += Math.min(0.1, (now - prev) / 1000);
      prev = now;
      if (now - last > 70) { last = now; setT(acc); }
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(entries => {
      const was = visible;
      visible = entries[entries.length - 1].isIntersecting;
      if (visible && !was) { prev = performance.now(); raf = requestAnimationFrame(tick); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref, enabled]);
  return t;
}

/* ================= Inside Virgo: the briefing ================= */

export function MobileBriefing() {
  const ref = useRef<HTMLElement>(null);
  const [still] = useState(() => prefersReducedMotion());
  const clock = useOnScreenClock(ref, !still);
  const k = still ? 1 : ease(clamp((clock - 0.2) / 1.4));

  return (
    <section id="product" ref={ref} className="mt">
      <div className="mt-inner">
        <h2 className="mt-h">Inside Virgo.</h2>

        <div className="mt-app" role="group" aria-label="Virgo’s morning briefing on a phone, with sample data">
          <div className="mt-top">
            <span className="mt-logo" aria-hidden />
            <b>Today’s Briefing</b>
            <span className="mt-sample">Sample data</span>
            <span className="mt-avatar" title="Sarah · General manager" aria-hidden>S</span>
          </div>

          <div className="mt-pane">
            <p className="mt-greet">
              <span>07:00 · Saturday 25 October</span>
              Good morning, Sarah. You’re at 82% tonight, and <em>three things need you</em>.
            </p>

            <div className="mt-kpis">
              <Kpi icon={<BedDouble size={13} />} label="Occupancy" value={`${Math.round(82 * k)}%`} note="▲ 4 pts" src="PMS" />
              <Kpi icon={<TrendingUp size={13} />} label="RevPAR" value={`£${(89.4 * k).toFixed(2)}`} note="▲ 9%" src="PMS" />
              <Kpi icon={<Network size={13} />} label="Through OTAs" value={`${Math.round(58 * k)}%`} note="was 41%" warn src="Channel mgr" />
              <Kpi icon={<PoundSterling size={13} />} label="Revenue, month" value={`£${Math.round(47200 * k).toLocaleString('en-GB')}`} note="▲ 18%" src="Accounting" />
            </div>

            <div className="mt-block">
              <div className="mt-block-h"><b>Next 14 nights</b><span>PMS · % of rooms booked</span></div>
              <div className="mt-bars" role="img" aria-label="Occupancy on the books for the next 14 nights: 82% tonight, lowest 55% on Saturday 1st">
                {ON_BOOKS.map((v, i) => (
                  <i
                    key={i}
                    className={i === 0 ? 'mt-b mt-b-now' : v < LOW ? 'mt-b mt-b-low' : 'mt-b'}
                    style={{ height: `${v}%`, transform: `scaleY(${still ? 1 : ease(clamp((clock - 0.4 - i * 0.04) / 0.8))})` }}
                  />
                ))}
              </div>
              <div className="mt-x"><span>Tonight</span><span>Sat 1 · 55%</span><span>Fri 7</span></div>
            </div>

            <div className="mt-block mt-need">
              <div className="mt-block-h"><b>Needs you today</b><span className="mt-count">3</span></div>
              <Row tone="mt-r-red" icon={<AlertTriangle size={14} />} title="Room 214 isn’t ready for Ms Patel" meta="Due 14:00 · PMS, Staff rota" action={<><Mail size={12} aria-hidden />Draft</>} />
              <Row tone="mt-r-amber" icon={<CalendarX size={14} />} title="Saturday cancellations 3× normal" meta="One online travel agent · Channel manager" />
              <Row tone="mt-r-steel" icon={<Users size={14} />} title="Slow check-in, raised 4 times" meta="2 messages, 2 reviews this week" />
            </div>

            <div className="mt-inbox-line">
              <Inbox size={14} aria-hidden />
              <span><b>Guest inbox</b> 1 answered by Virgo · 1 with the duty manager</span>
              <span className="mt-switch" aria-label="Auto-replies on">Auto <i /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Kpi({ icon, label, value, note, src, warn }: {
  icon: ReactNode; label: string; value: string; note: string; src: string; warn?: boolean;
}) {
  return (
    <div className="mt-kpi">
      <span className="mt-kpi-l">{icon}{label}</span>
      <b>{value}</b>
      <span className="mt-kpi-n"><em className={warn ? 'mt-warn' : 'mt-up'}>{note}</em> · {src}</span>
    </div>
  );
}

function Row({ tone, icon, title, meta, action }: { tone: string; icon: ReactNode; title: string; meta: string; action?: ReactNode }) {
  return (
    <div className={`mt-row ${tone}`}>
      <span className="mt-row-i" aria-hidden>{icon}</span>
      <span className="mt-row-t"><b>{title}</b><span>{meta}</span></span>
      {action && <span className="mt-row-a">{action}</span>}
    </div>
  );
}

/* ================= Ask Virgo: the chat ================= */

type Ask = { q: string; reads: string[]; a: string; facts: [string, string][]; period: string; note?: string };

const ASKS: Ask[] = [
  {
    q: 'Why is revenue down this week when occupancy hasn’t moved?',
    reads: ['PMS', 'Channel manager'],
    a: 'More bookings came through online travel agents, 58% against 41%, so commission rose £1,140 and the average rate slipped £6.',
    facts: [['OTA share', '58%'], ['Commission', '+£1,140'], ['Average rate', '£96']],
    period: '20–26 Oct against 13–19 Oct',
    note: 'Competitor rates aren’t connected, so they aren’t part of this answer.',
  },
  {
    q: 'What did Saturday’s full house actually make us?',
    reads: ['PMS', 'Channel manager', 'Accounting'],
    a: 'All 64 rooms sold for £9,860. After £1,480 in commission and £2,150 in staff and running costs, Saturday contributed £6,230.',
    facts: [['Room revenue', '£9,860'], ['Commission', '£1,480'], ['Left', '£6,230']],
    period: 'Saturday 18 October',
  },
  {
    q: 'Which nights next week should I watch?',
    reads: ['PMS', 'RMS'],
    a: 'Friday 31st and Saturday 1st are soft: 60% and 55% on the books, both behind last year. Your RMS suggests £94 for Saturday against £104 on sale.',
    facts: [['Fri 31', '60%'], ['Sat 1', '55%'], ['RMS rate', '£94']],
    period: 'Next 14 nights, against the same time last year',
    note: 'A suggestion only. Virgo doesn’t change rates; that stays your call.',
  },
  {
    q: 'Who owes us money, and how old is it?',
    reads: ['Accounting'],
    a: '£8,420 across 11 invoices. £5,100 is under 30 days, £2,240 is 30 to 60 days, and £1,080 from one corporate account is over 90 days.',
    facts: [['Under 30 days', '£5,100'], ['30–60 days', '£2,240'], ['Over 90 days', '£1,080']],
    period: 'Open invoices at 25 October',
  },
];

// Timeline of one exchange, in seconds.
const TYPE_END = 2.2, SENT = 2.5, READ_EACH = 0.7, HOLD = 5.5;
const words = (s: string) => s.split(' ');

export function MobileAsk() {
  const ref = useRef<HTMLElement>(null);
  const [still] = useState(() => prefersReducedMotion());
  const clock = useOnScreenClock(ref, !still);
  const [n, setN] = useState(0);
  const [base, setBase] = useState(0);

  const ask = ASKS[n];
  const readEnd = SENT + 0.3 + ask.reads.length * READ_EACH;
  const answerEnd = readEnd + 0.4 + words(ask.a).length * 0.06;
  const total = answerEnd + HOLD;
  const t = still ? 99 : clock - base;

  // Move on to the next question once this one has been read.
  useEffect(() => {
    if (still || t < total) return;
    setBase(clock);
    setN(i => (i + 1) % ASKS.length);
  }, [t, total, clock, still]);

  const pick = (i: number) => { setBase(clock); setN(i); };

  const typed = Math.round(clamp(t / TYPE_END) * ask.q.length);
  const sent = t >= SENT;
  const shownWords = Math.round(clamp((t - readEnd - 0.4) / (answerEnd - readEnd - 0.4)) * words(ask.a).length);
  const done = t >= answerEnd;

  return (
    <section id="ask" ref={ref} className="ma">
      <div className="ma-inner">
        <div className="ma-head">
          <h2>Ask Virgo.</h2>
          <p>Ask anything about your hotel. Virgo reads the PMS, accounts, RMS and channel manager, and gives you one answer with its sources.</p>
        </div>

        <div className="ma-chat" role="group" aria-label="A sample conversation with Virgo, with sample data">
          <div className="ma-thread" key={n}>
            {sent && <div className="ma-q">{ask.q}</div>}

            {sent && (
              <div className="ma-reads" aria-label="Systems Virgo read">
                {ask.reads.map((r, i) => {
                  const at = SENT + 0.3 + i * READ_EACH;
                  const read = t >= at + READ_EACH;
                  return (
                    <span key={r} className={read ? 'ma-read ma-read-done' : t >= at ? 'ma-read ma-read-on' : 'ma-read'}>
                      {read ? <Check size={11} aria-hidden /> : <i aria-hidden />}
                      {read ? `Read ${r}` : `Reading ${r}`}
                    </span>
                  );
                })}
              </div>
            )}

            {t >= readEnd + 0.3 && (
              <div className="ma-a">
                <span className="ma-a-who"><span className="mt-logo" aria-hidden />Virgo</span>
                <p>{words(ask.a).map((w, i) => <span key={i} className={i < shownWords ? 'ma-w ma-w-on' : 'ma-w'}>{w} </span>)}</p>
                <div className={done ? 'ma-facts ma-show' : 'ma-facts'}>
                  {ask.facts.map(([l, v]) => <span key={l}><em>{l}</em><b>{v}</b></span>)}
                </div>
                <div className={done ? 'ma-src ma-show' : 'ma-src'}>
                  <span>{ask.reads.join(' · ')}</span>
                  <span>{ask.period}</span>
                </div>
                {ask.note && <p className={done ? 'ma-note ma-show' : 'ma-note'}>{ask.note}</p>}
              </div>
            )}
          </div>

          <div className="ma-foot">
            <div className="ma-chips">
              {ASKS.map((x, i) => (
                <button key={x.q} type="button" className={i === n ? 'ma-chip ma-chip-on' : 'ma-chip'} onClick={() => pick(i)}>
                  {x.q}
                </button>
              ))}
            </div>
            <div className={!sent ? 'ma-prompt ma-prompt-on' : 'ma-prompt'}>
              <span>{!sent ? <>{ask.q.slice(0, typed)}<i className="mt-caret" /></> : 'Ask anything'}</span>
              <span className="ma-go" aria-hidden><ArrowUp size={15} /></span>
            </div>
            <span className="ma-sample">Sample data · Read-only on your systems</span>
          </div>
        </div>
      </div>
    </section>
  );
}
