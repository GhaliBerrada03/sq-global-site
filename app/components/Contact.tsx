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
    <section className="bg-ink px-5 py-[72px] text-paper dark:bg-[#0a1018] sm:px-8 lg:py-[88px]" id="contact">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[1fr_.9fr] items-center gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-10">
        <div className="max-w-[620px]">
          <p className="mb-5 flex items-center gap-3 text-xs font-extrabold uppercase tracking-[.16em] text-sage">
            <span className="h-px w-8 bg-accent" />
            {copy.eyebrow}
          </p>
          <h2 className="mb-6 font-display text-[clamp(3.3rem,5.5vw,6rem)] font-semibold normal-case leading-[.98] tracking-[-.045em] max-[800px]:text-[clamp(3rem,12vw,4.8rem)]">
            {copy.titleFirst}<br />{copy.titleSecond}
          </h2>
          <p className="mb-8 max-w-[520px] text-base leading-relaxed text-white/70">
            {copy.description}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-ink"
              href={`https://wa.me/${internationalPhone(COMPANY.phone[0])}`}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon className="h-[18px] w-[18px] fill-none stroke-current [stroke-width:1.8]" />
              {copy.whatsapp}
            </a>
            <a
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-bold text-white transition-colors hover:border-white hover:bg-white/10"
              href={`tel:+${internationalPhone(COMPANY.phone[0])}`}
            >
              <PhoneIcon className="h-[18px] w-[18px] fill-none stroke-current [stroke-width:1.8]" />
              {copy.call}
            </a>
          </div>
        </div>

        <div className="rounded-[26px] bg-paper p-7 text-ink shadow-[0_24px_70px_rgba(0,0,0,.2)] dark:bg-[#1b293d] dark:text-paper sm:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-ink/10 pb-5 dark:border-white/10">
            <div>
              <p className="mb-1 text-[.68rem] font-extrabold uppercase tracking-[.14em] text-accent">{copy.peopleEyebrow}</p>
              <h3 className="m-0 text-xl font-bold">{copy.cardTitle}</h3>
            </div>
            <span className="rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-ink/70 dark:bg-white/10 dark:text-slate-200">Marrakech</span>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3">
            {["Ismail Seqqaoui", "Soufiane Berrada"].map((name) => (
              <div className="border-l-2 border-accent pl-3" key={name}>
                <p className="mb-0 text-sm font-bold">{name}</p>
                <span className="text-xs text-muted dark:text-slate-300">{copy.manager}</span>
              </div>
            ))}
          </div>

          <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/10 pt-5 dark:border-white/10">
            {COMPANY.phone.map((phone) => (
              <a className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent" key={phone} href={`tel:+${internationalPhone(phone)}`}>
                <PhoneIcon className="h-4 w-4 fill-none stroke-current [stroke-width:1.8]" />
                {phone}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {COMPANY.emails.map((email) => (
              <a
                className="inline-flex min-w-0 items-center gap-2 text-sm text-muted transition-colors hover:text-accent dark:text-slate-300 dark:hover:text-white max-[480px]:text-xs"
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

          <p className="mb-0 mt-5 border-t border-ink/10 pt-4 text-xs leading-relaxed text-muted dark:border-white/10 dark:text-slate-300">{copy.address}</p>
        </div>
      </div>
    </section>
  );
}
