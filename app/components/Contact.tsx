"use client";

import { COMPANY } from "../data/site";
import { internationalPhone } from "../lib/format";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "./Icons";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

export default function Contact() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].contact;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-ink via-ink-deep to-accent-deep px-5 py-28 text-paper sm:px-8 lg:py-32 max-[800px]:py-20" id="contact">
      <span className="pointer-events-none absolute -right-8 top-6 select-none font-display text-[16rem] italic leading-none text-paper/[.05] max-[800px]:text-[9rem]" aria-hidden="true" data-parallax="-0.05">
        SQ
      </span>
      <div className="relative mx-auto grid max-w-[1500px] grid-cols-[1fr_.85fr] items-center gap-16 px-[1vw] max-[900px]:grid-cols-1 max-[900px]:gap-12">
        <div className="max-w-[640px]" data-reveal="up">
          <p className="mb-6 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent-soft">
            <span className="h-[2px] w-12 bg-accent-soft" aria-hidden="true" data-reveal="rule" data-reveal-delay="150" />
            {copy.eyebrow}
          </p>
          <h2 className="mb-7 font-display text-[clamp(3.1rem,5.8vw,6rem)] font-normal leading-[1.03]">
            {copy.titleFirst}
            <span className="block italic text-accent-soft">{copy.titleSecond}</span>
          </h2>
          <p className="mb-10 max-w-[520px] text-base leading-[1.75] text-paper/75">
            {copy.description}
          </p>
          <div className="flex flex-wrap gap-3 max-[480px]:flex-col">
            <a
              className="inline-flex min-h-[54px] items-center justify-center gap-2.5 bg-accent px-7 text-[.8rem] font-bold uppercase tracking-[.14em] text-paper transition-colors hover:bg-paper hover:text-ink"
              href={`https://wa.me/${internationalPhone(COMPANY.phone[0])}`}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon className="h-[18px] w-[18px] fill-none stroke-current [stroke-width:1.8]" />
              {copy.whatsapp}
            </a>
            <a
              className="inline-flex min-h-[54px] items-center justify-center gap-2.5 border border-paper/50 px-7 text-[.8rem] font-bold uppercase tracking-[.14em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
              href={`tel:+${internationalPhone(COMPANY.phone[0])}`}
            >
              <PhoneIcon className="h-[18px] w-[18px] fill-none stroke-current [stroke-width:1.8]" />
              {copy.call}
            </a>
          </div>
        </div>

        <div className="border-t-4 border-accent bg-paper p-8 text-ink shadow-[0_30px_80px_rgba(0,0,0,.35)] dark:bg-[#16233a] dark:text-paper sm:p-10" data-reveal="right" data-reveal-delay="150">
          <div className="mb-7 flex items-start justify-between gap-4 border-b border-line pb-6 dark:border-white/12">
            <div>
              <p className="mb-1.5 text-[.68rem] font-bold uppercase tracking-[.2em] text-accent dark:text-accent-soft">{copy.peopleEyebrow}</p>
              <h3 className="m-0 font-display text-[1.7rem] font-normal italic">{copy.cardTitle}</h3>
            </div>
            <span className="border border-ink/25 px-3 py-1.5 text-[.68rem] font-bold uppercase tracking-[.16em] dark:border-white/30">Marrakech</span>
          </div>

          <div className="mb-7 grid grid-cols-2 gap-5 max-[420px]:grid-cols-1">
            {["Ismail Seqqaoui", "Soufiane Berrada"].map((name) => (
              <div className="border-l-2 border-accent pl-4" key={name}>
                <p className="mb-0.5 font-display text-[1.15rem] leading-snug">{name}</p>
                <span className="text-[.7rem] font-bold uppercase tracking-[.16em] text-muted dark:text-paper/60">{copy.manager}</span>
              </div>
            ))}
          </div>

          <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-line pt-6 dark:border-white/12">
            {COMPANY.phone.map((phone) => (
              <a className="inline-flex items-center gap-2 text-[.95rem] font-bold tracking-wide transition-colors hover:text-accent dark:hover:text-accent-soft" key={phone} href={`tel:+${internationalPhone(phone)}`}>
                <PhoneIcon className="h-4 w-4 fill-none stroke-current [stroke-width:1.8]" />
                {phone}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            {COMPANY.emails.map((email) => (
              <a
                className="inline-flex min-w-0 items-center gap-2 text-sm text-muted transition-colors hover:text-accent dark:text-paper/70 dark:hover:text-accent-soft max-[480px]:text-xs"
                key={email}
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(copy.emailSubject)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MailIcon className="h-4 w-4 shrink-0 fill-none stroke-current [stroke-width:1.8]" />
                <span className="break-all">{email}</span>
              </a>
            ))}
          </div>

          <p className="mb-0 mt-6 border-t border-line pt-5 font-display text-[.98rem] italic leading-relaxed text-muted dark:border-white/12 dark:text-paper/65">{copy.address}</p>
        </div>
      </div>
    </section>
  );
}
