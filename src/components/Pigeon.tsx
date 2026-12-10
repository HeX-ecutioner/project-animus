import { useCallback, useEffect, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePersona } from '../context';
import personaData from '../data/personas.json';
import icon from '../assets/icons/Pigeon.svg';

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

const STATUS_CLS: Record<Status, string> = {
  ready: 'border-(--accent) text-(--accent)',
  transmitting: 'border-(--accent) text-(--accent)',
  accepted: 'border-[#22c55e] text-[#4ade80]',
  failed: 'border-[#ef4444] text-[#f87171]',
  unknown: 'border-[#eab308] text-[#fde047]',
};

const KBD_CLS =
  'inline-grid h-4 min-w-4.25 place-items-center rounded-xs border border-white/25 bg-white/8 font-inherit text-[8px] leading-none text-white/85 transition-all duration-200';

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
  const rectBase = 'fill-none stroke-(--accent) [stroke-dashoffset:100] [vector-effect:non-scaling-stroke] motion-reduce:group-data-[tracing=true]:animate-none motion-reduce:group-data-[tracing=true]:[stroke-dashoffset:0]';
  return (
    <>
      <button className="group fixed bottom-[clamp(12px,3vw,30px)] left-[clamp(150px,18vw,208px)] z-20 isolate inline-flex cursor-pointer items-center gap-2 border border-[#dce2e6]/25 bg-black/36 px-2 py-1.5 font-ui-mono text-[9px] leading-[1.4] text-white/80 transition-[background,box-shadow] duration-200 select-none hover:bg-black/55 focus-visible:outline-none data-[active=true]:border-(--accent) data-[active=true]:text-white data-[active=true]:shadow-[0_0_14px_color-mix(in_srgb,var(--accent)_28%,transparent)] max-sm:bottom-3 max-sm:left-43"
        style={style} ref={toggleRef} type="button" data-active={open} data-tracing={tracing}
        aria-expanded={open} aria-controls="pigeon-dialog" onClick={openContact}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible opacity-0 group-data-[tracing=true]:opacity-100" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect className={`${rectBase} group-data-[tracing=true]:animate-trace stroke-1 [stroke-linecap:square] [stroke-linejoin:miter] [stroke-dasharray:101_101]`} x="0" y="0" width="100" height="100" pathLength="100" />
          <rect className={`${rectBase} group-data-[tracing=true]:animate-trace-dot stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:miter] [stroke-dasharray:2_98]`} x="0" y="0" width="100" height="100" pathLength="100" />
        </svg>
        <img className="h-5 w-5 invert" src={icon} aria-hidden="true" />
        <kbd className={`${KBD_CLS} group-hover:border-(--accent) group-hover:text-white group-hover:shadow-[0_0_8px_color-mix(in_srgb,var(--accent)_70%,transparent)] group-data-[active=true]:border-(--accent) group-data-[active=true]:text-white group-data-[active=true]:shadow-[0_0_8px_color-mix(in_srgb,var(--accent)_70%,transparent)] group-data-[tracing=true]:border-(--accent) group-data-[tracing=true]:text-white group-data-[tracing=true]:shadow-[0_0_8px_color-mix(in_srgb,var(--accent)_70%,transparent)]`}>P</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-9999 grid place-items-center overflow-y-auto bg-black/92 p-[clamp(20px,5vw,56px)] backdrop-blur-[10px]"
            style={style} role="presentation">
            <motion.section className="relative flex max-h-[calc(100dvh-40px)] w-[min(768px,calc(100vw-48px))] flex-col overflow-hidden border border-[color-mix(in_srgb,var(--accent)_55%,rgba(220,226,230,0.22))] bg-[#06080c]/97 font-ui-mono text-[9px] leading-[1.4] uppercase tracking-[0.12em] text-white shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_30px_color-mix(in_srgb,var(--accent)_16%,transparent)]"
              role="dialog" id="pigeon-dialog" aria-modal="true" aria-labelledby="pigeon-title"
              initial={{ opacity: 0, scale: 1.3 }} animate={{ opacity: 1, scale: 1.3 }} exit={{ opacity: 0, scale: 1.25 }}>
              <span className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-2 border-(--accent) border-r-0 border-b-0" />
              <span className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-2 border-(--accent) border-t-0 border-l-0" />

              <header className="relative border-b border-white/10 bg-[#0a0e14]/50 px-5.5 pt-4.5 pb-3.5 max-sm:px-4">
                <span className="text-[7.5px] text-white/45">ANIMUS // COMMUNICATION MODULE</span>
                <h2 id="pigeon-title" className=".75 text-[13px] text-(--accent)">SEND A MESSAGE VIA PIGEON</h2>
                <button className="absolute top-4.5 right-5.5 inline-flex cursor-pointer items-center gap-1.75 border border-white/18 bg-white/4 px-2.25 py-1.25 font-inherit text-white/65 hover:border-(--accent) hover:text-white max-sm:right-4" onClick={close} type="button">
                  <kbd className={`${KBD_CLS} px-0.75`}>Esc</kbd>BACK
                </button>
              </header>

              <form className="grid gap-3.5 overflow-y-auto px-5.5 pt-4.5 pb-5 max-sm:px-4" onSubmit={submit} noValidate>
                <input className="pointer-events-none absolute h-px w-px opacity-0"
                  tabIndex={-1} autoComplete="off" value={data.animus_hp} onChange={e => setData(d => ({ ...d, animus_hp: e.target.value }))} aria-hidden="true" />

                {FIELDS.map(([name, title, detail, placeholder, max]) => {
                  const err = errors[name];
                  const inputCls = `w-full border bg-[#0e1218]/70 px-2.5 py-2 font-ui-mono text-[12px] normal-case tracking-[0.04em] text-white caret-white [color-scheme:dark] placeholder:text-[9.5px] placeholder:uppercase placeholder:text-white/22 [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_#0b0e14_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff] [&:-webkit-autofill]:[transition:background-color_999999s_ease-in-out_0s] focus:border-(--accent) focus:shadow-[0_0_12px_color-mix(in_srgb,var(--accent)_22%,transparent)] focus:outline-none ${err ? 'border-[#ef4444]' : 'border-white/14'}`;
                  const shared = {
                    id: `pigeon-${name}`, name, maxLength: max, disabled: sending, placeholder,
                    autocomplete: 'off',
                    value: data[name],
                    onChange: (e: SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                      const val = e.currentTarget.value;
                      setData(d => ({ ...d, [name]: val }));
                      setErrors(prev => ({ ...prev, [name]: undefined }));
                    },
                  };
                  return (
                    <label key={name} className="grid gap-1.25" htmlFor={`pigeon-${name}`}>
                      <span className="text-[8px] font-semibold text-white/60">
                        {title} // {detail} <b className="text-(--accent)">*</b>
                        {(name === 'subject' || name === 'message') && (
                          <small className="float-right text-[7.5px] font-normal text-white/30">{data[name].length}/{max}</small>
                        )}
                      </span>
                      {name === 'message' ? (
                        <textarea className={`${inputCls} min-h-22.5 resize-y leading`} rows={5} {...shared} />
                      ) : (
                        <input className={inputCls} ref={name === 'name' ? nameRef : undefined} type={name === 'email' ? 'email' : 'text'} {...shared} />
                      )}
                      {err && <em className="text-[8px] not-italic text-[#f87171]" role="alert">{err}</em>}
                    </label>
                  );
                })}
                {notice && <div className={`border px-3 py-2.5 leading ${STATUS_CLS[status]}`} role="status">{notice}</div>}
                <footer className="flex items-center justify-between border-t border-white/8 pt-2.5 max-sm:flex-col-reverse max-sm:items-stretch max-sm:gap-3">
                  <motion.img className="h-7.5 w-9.5 invert drop-shadow-[0_0_6px_var(--accent)]"
                    src={icon} aria-hidden="true" animate={sending ? { x: 100, y: -15, opacity: 0 } : { opacity: 0.9 }} transition={{ duration: 0.7 }} />
                  <button className="cursor-pointer border border-(--accent) bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] px-5.5 py-2.75 font-inherit font-extrabold tracking-[0.18em] text-white enabled:hover:bg-[color-mix(in_srgb,var(--accent)_26%,transparent)] enabled:hover:shadow-[0_0_18px_color-mix(in_srgb,var(--accent)_40%,transparent)] disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-full"
                    type="submit" disabled={sending}>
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