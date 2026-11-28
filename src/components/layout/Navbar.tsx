import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';

/* Header: the Virgo mark, four links, an outlined Investors button and Book a demo. Product, Inside Virgo
   and How it works scroll to those sections of the homepage; About is its own
   page. On phones the links open in a full-screen sheet under the header:
   large links that rise in one after another, then Book a demo and
   Investors. The page behind does not scroll while it is open. */

const navLinks = [
  { name: 'Product', path: '/#virgo' },
  { name: 'Inside Virgo', path: '/#product' },
  { name: 'How it works', path: '/#how-it-works' },
  { name: 'About', path: '/about' },
];

function Wordmark() {
  return (
    <Link
      to="/"
      className="flex items-center hover:opacity-70 transition-opacity"
      style={{ textDecoration: 'none', gap: '9px' }}
    >
      <span
        aria-hidden
        style={{
          width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
          background: 'radial-gradient(circle at 35% 30%, var(--pop) 0%, var(--primary) 55%, var(--ink) 120%)',
        }}
      />
      <span className="font-display" style={{ fontSize: '23px', letterSpacing: '-0.01em', color: 'var(--ink)', lineHeight: 1 }}>
        Virgo
      </span>
    </Link>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname, location.hash, location.key]);

  // While the sheet is open: no page scroll behind it, and Escape closes it.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onWide = () => { if (window.innerWidth >= 768) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onWide);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onWide);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <nav
      className="sticky top-0 z-50"
      style={{
        background: solid ? 'rgba(251,250,248,0.94)' : 'transparent',
        backdropFilter: solid ? 'blur(14px)' : 'none',
        borderBottom: solid ? '1px solid var(--line-soft)' : '1px solid transparent',
        transition: 'background 0.25s ease, border-color 0.25s ease',
      }}
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-6" style={{ padding: '18px clamp(18px, 3vw, 40px)' }}>
        <Wordmark />

        <div className="hidden md:flex items-center" style={{ gap: '28px' }}>
          {navLinks.map(link => (
            <Link
              key={link.name}
              to={link.path}
              className="font-body"
              style={{ fontSize: '13.5px', color: 'var(--ink-soft)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--ink)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-soft)'; }}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link to="/investors" className="nv-ghost hidden md:inline-flex">
            Investors
          </Link>
          <Link to="/#pilot" className="a1-btn" style={{ fontSize: '13px', padding: '8px 16px' }}>
            Book a demo
          </Link>
          <button
            className="md:hidden w-10 h-10 flex items-center justify-center"
            style={{ color: 'var(--ink)', background: 'transparent', border: 'none' }}
            onClick={() => setOpen(o => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Rendered into <body>: the header's backdrop blur would otherwise
          trap a fixed-position sheet inside the header's own box. */}
      {open && createPortal(
        <div className="mm md:hidden" id="mobile-menu">
          <div className="mm-links">
            {/* "Ask Virgo" is a phone-only section of the homepage. */}
            {[...navLinks.slice(0, 2), { name: 'Ask Virgo', path: '/#ask' }, ...navLinks.slice(2), { name: 'Investors', path: '/investors' }].map((link, i) => (
              <Link key={link.name} to={link.path} className="mm-link" style={{ animationDelay: `${60 + i * 55}ms` }}>
                {link.name}
                <ArrowRight size={18} aria-hidden />
              </Link>
            ))}
          </div>
          <div className="mm-foot" style={{ animationDelay: '380ms' }}>
            <Link to="/#pilot" className="a1-btn a1-btn-lg mm-cta">
              Book a demo <ArrowRight size={17} aria-hidden />
            </Link>
            <a href="mailto:hello@askvirgo.co.uk" className="mm-mail">hello@askvirgo.co.uk</a>
          </div>
        </div>,
        document.body,
      )}
    </nav>
  );
}
