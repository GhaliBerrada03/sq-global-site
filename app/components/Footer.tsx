"use client";

import Link from "next/link";
import Image from "next/image";
import { COMPANY } from "../data/site";
import { MESSAGES } from "../data/messages";
import { REACH } from "../data/reach";
import { MAPS_URL, mailtoUrl, telUrl, whatsappUrl } from "../lib/contact";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";
import { useLanguage } from "./LanguageProvider";

const ICON = "fill-none stroke-current [stroke-width:1.8]";
const HEADING = "mb-4 text-[.66rem] font-bold uppercase tracking-[.2em] text-paper/45";
const LINK = "transition-colors hover:text-accent-soft";

export default function Footer() {
  const { locale, localize } = useLanguage();
  const copy = MESSAGES[locale].footer;
  const reach = REACH[locale];
  const tagline = MESSAGES[locale].hero.tagline;
  const links = [
    { path: "/expertises", label: reach.nav.links.expertise },
    { path: "/projets", label: reach.nav.links.projects },
    { path: "/processus", label: reach.nav.links.process },
    { path: "/contact", label: reach.nav.links.contact },
  ];

  return (
    <footer className="border-t-4 border-accent bg-ink-deep text-paper max-[799px]:pb-[84px]">
      <div className="mx-auto grid max-w-[1500px] grid-cols-[1.3fr_.7fr_1fr_1fr] gap-10 px-[4.5vw] py-16 max-[1023px]:grid-cols-2 max-[800px]:px-5 max-[560px]:grid-cols-2 max-[560px]:gap-x-6 max-[560px]:gap-y-9" data-reveal="up">
        <div className="max-[560px]:col-span-2">
          <Link href={localize("/")} aria-label={copy.homeLabel} className="mb-5 inline-block">
            <Image className="h-10 w-auto" src={COMPANY.mark.onDark.src} width={COMPANY.mark.onDark.width} height={COMPANY.mark.onDark.height} sizes="180px" alt={COMPANY.name} />
          </Link>
          <p className="mb-6 max-w-[320px] font-display text-[1.05rem] italic leading-relaxed text-paper/75">{tagline}</p>
          <Link href={localize("/contact")} className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-[.72rem] font-bold uppercase tracking-[.14em] transition-colors hover:bg-paper hover:text-ink">
            {reach.nav.quote}
          </Link>
        </div>

        <nav aria-label={MESSAGES[locale].nav.mainLabel}>
          <p className={HEADING}>{locale === "fr" ? "Navigation" : "Pages"}</p>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[.92rem]">
            {links.map(({ path, label }) => (
              <li key={path}><Link className={LINK} href={localize(path)}>{label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="max-[560px]:order-last max-[560px]:col-span-2">
          <p className={HEADING}>{reach.page.channelsTitle}</p>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[.92rem]">
            <li>
              <a className={`inline-flex items-center gap-2.5 ${LINK}`} href={whatsappUrl(reach.quick.whatsappMessage)} target="_blank" rel="noreferrer">
                <WhatsAppIcon className={`h-4 w-4 text-[#4fd18b] ${ICON}`} /> WhatsApp
              </a>
            </li>
            {COMPANY.phone.map((phone) => (
              <li key={phone}>
                <a className={`inline-flex items-center gap-2.5 tabular-nums ${LINK}`} href={telUrl(phone)}>
                  <PhoneIcon className={`h-4 w-4 text-accent-soft ${ICON}`} /> {phone}
                </a>
              </li>
            ))}
            {COMPANY.emails.map((email) => (
              <li key={email}>
                <a className={`inline-flex items-center gap-2.5 break-all ${LINK}`} href={mailtoUrl(reach.page.emailSubject, undefined, email)}>
                  <MailIcon className={`h-4 w-4 shrink-0 text-accent-soft ${ICON}`} /> {email}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className={HEADING}>{reach.page.officeTitle}</p>
          <p className="mb-3 flex gap-2.5 text-[.92rem] leading-relaxed text-paper/80">
            <PinIcon className={`mt-0.5 h-4 w-4 shrink-0 text-accent-soft ${ICON}`} />
            {reach.page.address}
          </p>
          <a className="text-[.72rem] font-bold uppercase tracking-[.16em] text-accent-soft transition-colors hover:text-paper" href={MAPS_URL} target="_blank" rel="noreferrer">
            {reach.page.directions} →
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-[4.5vw] py-5 text-[.7rem] font-bold uppercase tracking-[.16em] text-paper/45 max-[800px]:px-5">
          <span>© {new Date().getFullYear()} {COMPANY.name} · {COMPANY.location}</span>
          <a className={LINK} href="#top">{copy.backToTop}</a>
        </div>
      </div>
    </footer>
  );
}
