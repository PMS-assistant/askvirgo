import { useEffect, useState } from 'react';
import { submitEnquiry, isValidEmail, honeypotStyle } from '../lib/enquiries';

/* Investors: one short page with a four-question form (owner, 2026-11-07:
   "only 3-4 questions, simple"). Sent as type 'investor' to the same
   handler as demo requests; the owner is emailed and the visitor gets a
   thank-you. No funding stage, amounts or claims are stated on the page. */

const EMPTY_FORM = { name: '', organisation: '', email: '', message: '', website: '' };

export default function InvestorsPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'invalid'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [sentName, setSentName] = useState('');

  useEffect(() => {
    const previous = document.title;
    document.title = 'Investors | Virgo';
    return () => { document.title = previous; };
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;
    if (!form.name.trim() || !form.organisation.trim() || !isValidEmail(form.email)) { setStatus('invalid'); return; }
    setStatus('loading');
    const result = await submitEnquiry({
      type: 'investor',
      name: form.name,
      email: form.email,
      company: form.organisation,
      message: form.message,
      website: form.website,
    });
    if (!result.ok) { setErrorMessage(result.message); setStatus('error'); return; }
    setSentName(form.name.trim().split(' ')[0]);
    setForm(EMPTY_FORM);
    setStatus('success');
  };

  const invalid = status === 'invalid';
  const nameMissing = invalid && !form.name.trim();
  const orgMissing = invalid && !form.organisation.trim();
  const emailError = !invalid ? '' : !form.email.trim() ? 'Enter your email address.' : !isValidEmail(form.email) ? 'Enter a valid email address.' : '';

  return (
    <main className="iv">
      <div className="iv-inner">
        <div className="iv-head">
          <span className="iv-eyebrow">Investors</span>
          <h1>Invest in Virgo.</h1>
          <p>
            Virgo is hotel intelligence for independent hotels, built by ARM Technologies. If you’d like to hear about the
            opportunity, tell us a little about yourself and we’ll arrange an introductory conversation.
          </p>
        </div>

        <div className="iv-card">
          {status === 'success' ? (
            <div className="iv-done">
              <span className="iv-tick" aria-hidden>✓</span>
              <h2>{sentName ? `Thanks, ${sentName}.` : 'Thanks.'}</h2>
              <p role="status">Thanks, we’ve received your details. Please check your inbox for a confirmation from hello@askvirgo.co.uk.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="iv-form" style={{ position: 'relative' }}>
              {/* Honeypot: off-screen and skipped by keyboard and screen readers. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.website}
                onChange={set('website')}
                style={honeypotStyle}
              />
              <label>
                <span>Full name</span>
                <input required value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={nameMissing} />
                {nameMissing && <em className="iv-err">Enter your name.</em>}
              </label>
              <label>
                <span>Organisation or fund</span>
                <input required value={form.organisation} onChange={set('organisation')} autoComplete="organization" aria-invalid={orgMissing} />
                {orgMissing && <em className="iv-err">Enter your organisation or fund.</em>}
              </label>
              <label>
                <span>Email</span>
                <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" aria-invalid={!!emailError} />
                {emailError && <em className="iv-err">{emailError}</em>}
              </label>
              <label>
                <span>Message <i>(optional)</i></span>
                <textarea rows={4} value={form.message} onChange={set('message')} />
              </label>
              <button type="submit" className="iv-btn" disabled={status === 'loading'} aria-busy={status === 'loading'}>
                {status === 'loading' ? 'Sending…' : 'Send investor enquiry'}
              </button>
              {status === 'error' && <p className="iv-err" role="alert">{errorMessage}</p>}
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
