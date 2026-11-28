import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowUp, BedDouble, CalendarX, Check, Mail, MessageCircle, Network, PoundSterling,
  TrendingUp, Users, BarChart3, Inbox,
} from 'lucide-react';
import { prefersReducedMotion } from '../../lib/motion';

/* "Inside Virgo" on phones (≤760px). The desktop demo is a wide app window
   with a cursor; on a phone that meant a tall page to scroll through. This is
   the same story built for a phone screen: three screens that fit without
   scrolling, with story-style tabs that move on by themselves (and can be
   tapped).

   1 Briefing: the GM's morning (virgo.pdf §4): occupancy, RevPAR, OTA share,
     revenue, the next 14 nights, and what needs her. Room 214 won't be ready
     for Ms Patel at 14:00 (UC-2); Virgo drafts a message to the head
     housekeeper and Sarah presses Send (UC-19, R10).
   2 Ask Virgo: "Why is revenue down this week when occupancy hasn't moved?"
     (UC-6): one answer with figures, sources and the period, and it says what
     isn't connected rather than guessing (§3).
   3 Guest inbox: breakfast answered from the hotel's notes (UC-14); a
     heating complaint goes to the duty manager and is logged for the owner
     (UC-15, R7, R8); Virgo drafts a note to maintenance (UC-20); one switch
     stops automatic replies (R9).

   Nothing is written into the PMS or any connected system (R1). All figures
   are sample data for the fictional Meridian, the same as the desktop demo;
   sources are named by category. It pauses off screen; under reduced motion
   each screen shows its finished state and nothing moves on by itself. */

const SCREENS = [
  { key: 'brief', label: 'Briefing', title: 'Today’s Briefing', icon: BarChart3, secs: 10 },
  { key: 'ask', label: 'Ask Virgo', title: 'Ask Virgo', icon: MessageCircle, secs: 10 },
  { key: 'inbox', label: 'Guest inbox', title: 'Guest inbox', icon: Inbox, secs: 11 },
] as const;

// Same figures as the desktop demo.
const ON_BOOKS = [82, 58, 71, 84, 88, 64, 60, 55, 66, 79, 91, 86, 61, 57];
const LOW = 60;
const QUESTION = 'Why is revenue down this week when occupancy hasn’t moved?';
const ANSWER = 'More bookings came through online travel agents, 58% against 41%, so commission rose £1,140 and average rate slipped £6.';
const ANSWER_WORDS = ANSWER.split(' ');

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const on = (cond: boolean, base: string) => (cond ? `${base} mt-on` : base);

