import { activeSide } from '../config/side';
import { copy, families, type FamilySide } from '../config/wedding';
import { LotusMark } from './art/Ornaments';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

/** Section 3b — family blessings, set like the inside page of a printed card. */
export function FamilyDetails() {
  return (
    <section id="family" aria-labelledby="family-title" className="section pt-10 sm:pt-16">
      <SectionHeading id="family-title" eyebrow={copy.families.eyebrow} title={copy.families.heading} />
      <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:mt-14 md:grid-cols-2 md:gap-8">
        {/* In this invitation's order: the bride's family first on the bride's. */}
        {activeSide.order.map((partner, index) => (
          <Reveal key={partner} delay={index * 0.12}>
            <FamilyCard side={families[partner]} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FamilyCard({ side }: { side: FamilySide }) {
  // `relations` are written parents first; the groom's invitation lists the elders first.
  const relations = activeSide.familyOrder === 'eldersFirst' ? [...side.relations].reverse() : side.relations;
  return (
    <article className="relative flex h-full flex-col items-center rounded-t-[160px] rounded-b-[22px] border border-gold/45 bg-[#fffaf1]/80 px-6 pt-14 pb-10 text-center shadow-[0_30px_60px_-40px_rgba(61,43,31,.5)] sm:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-[6px] rounded-t-[154px] rounded-b-[17px] border border-champagne/60" />
      <LotusMark className="h-5 w-8" />
      <h3 className="mt-3 eyebrow">{side.title}</h3>
      <p className="mt-3 font-display text-[clamp(1.9rem,7*var(--vw),2.4rem)] leading-tight font-medium text-maroon">{side.person}</p>
      <div className="hairline mx-auto mt-5 w-24" />
      <dl className="mt-2 flex flex-1 flex-col justify-center gap-5">
        {relations.map((relation) => (
          <div key={relation.label} className="pt-4">
            <dt className="font-display text-base text-gold-deep italic sm:text-lg">{relation.label}</dt>
            <dd className="mt-1 font-display text-[1.28rem] leading-snug text-ink sm:text-[1.4rem]">
              {relation.names.map((name, index) => (
                <span key={name} className="block">
                  {index > 0 && <span className="my-0.5 block font-script text-xl leading-none text-gold">&amp;</span>}
                  {name}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
