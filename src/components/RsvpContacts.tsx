import { MessageCircle, Phone } from 'lucide-react';
import { Fragment } from 'react';
import { activeSide } from '../config/side';
import { copy, type BlessingFamily, type RsvpContact } from '../config/wedding';
import { CornerFlourish, Divider, LotusMark, Mandala } from './art/Ornaments';
import { Reveal } from './ui/Reveal';

/** "99288 00354" → "919928800354": Indian numbers get the +91 country code. */
function internationalDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

/**
 * Section 8b — the RSVP page, set like the last page of a printed card:
 * who to reply to, the families sending their blessings, and who to call.
 * Each invitation has its own (see `invitationSides` in config/wedding.ts);
 * the section stays hidden until that side's details are filled in.
 */
export function RsvpContacts() {
  const card = activeSide.rsvpCard;
  if (!card) return null;

  return (
    <section id="rsvp-contacts" aria-labelledby="rsvp-contacts-title" className="section !pt-6">
      <Reveal className="mx-auto max-w-xl">
        <article className="relative overflow-hidden rounded-t-[160px] rounded-b-[26px] border border-gold/45 bg-[#fffaf1]/85 px-6 pt-14 pb-10 text-center shadow-[0_30px_60px_-40px_rgba(61,43,31,.5)] sm:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-[6px] rounded-t-[154px] rounded-b-[21px] border border-champagne/60" />
          <Mandala className="pointer-events-none absolute -top-24 left-1/2 w-[22rem] -translate-x-1/2 opacity-[0.08]" />
          <CornerFlourish className="pointer-events-none absolute bottom-2 left-2 w-12 -scale-y-100 opacity-50" />
          <CornerFlourish className="pointer-events-none absolute right-2 bottom-2 w-12 -scale-100 opacity-50" />

          <div className="relative">
            <LotusMark className="mx-auto h-5 w-8" />
            <h2 id="rsvp-contacts-title" className="mt-3 font-cinzel text-[1.55rem] font-medium tracking-[0.28em] text-maroon">
              {copy.rsvpCard.heading}
            </h2>
            <Divider className="mx-auto mt-3 h-5 w-36" />

            <ul className="mt-4 space-y-1">
              {card.names.map((name) => (
                <li key={name} className="font-display text-[clamp(1.9rem,7*var(--vw),2.4rem)] leading-tight font-medium text-maroon">
                  {name}
                </li>
              ))}
            </ul>

            <div className="hairline mx-auto mt-8 w-32" />
            <p className="mt-6 font-display text-lg text-gold-deep italic">{copy.rsvpCard.blessings}</p>
            <ul className="mt-4 space-y-5">
              {card.blessings.map((family, index) => (
                <li key={family.name ?? index}>
                  {index > 0 && <span aria-hidden="true" className="mx-auto mb-5 block size-1.5 rotate-45 bg-gold/70" />}
                  <Family family={family} />
                </li>
              ))}
            </ul>

            {card.contacts.length > 0 && (
              <>
                <div className="hairline mx-auto mt-9 w-32" />
                <p className="mt-6 font-display text-lg text-gold-deep italic">{copy.rsvpCard.contacts}</p>
                <ul className="mt-5 space-y-3.5">
                  {card.contacts.map((contact) => (
                    <li key={contact.name}>
                      <Contact contact={contact} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </article>
      </Reveal>
    </section>
  );
}

function Family({ family }: { family: BlessingFamily }) {
  const relation = family.relation && (
    <p className="font-cinzel text-[0.68rem] font-semibold tracking-[0.3em] text-gold-deep uppercase">{family.relation}</p>
  );

  // A family named member by member: label on top, the names, then "& All Dhing Family" (left out when it has no name).
  if (family.members?.length) {
    return (
      <>
        {relation}
        <ul className={`${family.inline ? 'flex flex-wrap justify-center gap-x-4 gap-y-1' : 'space-y-1'} ${relation ? 'mt-3' : ''}`}>
          {family.members.map((member) => (
            <li key={member} className="font-display text-[1.2rem] leading-snug text-ink">
              {/* On a narrow phone a couple wraps at the "&", never inside a name. */}
              {member.split(' & ').map((person, i) => (
                <Fragment key={person}>
                  {i > 0 && ' & '}
                  <span className="whitespace-nowrap">{person}</span>
                </Fragment>
              ))}
            </li>
          ))}
        </ul>
        {family.name && <p className="mt-3 font-display text-[1.5rem] leading-snug font-medium text-maroon">{copy.rsvpCard.allOf(family.name)}</p>}
        {family.place && <p className="mt-1 font-display text-[1.15rem] text-brown italic">({family.place})</p>}
      </>
    );
  }

  return (
    <>
      <p className="font-display text-[1.5rem] leading-snug font-medium text-ink">{family.name}</p>
      {family.relation && <p className="mt-0.5 font-cinzel text-[0.68rem] font-semibold tracking-[0.3em] text-gold-deep uppercase">{family.relation}</p>}
      {family.place && <p className="mt-1 font-display text-[1.15rem] text-brown italic">({family.place})</p>}
    </>
  );
}

function Contact({ contact }: { contact: RsvpContact }) {
  const digits = internationalDigits(contact.phone);
  return (
    <div className="rounded-[20px] border border-champagne/80 bg-white/55 px-4 py-4">
      <p className="font-display text-[1.45rem] leading-tight font-medium text-maroon">{contact.name}</p>
      <a href={`tel:+${digits}`} className="mt-0.5 inline-block font-cinzel text-[0.95rem] tracking-[0.14em] text-ink tabular-nums">
        {contact.phone}
      </a>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <a href={`tel:+${digits}`} aria-label={`Call ${contact.name}`} className="btn btn-primary !min-h-11 !gap-2 !px-3 !text-[0.68rem]">
          <Phone className="size-4" aria-hidden="true" />
          Call
        </a>
        <a
          href={`https://wa.me/${digits}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Message ${contact.name} on WhatsApp`}
          className="btn btn-outline !min-h-11 !gap-2 !px-3 !text-[0.68rem]"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