export default function MobileTour() {
  const rootRef = useRef<HTMLElement>(null);
  const [tab, setTab] = useState(0);
  const [t, setT] = useState(0);
  const [still] = useState(() => prefersReducedMotion());
  const visible = useRef(false);
  const startRef = useRef(0);
  const tRef = useRef(0);
  tRef.current = t;

  // Run the clock only while the section is on screen.
  useEffect(() => {
    if (still) return;
    const root = rootRef.current;
    if (!root) return;
    let raf = 0, last = 0;
    const tick = (now: number) => {
      if (now - last > 80) { last = now; setT((now - startRef.current) / 1000); }
      raf = visible.current ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(entries => {
      const was = visible.current;
      visible.current = entries[entries.length - 1].isIntersecting;
      if (visible.current && !was) {
        startRef.current = performance.now() - tRef.current * 1000;
        raf = requestAnimationFrame(tick);
      }
    }, { threshold: 0.3 });
    io.observe(root);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [still]);

  // Move on to the next screen when this one has played.
  useEffect(() => {
    if (still || t < SCREENS[tab].secs) return;
    startRef.current = performance.now();
    setT(0);
    setTab(i => (i + 1) % SCREENS.length);
  }, [t, tab, still]);

  const go = (i: number) => {
    startRef.current = performance.now();
    setT(0);
    setTab(i);
  };

  // Under reduced motion every screen shows its finished state.
  const time = still ? 99 : t;
  const screen = SCREENS[tab];

  return (
    <section id="product" ref={rootRef} className="mt">
      <div className="mt-inner">
        <h2 className="mt-h">Inside Virgo.</h2>

        <div className="mt-app" role="group" aria-label="Virgo on a phone, with sample data">
          <div className="mt-top">
            <span className="mt-logo" aria-hidden />
            <b>{screen.title}</b>
            <span className="mt-sample">Sample data</span>
            <span className="mt-avatar" title="Sarah · General manager" aria-hidden>S</span>
          </div>

          <div className="mt-tabs" role="tablist" aria-label="Screens">
            {SCREENS.map((s, i) => {
              const Icon = s.icon;
              const fill = i < tab ? 1 : i > tab ? 0 : still ? 1 : clamp(time / s.secs);
              return (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={i === tab}
                  className={i === tab ? 'mt-tab mt-tab-on' : 'mt-tab'}
                  onClick={() => go(i)}
                >
                  <span className="mt-tab-l"><Icon size={14} aria-hidden />{s.label}</span>
                  <span className="mt-bar" aria-hidden><i style={{ transform: `scaleX(${fill})` }} /></span>
                </button>
              );
            })}
          </div>

          <div className="mt-screen" key={screen.key} role="tabpanel" aria-label={screen.label}>
            {screen.key === 'brief' && <Briefing t={time} />}
            {screen.key === 'ask' && <Ask t={time} />}
            {screen.key === 'inbox' && <GuestInbox t={time} />}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 1 · Briefing ---------- */
function Briefing({ t }: { t: number }) {
  const k = ease(seg(t, 0.3, 1.8));
  const sent = t > 7.4;
  return (
    <div className="mt-pane">
      <p className="mt-greet">Good morning, Sarah. You’re at <u>82%</u> tonight, and <em>three things need you</em>.</p>

      <div className="mt-kpis">
        <Kpi tone="mt-k-sky" icon={<BedDouble size={13} />} label="Occupancy" value={`${Math.round(82 * k)}%`} note="▲ 4 pts" src="PMS" />
        <Kpi tone="mt-k-mint" icon={<TrendingUp size={13} />} label="RevPAR" value={`£${(89.4 * k).toFixed(2)}`} note="▲ 9%" src="PMS" />
        <Kpi tone="mt-k-amber" icon={<Network size={13} />} label="Through OTAs" value={`${Math.round(58 * k)}%`} note="was 41%" warn src="Channel manager" />
        <Kpi tone="mt-k-coral" icon={<PoundSterling size={13} />} label="Revenue, month" value={`£${Math.round(47200 * k).toLocaleString('en-GB')}`} note="▲ 18%" src="Accounting" />
      </div>

      <div className="mt-chart">
        <div className="mt-chart-h"><b>Next 14 nights</b><span>PMS · % of rooms booked</span></div>
        <div className="mt-bars" aria-label="Occupancy on the books for the next 14 nights" role="img">
          {ON_BOOKS.map((v, i) => (
            <i
              key={i}
              className={i === 0 ? 'mt-b mt-b-now' : v < LOW ? 'mt-b mt-b-low' : 'mt-b'}
              style={{ height: `${v}%`, transform: `scaleY(${ease(seg(t, 0.6 + i * 0.05, 1.5 + i * 0.05))})` }}
            />
          ))}
        </div>
        <div className="mt-chart-x"><span>Tonight</span><span>Sat 1</span><span>Fri 7</span></div>
      </div>

      <div className="mt-need">
        <div className="mt-need-h"><b>Needs you today</b><span>3</span></div>
        <div className={on(t > 2.4, 'mt-alert')}>
          <AlertTriangle size={15} aria-hidden />
          <div>
            <span className="mt-alert-tag">Urgent · Due 14:00</span>
            <b>Room 214 isn’t ready for Ms Patel</b>
            <span className="mt-src">PMS · Staff rota</span>
          </div>
        </div>
        <div className="mt-mini">
          <span><CalendarX size={13} aria-hidden />Saturday cancellations 3× normal</span>
          <span><Users size={13} aria-hidden />Slow check-in raised 4 times</span>
        </div>
      </div>

      {/* Virgo drafts; Sarah sends. Nothing goes into the PMS. */}
      <div className={on(t > 3.8 && t < 9.4, 'mt-sheet')} aria-hidden={!(t > 3.8 && t < 9.4)}>
        <span className="mt-grab" />
        <div className="mt-sheet-h"><Mail size={14} aria-hidden /><b>To Maria · Head housekeeper</b></div>
        <p>Ms Patel arrives at 14:00 and room 214 is still waiting to be cleaned. Could 214 go first? Thanks, Sarah</p>
        <div className="mt-sheet-f">
          <span>Drafted by Virgo. Nothing is sent until you press Send.</span>
          <span className={sent ? 'mt-sent' : t > 6.6 ? 'mt-send' : undefined}>{sent ? <><Check size={13} aria-hidden /> Sent</> : 'Send'}</span>
        </div>
      </div>
    </div>
  );
}

function Kpi({ tone, icon, label, value, note, src, warn }: {
  tone: string; icon: React.ReactNode; label: string; value: string; note: string; src: string; warn?: boolean;
}) {
  return (
    <div className={`mt-kpi ${tone}`}>
      <span className="mt-kpi-l">{icon}{label}</span>
      <b>{value}</b>
      <span className="mt-kpi-n"><em className={warn ? 'mt-warn' : 'mt-up'}>{note}</em> {src}</span>
    </div>
  );
}

/* ---------- 2 · Ask Virgo ---------- */
function Ask({ t }: { t: number }) {
  const typed = Math.round(seg(t, 0.4, 2.6) * QUESTION.length);
  const asked = t > 2.9;
  const words = Math.round(seg(t, 4.6, 7.0) * ANSWER_WORDS.length);
  return (
    <div className="mt-pane mt-ask">
      <div className={on(asked, 'mt-q')}>{QUESTION}</div>
      <div className="mt-reading">
        <span className={on(t > 3.2, 'mt-chip')}>Reading PMS</span>
        <span className={on(t > 3.6, 'mt-chip')}>Reading Channel manager</span>
        <span className={on(t > 4.0, 'mt-chip mt-chip-off')}>Competitor rates · not connected</span>
      </div>
      <div className={on(t > 4.4, 'mt-a')}>
        <span className="mt-a-meta">One answer from 2 systems · 20–26 Oct against 13–19 Oct</span>
        <p>{ANSWER_WORDS.map((w, i) => <span key={i} className={i < words ? 'mt-w mt-on' : 'mt-w'}>{w} </span>)}</p>
        <div className={on(t > 7.3, 'mt-notes')}>
          <span><em>1</em>Channel manager · booking source</span>
          <span><em>2</em>Channel manager · commission</span>
          <span><em>3</em>PMS · ADR £96 against £102</span>
        </div>
        <span className={on(t > 7.9, 'mt-caveat')}>Competitor rates aren’t connected, so they aren’t part of this answer.</span>
      </div>
      <div className={asked ? 'mt-askbar' : 'mt-askbar mt-typing'}>
        <span>{asked ? 'Ask Virgo anything about your hotel' : QUESTION.slice(0, typed)}{!asked && <i className="mt-caret" />}</span>
        <span className="mt-go"><ArrowUp size={14} aria-hidden /></span>
      </div>
    </div>
  );
}

/* ---------- 3 · Guest inbox ---------- */
function GuestInbox({ t }: { t: number }) {
  const sw = t > 9.2;
  return (
    <div className="mt-pane mt-inbox">
      <div className={on(t > 0.3, 'mt-thread')}>
        <div className="mt-thread-h"><b>Room 108</b><span className={t > 2.2 ? 'mt-st mt-st-ok' : 'mt-st'}>{t > 2.2 ? 'Answered by Virgo' : 'New'}</span></div>
        <div className="mt-msg mt-g">What time is breakfast?</div>
        <div className={on(t > 1.8, 'mt-msg mt-v')}>Breakfast is 7 to 10am in the Garden Room.</div>
        <span className={on(t > 2.4, 'mt-sys mt-sys-ok')}>Answered from your hotel’s notes</span>
      </div>

      <div className={on(t > 3.2, 'mt-thread')}>
        <div className="mt-thread-h"><b>Room 312</b><span className="mt-st mt-st-danger">Needs a person</span></div>
        <div className="mt-msg mt-g">Hi, the heating in our room isn’t working and it’s freezing.</div>
        <div className={on(t > 4.6, 'mt-msg mt-v')}>Sorry about that. I’ve passed this to our duty manager, who’ll be with you shortly.</div>
        <span className={on(t > 5.2, 'mt-sys')}>Sent to the duty manager · Logged for the owner</span>
        <span className={on(t > 6.4, 'mt-sys mt-sys-ok')}>
          {t > 7.8 ? <><Check size={12} aria-hidden /> Maintenance told · 06:35</> : <><Mail size={12} aria-hidden /> Drafted to maintenance · Send</>}
        </span>
      </div>

      <div className="mt-switch-row">
        <span className={on(sw, 'mt-switch')}>Auto-replies <i /></span>
        <span className={on(sw, 'mt-tip')}>One switch stops every automatic reply</span>
      </div>
    </div>
  );
}
