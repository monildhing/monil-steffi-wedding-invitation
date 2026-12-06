import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { AlertCircle, Heart, HeartCrack, LoaderCircle, Minus, Plus, Send } from 'lucide-react';
import { useCallback, useId, useRef, useState, type FormEvent } from 'react';
import { RSVP_DEMO, RSVP_ENDPOINT } from '../config/env';
import { activeCoupleNames, activeSide } from '../config/side';
import { copy, rsvpSettings } from '../config/wedding';
import { RsvpError, submitRsvp, validateRsvp, type Attendance, type RsvpErrors, type RsvpFormValues } from '../services/rsvp';
import { Monogram } from './art/Monogram';
import { LotusMark } from './art/Ornaments';
import { EASE_ROYAL, Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

type Status = 'idle' | 'submitting' | 'success' | 'error';

const INITIAL: RsvpFormValues = { name: '', attendance: '', guests: 1, message: '', website: '' };

/** Section 8 — RSVP, stored in Google Sheets through Apps Script. */
export function RSVPForm() {
  const [values, setValues] = useState<RsvpFormValues>(INITIAL);
  const [errors, setErrors] = useState<RsvpErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState<{ name: string; attendance: Attendance } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const reduceMotion = useReducedMotion();

  // The thank-you card is much shorter than the form, so on a phone the page
  // would jump and leave the message above the screen. Bring it into view.
  const showThankYou = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      requestAnimationFrame(() => {
        const card = cardRef.current;
        if (!card) return;
        const top = card.getBoundingClientRect().top;
        if (top < 72 || top > window.innerHeight * 0.45) {
          card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
        node.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
      });
    },
    [reduceMotion],
  );

  const update = <K extends keyof RsvpFormValues>(key: K, value: RsvpFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key as keyof RsvpErrors]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === 'submitting') return;
    const result = validateRsvp(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = (['name', 'attendance', 'guests', 'message'] as const).find((key) => result.errors[key]);
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    setStatus('submitting');
    setSubmitError('');
    try {
      await submitRsvp(result.payload, { endpoint: RSVP_ENDPOINT, demo: RSVP_DEMO, side: activeSide.id });
      setSubmitted({ name: result.payload.name, attendance: result.payload.attendance });
      setStatus('success');
    } catch (error) {
      setSubmitError(error instanceof RsvpError ? error.message : 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  const reset = () => {
    setValues(INITIAL);
    setErrors({});
    setSubmitted(null);
    setStatus('idle');
  };

  const attending = values.attendance === 'accept';

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="section">
      <SectionHeading id="rsvp-title" eyebrow={copy.rsvp.eyebrow} title={copy.rsvp.heading}>
        {copy.rsvp.text}
      </SectionHeading>

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-xl">
        <div ref={cardRef} className="relative scroll-mt-24 rounded-[30px] border border-gold/40 bg-[#fffaf2]/90 p-6 shadow-[0_40px_80px_-50px_rgba(61,43,31,.6)] sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-[6px] rounded-[25px] border border-champagne/50" />
          <AnimatePresence mode="wait" initial={false}>
            {status === 'success' && submitted ? (
              <m.div
                key="success"
                ref={showThankYou}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE_ROYAL }}
                className="relative py-6 text-center"
                role="status"
              >
                <Monogram reveal className="mx-auto h-24 w-24" />
                <h3 tabIndex={-1} className="mt-5 font-display text-[2.1rem] leading-tight font-medium text-maroon outline-none">Thank you, {submitted.name.split(' ')[0]}!</h3>
                <p className="mx-auto mt-3 max-w-sm font-display text-xl leading-relaxed text-brown italic">
                  {submitted.attendance === 'accept' ? copy.rsvp.successAccept : copy.rsvp.successDecline}
                </p>
                <p className="mt-6 font-script text-3xl text-gold">{activeCoupleNames}</p>
                {RSVP_DEMO && <DemoNote />}
                <button type="button" onClick={reset} className="btn btn-outline mt-8">
                  Send another response
                </button>
              </m.div>
            ) : (
              <m.form
                key="form"
                ref={formRef}
                onSubmit={onSubmit}
                noValidate
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="relative space-y-7"
                aria-describedby={status === 'error' ? `${id}-error` : undefined}
              >
                {/* Name */}
                <div>
                  <label htmlFor={`${id}-name`} className="field-label">
                    Guest Name <span className="text-maroon">*</span>
                  </label>
                  <input
                    id={`${id}-name`}
                    data-field="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    autoCapitalize="words"
                    maxLength={rsvpSettings.maxNameLength}
                    placeholder="Your full name"
                    value={values.name}
                    onChange={(e) => update('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${id}-name-error` : undefined}
                    className="field-input"
                  />
                  {errors.name && (
                    <p id={`${id}-name-error`} className="field-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Attendance */}
                <fieldset>
                  <legend className="field-label">
                    Will you be joining us? <span className="text-maroon">*</span>
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(
                      [
                        { value: 'accept', label: 'Joyfully Accept', Icon: Heart },
                        { value: 'decline', label: 'Regretfully Decline', Icon: HeartCrack },
                      ] as const
                    ).map(({ value, label, Icon }, index) => {
                      const checked = values.attendance === value;
                      return (
                        <label
                          key={value}
                          className={`relative flex min-h-[3.6rem] cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-all duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold/60 ${
                            checked
                              ? value === 'accept'
                                ? 'border-maroon bg-maroon text-ivory shadow-[0_14px_30px_-18px_rgba(100,31,50,.9)]'
                                : 'border-forest bg-forest text-ivory shadow-[0_14px_30px_-18px_rgba(38,58,50,.9)]'
                              : 'border-champagne bg-white/60 text-ink hover:border-gold'
                          }`}
                        >
                          <input
                            type="radio"
                            name="attendance"
                            value={value}
                            data-field={index === 0 ? 'attendance' : undefined}
                            checked={checked}
                            onChange={() => update('attendance', value)}
                            aria-describedby={errors.attendance ? `${id}-attendance-error` : undefined}
                            className="sr-only"
                          />
                          <Icon className={`size-5 shrink-0 ${checked ? 'text-champagne' : 'text-gold'}`} aria-hidden="true" fill={checked && value === 'accept' ? 'currentColor' : 'none'} />
                          <span className="font-display text-[1.2rem] font-medium">{label}</span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.attendance && (
                    <p id={`${id}-attendance-error`} className="field-error">
                      {errors.attendance}
                    </p>
                  )}
                </fieldset>

                {/* Guests (only when attending) */}
                <AnimatePresence initial={false}>
                  {attending && (
                    <m.div
                      key="guests"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4, ease: EASE_ROYAL }}
                      className="overflow-hidden"
                    >
                      <label htmlFor={`${id}-guests`} className="field-label">
                        Number of Guests <span className="text-maroon">*</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => update('guests', Math.max(1, Number(values.guests) - 1))}
                          disabled={Number(values.guests) <= 1}
                          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-champagne bg-white/70 text-maroon transition hover:border-gold disabled:opacity-40"
                          aria-label="One fewer guest"
                        >
                          <Minus className="size-4" aria-hidden="true" />
                        </button>
                        <input
                          id={`${id}-guests`}
                          data-field="guests"
                          name="guests"
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={rsvpSettings.maxGuests}
                          value={values.guests}
                          onChange={(e) => update('guests', e.target.value === '' ? 0 : Math.floor(Number(e.target.value)))}
                          aria-invalid={Boolean(errors.guests)}
                          aria-describedby={`${id}-guests-help${errors.guests ? ` ${id}-guests-error` : ''}`}
                          className="field-input w-24 text-center font-display !text-2xl [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() => update('guests', Math.min(rsvpSettings.maxGuests, Number(values.guests) + 1))}
                          disabled={Number(values.guests) >= rsvpSettings.maxGuests}
                          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-champagne bg-white/70 text-maroon transition hover:border-gold disabled:opacity-40"
                          aria-label="One more guest"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </button>
                        <span id={`${id}-guests-help`} className="text-sm text-brown">
                          including you
                        </span>
                      </div>
                      {errors.guests && (
                        <p id={`${id}-guests-error`} className="field-error">
                          {errors.guests}
                        </p>
                      )}
                    </m.div>
                  )}
                </AnimatePresence>

                {/* Wishes */}
                <div>
                  <label htmlFor={`${id}-message`} className="field-label">
                    Your Wishes for the Couple <span className="font-sans text-[0.65rem] tracking-normal text-brown normal-case">(optional)</span>
                  </label>
                  <textarea
                    id={`${id}-message`}
                    data-field="message"
                    name="message"
                    rows={4}
                    maxLength={rsvpSettings.maxMessageLength}
                    placeholder="Share your blessings, a memory or a few kind words…"
                    value={values.message}
                    onChange={(e) => update('message', e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    className="field-input resize-y leading-relaxed"
                  />
                  <p className="mt-1.5 text-right text-xs text-brown/80" aria-live="polite">
                    {values.message.length}/{rsvpSettings.maxMessageLength}
                  </p>
                  {errors.message && <p className="field-error">{errors.message}</p>}
                </div>

                {/* Honeypot — hidden from people, irresistible to bots */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label htmlFor={`${id}-website`}>Website</label>
                  <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => update('website', e.target.value)} />
                </div>

                {status === 'error' && (
                  <div id={`${id}-error`} role="alert" className="flex items-start gap-3 rounded-2xl border border-[#b0413e]/30 bg-[#b0413e]/[0.06] px-4 py-3 text-sm text-[#8f2f2c]">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <p>{submitError}</p>
                  </div>
                )}

                <div className="pt-1 text-center">
                  <button type="submit" disabled={status === 'submitting'} className="btn btn-primary w-full sm:w-auto sm:min-w-64" aria-busy={status === 'submitting'}>
                    {status === 'submitting' ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send className="size-4" aria-hidden="true" />
                        {status === 'error' ? 'Try Again' : 'Send RSVP'}
                      </>
                    )}
                  </button>
                  {RSVP_DEMO && <DemoNote />}
                </div>
                <LotusMark className="mx-auto h-4 w-7 opacity-70" />
              </m.form>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

function DemoNote() {
  return (
    <p className="mt-4 text-center text-xs text-brown/80">
      Demo mode — responses are saved in this browser only. Set <code className="rounded bg-cream px-1">VITE_RSVP_ENDPOINT</code> to send them to Google Sheets.
    </p>
  );
}
