import { useEffect, useState } from 'react';

/* True at phone widths (≤760px), the same breakpoint as the "Phone" block in
   index.css. Read synchronously on first render so a phone never flashes the
   desktop layout. */
const QUERY = '(max-width: 760px)';

export function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = () => setPhone(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return phone;
}
