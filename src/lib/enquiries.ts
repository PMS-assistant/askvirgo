/* Sends a website enquiry. Both forms (Book a demo on the homepage, and the
   Investors page) POST JSON to the form handler (an AWS Lambda Function URL),
   whose address comes from VITE_FORM_ENDPOINT. The handler emails the owner
   and sends the visitor a confirmation from hello@askvirgo.co.uk.

   `website` is a honeypot: a hidden field people never see. It is always sent
   (normally empty) so the handler can drop submissions where a bot filled it. */

import type { CSSProperties } from 'react';

export type EnquiryType = 'demo' | 'investor';

export type Enquiry = {
  type: EnquiryType;
  name: string;
  email: string;
  company?: string;
  message?: string;
  website?: string;
};

export type EnquiryResult = { ok: true } | { ok: false; message: string };

export const FALLBACK_ERROR = 'Something went wrong. Please try again or email hello@askvirgo.co.uk.';

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export async function submitEnquiry(e: Enquiry): Promise<EnquiryResult> {
  const endpoint = import.meta.env.VITE_FORM_ENDPOINT;
  if (!endpoint) return { ok: false, message: FALLBACK_ERROR };

  const body = {
    type: e.type,
    name: e.name.trim(),
    email: e.email.trim().toLowerCase(),
    company: (e.company ?? '').trim(),
    message: (e.message ?? '').trim(),
    website: e.website ?? '',
  };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) return { ok: true };

    let message = '';
    try {
      const data: unknown = await res.json();
      if (data && typeof data === 'object') {
        const d = data as Record<string, unknown>;
        const text = d.message ?? d.error;
        if (typeof text === 'string') message = text.trim();
      }
    } catch {
      /* No JSON body; use the fallback. */
    }
    return { ok: false, message: message || FALLBACK_ERROR };
  } catch {
    return { ok: false, message: FALLBACK_ERROR };
  }
}

/* Inline style for the honeypot field: off-screen, so people never see it. */
export const honeypotStyle: CSSProperties = {
  position: 'absolute',
  left: '-10000px',
  top: 'auto',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
};
