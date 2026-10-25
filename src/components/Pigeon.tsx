import { useCallback, useEffect, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePersona } from '../context';
import personaData from '../data/personas.json';
import pigeonIcon from '../assets/icons/Pigeon.svg';
import './styles/Pigeon.css';

type DeliveryState = 'ready' | 'validating' | 'transmitting' | 'accepted' | 'failed' | 'unknown';
type FormData = { name: string; email: string; subject: string; message: string; animus_hp: string };
type FormErrors = Partial<Record<keyof Omit<FormData, 'animus_hp'>, string>>;
type FieldName = keyof Omit<FormData, 'animus_hp'>;

const TRACE_MS = 600;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY: FormData = { name: '', email: '', subject: '', message: '', animus_hp: '' };

const labels: Record<FieldName, [string, string, string]> = {
    name: ['NAME', 'OPERATOR IDENTIFIER', 'ENTER YOUR NAME'],
    email: ['EMAIL', 'RETURN ADDRESS', 'YOUR EMAIL FOR REPLY'],
    subject: ['SUBJECT', 'TRANSMISSION OBJECTIVE', 'PURPOSE OF MESSAGE'],
    message: ['MESSAGE', 'TRANSMISSION PAYLOAD', 'WRITE YOUR MESSAGE...'],
};

