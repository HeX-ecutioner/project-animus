import { useCallback, useEffect, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePersona } from '../context';
import personaData from '../data/personas.json';
import icon from '../assets/icons/Pigeon.svg';
import './styles/Pigeon.css';

type Status = 'ready' | 'transmitting' | 'accepted' | 'failed' | 'unknown';
type FormData = { name: string; email: string; subject: string; message: string; animus_hp: string };
type Field = keyof Omit<FormData, 'animus_hp'>;

const TRACE_MS = 600,
  EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  EMPTY: FormData = { name: '', email: '', subject: '', message: '', animus_hp: '' },
  FIELDS: [Field, string, string, string, number][] = [
    ['name', 'NAME', 'OPERATOR IDENTIFIER', 'ENTER YOUR NAME', 150],
    ['email', 'EMAIL', 'RETURN ADDRESS', 'YOUR EMAIL FOR REPLY', 150],
    ['subject', 'SUBJECT', 'TRANSMISSION OBJECTIVE', 'PURPOSE OF MESSAGE', 120],
    ['message', 'MESSAGE', 'TRANSMISSION PAYLOAD', 'WRITE YOUR MESSAGE...', 2500],
  ];

export function Pigeon() {
  const { activePersona, isShifterActive } = usePersona();
  const accent = activePersona ? personaData.personas[activePersona].accent : '#3b82f6';

  const [open, setOpen] = useState(false),
    [tracing, setTracing] = useState(false),
    [status, setStatus] = useState<Status>('ready'),
    [notice, setNotice] = useState<string | null>(null),
    [data, setData] = useState<FormData>(EMPTY),
    [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const toggleRef = useRef<HTMLButtonElement>(null),
    nameRef = useRef<HTMLInputElement>(null),
    timerRef = useRef<number | null>(null),
    abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => { setData(EMPTY); setErrors({}); setStatus('ready'); setNotice(null); }, []);
  const close = useCallback(() => {
    setOpen(false); setTracing(false); reset();
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    window.setTimeout(() => toggleRef.current?.focus(), 50);
  }, [reset]);

  const openContact = useCallback(() => {
    if (open || tracing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setOpen(true);
    setTracing(true);
    timerRef.current = window.setTimeout(() => {
      setTracing(false); setOpen(true);
      timerRef.current = null;
    }, TRACE_MS);
  }, [open, tracing]);

  useEffect(() => {
    const isTyping = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return Boolean(el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable || el.closest?.('[contenteditable="true"]')));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || isTyping(e.target) || isShifterActive) return;
      if (e.key === 'Escape' && open) { e.preventDefault(); close(); }
      else if (e.key.toLowerCase() === 'p') { e.preventDefault(); openContact(); }
    };
    const onBlur = () => {
      if (tracing && timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
        setTracing(false);
      }
    };
    const onExternalOpen = () => { reset(); setOpen(true); };
    const onDeepLink = () => {
      const url = new URL(window.location.href);
      if (url.searchParams.has('contact') || url.searchParams.has('pigeon') || ['#contact', '#pigeon'].includes(url.hash)) onExternalOpen();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    window.addEventListener('hashchange', onDeepLink);
    window.addEventListener('animus:open-pigeon', onExternalOpen);
    onDeepLink();
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('hashchange', onDeepLink);
      window.removeEventListener('animus:open-pigeon', onExternalOpen);
    };
  }, [close, isShifterActive, open, openContact, reset, tracing]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    abortRef.current?.abort();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const submit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'transmitting') return;
    if (status === 'accepted') { reset(); window.setTimeout(() => nameRef.current?.focus(), 0); return; }
    if (data.animus_hp) { setStatus('failed'); setNotice('SECURITY PROTOCOL // AUTOMATED CLIENT DETECTED.'); return; }

    const next: Partial<Record<Field, string>> = {};
    if (!data.name.trim()) next.name = 'OPERATOR IDENTIFIER REQUIRED';
    if (!data.email.trim()) next.email = 'RETURN ADDRESS REQUIRED';
    else if (!EMAIL_RE.test(data.email.trim())) next.email = 'INVALID RETURN ADDRESS FORMAT';
    if (!data.subject.trim()) next.subject = 'TRANSMISSION OBJECTIVE REQUIRED';
    if (!data.message.trim()) next.message = 'TRANSMISSION PAYLOAD REQUIRED';
    setErrors(next);
    if (Object.keys(next).length) return;

    const { VITE_EMAILJS_SERVICE_ID: service, VITE_EMAILJS_TEMPLATE_ID: template, VITE_EMAILJS_PUBLIC_KEY: key } = import.meta.env;
    if (!service || !template || !key) {
      setStatus('failed');
      setNotice('TRANSMISSION STANDBY // EmailJS credentials are not configured. Form preserved for retry.');
      return;
    }
    setStatus('transmitting');
    setNotice('PIGEON DISPATCHED // SYNCHRONIZING WITH RELAY...');
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          service_id: service,
          template_id: template,
          user_id: key,
          template_params: { from_name: data.name.trim(), reply_to: data.email.trim(), subject: data.subject.trim(), message: data.message, timestamp: new Date().toISOString() },
        }),
      });
      if (!res.ok) throw new Error(`EmailJS request failed (${res.status})`);
      setStatus('accepted');
      setNotice('MESSAGE DELIVERED // PIGEON HAS RETURNED.');
    } catch (err) {
      const timedOut = err instanceof Error && err.name === 'AbortError';
      setStatus(timedOut ? 'unknown' : 'failed');
      setNotice(timedOut ? 'DELIVERY UNCONFIRMED // The relay timed out. Check before retrying.' : 'DELIVERY FAILED // The message could not be confirmed. Please retry.');
    } finally {
      window.clearTimeout(timeout);
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  const style = { '--accent': accent } as CSSProperties;
  const sending = status === 'transmitting';
  return (
    <>
      <button ref={toggleRef} type="button" className={`pigeon-toggle${open ? ' active' : ''}${tracing ? ' tracing' : ''}`}
        style={style} aria-label="Open Pigeon contact form (Press P)" aria-expanded={open} aria-controls="pigeon-dialog" onClick={openContact}>
        <svg className="trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect className="trace-fill" x="0" y="0" width="100" height="100" pathLength="100" />
          <rect className="trace-dot" x="0" y="0" width="100" height="100" pathLength="100" />
        </svg>
        <img src={icon} alt="" aria-hidden="true" />
        <kbd>P</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <div className="pigeon-overlay" style={style} role="presentation" onClick={e => e.target === e.currentTarget && close()}>
            <motion.section id="pigeon-dialog" className="dialog" role="dialog" aria-modal="true" aria-labelledby="pigeon-title"
              initial={{ opacity: 0, scale: 1.3 }} animate={{ opacity: 1, scale: 1.3 }} exit={{ opacity: 0, scale: 1.25 }}>
              <header>
                <span>ANIMUS // COMMUNICATION MODULE</span>
                <h2 id="pigeon-title">SEND A MESSAGE VIA PIGEON</h2>
                <button type="button" onClick={close}><kbd>Esc</kbd>BACK</button>
              </header>

              <form onSubmit={submit} noValidate>
                <input className="honeypot" tabIndex={-1} autoComplete="off" value={data.animus_hp}
                  onChange={e => setData(d => ({ ...d, animus_hp: e.target.value }))} aria-hidden="true" />

                {FIELDS.map(([name, title, detail, placeholder, max]) => {
                  const err = errors[name];
                  const shared = {
                    id: `pigeon-${name}`, name, maxLength: max, disabled: sending, placeholder,
                    className: err ? 'invalid' : undefined, value: data[name],
                    onChange: (e: SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                      const val = e.currentTarget.value;
                      setData(d => ({ ...d, [name]: val }));
                      setErrors(prev => ({ ...prev, [name]: undefined }));
                    },
                  };
                  return (
                    <label key={name} className="field" htmlFor={`pigeon-${name}`}>
                      <span className="label">
                        {title} // {detail} <b>*</b>
                        {(name === 'subject' || name === 'message') && <small>{data[name].length}/{max}</small>}
                      </span>
                      {name === 'message' ? <textarea rows={5} {...shared} /> : <input ref={name === 'name' ? nameRef : undefined} type={name === 'email' ? 'email' : 'text'} {...shared} />}
                      {err && <em role="alert">{err}</em>}
                    </label>
                  );
                })}
                {notice && <div className={`status ${status}`} role="status">{notice}</div>}
                <footer>
                  <motion.img src={icon} alt="" aria-hidden="true" animate={sending ? { x: 100, y: -15, opacity: 0 } : { opacity: 0.9 }} transition={{ duration: 0.7 }} />
                  <button type="submit" disabled={sending}>
                    {sending ? 'DISPATCHING...' : status === 'accepted' ? 'DISPATCH ANOTHER' : 'DISPATCH PIGEON'}
                  </button>
                </footer>
              </form>
            </motion.section>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}