export function Pigeon() {
    const { activePersona, isShifterActive } = usePersona();
    const accent = activePersona ? personaData.personas[activePersona].accent : '#3b82f6';
    const [open, setOpen] = useState(false), [tracing, setTracing] = useState(false);
    const [state, setState] = useState<DeliveryState>('ready');
    const [status, setStatus] = useState<string | null>(null);
    const [data, setData] = useState<FormData>(EMPTY), [errors, setErrors] = useState<FormErrors>({});
    const button = useRef<HTMLButtonElement>(null), nameInput = useRef<HTMLInputElement>(null);
    const timer = useRef<number | null>(null), abort = useRef<AbortController | null>(null);

    const reset = useCallback(() => {
        setData(EMPTY);
        setErrors({});
        setState('ready');
        setStatus(null);
    }, []);

    const close = useCallback(() => {
        setOpen(false);
        setTracing(false);
        reset();
        if (timer.current !== null) window.clearTimeout(timer.current);
        window.setTimeout(() => button.current?.focus(), 50);
    }, [reset]);

    const openContact = useCallback(() => {
        if (open || tracing) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setOpen(true);
            return;
        }
        setTracing(true);
        timer.current = window.setTimeout(() => {
            setTracing(false);
            setOpen(true);
            timer.current = null;
        }, TRACE_MS);
    }, [open, tracing]);

    useEffect(() => {
        const typing = (target: EventTarget | null) => {
            const element = target as HTMLElement | null;
            return Boolean(element && (['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName) ||
                element.isContentEditable || element.closest?.('[contenteditable="true"]')));
        };
        const keydown = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || typing(event.target) || isShifterActive) return;
            if (event.key === 'Escape' && open) {
                event.preventDefault(); close(); return;
            }
            if (event.key.toLowerCase() === 'p') {
                event.preventDefault(); openContact();
            }
        };
        const blur = () => {
            if (tracing && timer.current !== null) {
                window.clearTimeout(timer.current);
                timer.current = null;
                setTracing(false);
            }
        };
        const deepLink = () => {
            const url = new URL(window.location.href);
            if (url.searchParams.has('contact') || url.searchParams.has('pigeon') ||
                ['#contact', '#pigeon'].includes(url.hash)) {
                reset(); setOpen(true);
            }
        };
        const customOpen = () => { reset(); setOpen(true); };
        window.addEventListener('keydown', keydown);
        window.addEventListener('blur', blur);
        window.addEventListener('hashchange', deepLink);
        window.addEventListener('animus:open-pigeon', customOpen);
        deepLink();
        return () => {
            window.removeEventListener('keydown', keydown);
            window.removeEventListener('blur', blur);
            window.removeEventListener('hashchange', deepLink);
            window.removeEventListener('animus:open-pigeon', customOpen);
        };
    }, [close, isShifterActive, open, openContact, reset, tracing]);

    useEffect(() => () => {
        if (timer.current !== null) window.clearTimeout(timer.current);
        abort.current?.abort();
    }, []);

    useEffect(() => {
        if (!open) {
            document.body.style.overflow = '';
            return;
        }
        document.body.style.overflow = 'hidden';
        const focusTimer = window.setTimeout(() => nameInput.current?.focus(), 80);
        return () => {
            window.clearTimeout(focusTimer);
            document.body.style.overflow = '';
        };
    }, [open]);

    const setField = (field: keyof FormData, value: string) => {
        setData(previous => ({ ...previous, [field]: value }));
        setErrors(previous => ({ ...previous, [field]: undefined }));
    };

    const validate = () => {
        const next: FormErrors = {};
        if (!data.name.trim()) next.name = 'OPERATOR IDENTIFIER REQUIRED';
        if (!data.email.trim()) next.email = 'RETURN ADDRESS REQUIRED';
        else if (!EMAIL.test(data.email.trim())) next.email = 'INVALID RETURN ADDRESS FORMAT';
        if (!data.subject.trim()) next.subject = 'TRANSMISSION OBJECTIVE REQUIRED';
        if (!data.message.trim()) next.message = 'TRANSMISSION PAYLOAD REQUIRED';
        setErrors(next);
        return !Object.keys(next).length;
    };

    const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (state === 'transmitting') return;
        if (state === 'accepted') {
            reset();
            window.setTimeout(() => nameInput.current?.focus(), 0);
            return;
        }
        if (data.animus_hp) {
            setState('failed');
            setStatus('SECURITY PROTOCOL // AUTOMATED CLIENT DETECTED.');
            return;
        }
        setState('validating');
        if (!validate()) return setState('ready');
        setState('transmitting');
        setStatus('PIGEON DISPATCHED // SYNCHRONIZING WITH RELAY...');
        const service = import.meta.env.VITE_EMAILJS_SERVICE_ID,
            template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
            key = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
        if (!service || !template || !key) {
            setState('failed');
            setStatus('TRANSMISSION STANDBY // EmailJS credentials are not configured. Form preserved for retry.');
            return;
        }
        abort.current?.abort();
        const controller = new AbortController();
        abort.current = controller;

        const timeout = window.setTimeout(() => { controller.abort(); }, 15000);

        try {
            const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal,
                body: JSON.stringify({
                    service_id: service,
                    template_id: template,
                    user_id: key,
                    template_params: {
                        from_name: data.name.trim(),
                        reply_to: data.email.trim(),
                        subject: data.subject.trim(),
                        message: data.message,
                        timestamp: new Date().toISOString(),
                    },
                }),
            },
            );
            if (!response.ok) {
                throw new Error(`EmailJS request failed (${response.status})`);
            }
            setState('accepted');
            setStatus('MESSAGE DELIVERED // PIGEON HAS RETURNED.');
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                setState('unknown');
                setStatus('DELIVERY UNCONFIRMED // The relay timed out. Check before retrying.');
            } else {
                setState('failed');
                setStatus('DELIVERY FAILED // The message could not be confirmed. Please retry.');
            }
        } finally {
            window.clearTimeout(timeout);
            if (abort.current === controller) abort.current = null;
        }
    };

    const field = (name: FieldName) => {
        const [title, detail, placeholder] = labels[name],
            invalid = Boolean(errors[name]),
            multiline = name === 'message';
        return (
            <label className="pigeon-field" htmlFor={`pigeon-${name}`}>
                <span className="pigeon-label">
                    {title} // {detail} <b>*</b>
                    {name === 'subject' && <small>{data.subject.length}/120</small>}
                    {name === 'message' && <small>{data.message.length}/2500</small>}
                </span>
                {multiline ? (
                    <textarea id={`pigeon-${name}`} name={name} rows={5} maxLength={2500}
                        disabled={state === 'transmitting'} placeholder={placeholder}
                        className={invalid ? 'invalid' : ''} value={data[name]}
                        onChange={event => setField(name, event.target.value)} />
                ) : (
                    <input ref={name === 'name' ? nameInput : undefined} id={`pigeon-${name}`}
                        name={name} type={name === 'email' ? 'email' : 'text'}
                        maxLength={name === 'subject' ? 120 : 150} disabled={state === 'transmitting'}
                        placeholder={placeholder} className={invalid ? 'invalid' : ''}
                        value={data[name]} onChange={event => setField(name, event.target.value)} />
                )}
                {invalid && <em role="alert">{errors[name]}</em>}
            </label>
        );
    };

    const css = { '--pigeon-accent': accent } as CSSProperties;
    return (
        <>
            <button ref={button} type="button" className={`pigeon-toggle${open ? ' active' : ''}${tracing ? ' tracing' : ''}`}
                style={css} aria-label="Open Pigeon contact form (Press P)" aria-expanded={open}
                aria-controls="pigeon-dialog" onClick={openContact}>
                <svg className="pigeon-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <rect className="trace-fill" x=".5" y=".5" width="99" height="99" pathLength="100" />
                    <rect className="trace-dot" x=".5" y=".5" width="99" height="99" pathLength="100" />
                </svg>
                <img src={pigeonIcon} alt="" aria-hidden="true" />
                <kbd>P</kbd>
            </button>
            <AnimatePresence>
                {open && (
                    <div className="pigeon-overlay" role="presentation">
                        <motion.section id="pigeon-dialog" className="pigeon-dialog" style={css} role="dialog"
                            aria-modal="true" aria-labelledby="pigeon-title"
                            initial={{ opacity: 0, scale: 1.3, y: 0 }}
                            animate={{ opacity: 1, scale: 1.3, y: 0 }}
                            exit={{ opacity: 0, scale: 1.25, y: 0 }}>
                            <header>
                                <span>ANIMUS // COMMUNICATION MODULE</span>
                                <h2 id="pigeon-title">SEND A MESSAGE VIA PIGEON</h2>
                                <button type="button"><kbd>Esc</kbd>BACK</button>
                            </header>
                            <form onSubmit={submit} noValidate>
                                <input className="honeypot" tabIndex={-1} autoComplete="off" value={data.animus_hp}
                                    onChange={event => setField('animus_hp', event.target.value)} aria-hidden="true" />
                                {field('name')}{field('email')}{field('subject')}{field('message')}
                                {status && <div className={`status ${state}`} role="status">{status}</div>}
                                <footer>
                                    <motion.img src={pigeonIcon} alt="" aria-hidden="true"
                                        animate={state === 'transmitting' ? { x: 100, y: -15, opacity: 0 } : { opacity: .9 }}
                                        transition={{ duration: .7 }} />
                                    <button type="submit" disabled={state === 'transmitting'}>
                                        {state === 'transmitting' ? 'DISPATCHING...' : state === 'accepted' ? 'DISPATCH ANOTHER' : 'DISPATCH PIGEON'}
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