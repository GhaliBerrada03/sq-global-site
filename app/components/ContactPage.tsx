"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon, ArrowIcon } from "./Icons";
import { COMPANY } from "../data/site";
import { REACH } from "../data/reach";
import { MAPS_URL, mailtoUrl, telUrl, whatsappUrl } from "../lib/contact";
import { useLanguage } from "./LanguageProvider";

const ICON = "fill-none stroke-current [stroke-width:1.8]";
const PEOPLE = ["Ismail Seqqaoui", "Soufiane Berrada"];
const FIELD =
  "w-full rounded-xl border border-line bg-white/70 px-4 py-3.5 text-base text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:bg-white dark:border-white/15 dark:bg-white/[.04] dark:text-paper dark:placeholder:text-paper/35 dark:focus:border-accent-soft";
const LABEL = "mb-2 block text-[.68rem] font-bold uppercase tracking-[.18em] text-ink/70 dark:text-paper/65";

/**
 * Contact page built to make reaching out effortless: one-tap channels first,
 * then a short form that only *composes* a message and hands it to WhatsApp or
 * the visitor's mail app (no backend, nothing stored).
 */
export default function ContactPage() {
  const { locale } = useLanguage();
  const copy = REACH[locale].page;
  const types = REACH[locale].projectTypes;
  const [form, setForm] = useState({ name: "", phone: "", type: "", location: "", message: "" });
  const [error, setError] = useState("");

  const update = (field: keyof typeof form) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const compose = () => {
    const colon = locale === "fr" ? " : " : ": ";
    const type = types.find((item) => item.id === form.type)?.label ?? "";
    const message = form.message.trim();
    const details: [string, string][] = [
      [copy.composed.name, form.name.trim()],
      [copy.composed.phone, form.phone.trim()],
      [copy.composed.project, type],
      [copy.composed.location, form.location.trim()],
    ];
    return [
      copy.composed.greeting,
      "",
      ...details.filter(([, value]) => value).map(([label, value]) => `${label}${colon}${value}`),
      ...(message ? ["", `${copy.composed.message}${colon.trimEnd()}`, message] : []),
    ].join("\n");
  };

  const valid = () => {
    if (!form.name.trim() || (!form.type && !form.message.trim())) {
      setError(copy.missing);
      return false;
    }
    return true;
  };

  const sendWhatsapp = (event: FormEvent) => {
    event.preventDefault();
    if (!valid()) return;
    window.open(whatsappUrl(compose()), "_blank", "noopener");
  };

  const sendEmail = () => {
    if (!valid()) return;
    window.location.href = mailtoUrl(`${copy.emailSubject}, ${form.name.trim()}`, compose());
  };

  return (
    <>
      {/* Intro + direct channels */}
      <section className="blueprint relative overflow-hidden bg-ink-deep px-[4.5vw] pb-20 pt-[150px] text-paper max-[800px]:px-5 max-[800px]:pb-14 max-[800px]:pt-[118px]">
        <div className="pointer-events-none absolute -right-32 top-10 h-[460px] w-[460px] rounded-full bg-accent/30 blur-[140px]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1500px] grid-cols-[1fr_1.05fr] gap-16 max-[1023px]:grid-cols-1 max-[1023px]:gap-10">
          <div data-reveal="up">
            <p className="mb-6 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent-soft">
              {copy.eyebrow}
            </p>
            <h1 className="mb-6 font-display text-[clamp(3rem,6vw,6.2rem)] font-normal leading-[1] tracking-[-.01em]">
              {copy.titleFirst}
              <span className="block italic text-accent-soft">{copy.titleSecond}</span>
            </h1>
            <p className="mb-10 max-w-[520px] text-[1.05rem] leading-[1.75] text-paper/75">{copy.intro}</p>

            <h2 className="mb-4 text-[.68rem] font-bold uppercase tracking-[.2em] text-paper/55">{copy.peopleTitle}</h2>
            <div className="mb-8 grid max-w-[520px] grid-cols-2 gap-5 max-[420px]:grid-cols-1">
              {PEOPLE.map((name) => (
                <div key={name} className="border-l-2 border-accent-soft pl-4">
                  <p className="m-0 font-display text-[1.2rem] leading-snug">{name}</p>
                  <span className="text-[.68rem] font-bold uppercase tracking-[.16em] text-paper/55">{copy.manager}</span>
                </div>
              ))}
            </div>

            <h2 className="mb-3 text-[.68rem] font-bold uppercase tracking-[.2em] text-paper/55">{copy.officeTitle}</h2>
            <p className="mb-4 flex max-w-[460px] gap-3 font-display text-[1.02rem] italic leading-relaxed text-paper/80">
              <PinIcon className={`mt-1 h-5 w-5 shrink-0 text-accent-soft ${ICON}`} />
              {copy.address}
            </p>
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-b border-accent-soft pb-1 text-[.72rem] font-bold uppercase tracking-[.16em] text-accent-soft transition-colors hover:text-paper">
              {copy.directions} <ArrowIcon size={14} />
            </a>
          </div>

          <div className="flex flex-col gap-4" aria-label={copy.channelsTitle}>
            <h2 className="sr-only">{copy.channelsTitle}</h2>
            <a
              href={whatsappUrl(REACH[locale].quick.whatsappMessage)}
              target="_blank"
              rel="noreferrer"
              data-reveal="right"
              className="group relative flex items-center gap-6 overflow-hidden rounded-[22px] bg-[#1f8f4e] p-8 text-white shadow-[0_30px_70px_rgba(0,0,0,.35)] transition-transform hover:-translate-y-1 max-[480px]:gap-4 max-[480px]:p-6"
            >
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white/15 max-[480px]:h-12 max-[480px]:w-12">
                <WhatsAppIcon className={`h-8 w-8 max-[480px]:h-6 max-[480px]:w-6 ${ICON}`} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[1.8rem] leading-tight max-[480px]:text-[1.4rem]">{copy.whatsappTitle}</span>
                <span className="block text-sm text-white/80">{copy.whatsappText}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 text-[.72rem] font-bold uppercase tracking-[.14em] max-[640px]:hidden">
                {copy.whatsappAction} <ArrowIcon size={14} />
              </span>
            </a>

            <div className="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
              <div className="rounded-[22px] border border-white/12 bg-white/[.04] p-6" data-reveal="up" data-reveal-delay="100">
                <PhoneIcon className={`mb-4 h-6 w-6 text-accent-soft ${ICON}`} />
                <h3 className="mb-1 font-display text-[1.4rem] font-normal">{copy.callTitle}</h3>
                <p className="mb-4 text-sm text-paper/60">{copy.callText}</p>
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {COMPANY.phone.map((phone) => (
                    <li key={phone}>
                      <a href={telUrl(phone)} className="flex min-h-11 items-center justify-between border-b border-white/10 font-display text-[1.15rem] tabular-nums transition-colors hover:text-accent-soft">
                        {phone} <ArrowIcon size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[22px] border border-white/12 bg-white/[.04] p-6" data-reveal="up" data-reveal-delay="180">
                <MailIcon className={`mb-4 h-6 w-6 text-accent-soft ${ICON}`} />
                <h3 className="mb-1 font-display text-[1.4rem] font-normal">{copy.emailTitle}</h3>
                <p className="mb-4 text-sm text-paper/60">{copy.emailText}</p>
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {COMPANY.emails.map((email) => (
                    <li key={email}>
                      <a href={mailtoUrl(copy.emailSubject, undefined, email)} className="flex min-h-11 items-center justify-between gap-2 border-b border-white/10 text-[.88rem] transition-colors hover:text-accent-soft">
                        <span className="break-all">{email}</span> <ArrowIcon size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quote request form + what happens next */}
      <section className="px-[4.5vw] py-24 text-ink dark:text-paper max-[800px]:px-5 max-[800px]:py-16" id="devis">
        <div className="mx-auto grid max-w-[1500px] grid-cols-[1.4fr_.8fr] gap-16 max-[1023px]:grid-cols-1 max-[1023px]:gap-12">
          <form onSubmit={sendWhatsapp} noValidate data-reveal="up" className="overflow-hidden rounded-[26px] border-t-4 border-accent bg-paper p-10 shadow-[0_30px_80px_rgba(0,0,0,.12)] dark:bg-[#1b1b1b] max-[640px]:p-6">
            <p className="mb-3 text-[.7rem] font-bold uppercase tracking-[.2em] text-accent dark:text-accent-soft">{copy.formEyebrow}</p>
            <h2 className="mb-2 font-display text-[clamp(1.8rem,3vw,2.6rem)] font-normal leading-tight">{copy.formTitle}</h2>
            <p className="mb-8 text-sm text-muted dark:text-paper/60">{copy.formIntro}</p>

            <fieldset className="mb-6 border-0 p-0">
              <legend className={LABEL}>{copy.projectType}</legend>
              <div className="flex flex-wrap gap-2">
                {types.map((type) => (
                  <label key={type.id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={type.id}
                      checked={form.type === type.id}
                      onChange={(event) => update("type")(event.target.value)}
                      className="peer sr-only"
                    />
                    <span className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-[.76rem] font-bold uppercase tracking-[.1em] transition-colors hover:border-accent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent dark:border-white/20 dark:hover:border-accent-soft">
                      {type.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mb-5 grid grid-cols-2 gap-5 max-[640px]:grid-cols-1">
              <div>
                <label htmlFor="c-name" className={LABEL}>{copy.name} *</label>
                <input id="c-name" className={FIELD} value={form.name} onChange={(event) => update("name")(event.target.value)} placeholder={copy.namePlaceholder} autoComplete="name" required />
              </div>
              <div>
                <label htmlFor="c-phone" className={LABEL}>{copy.phone}</label>
                <input id="c-phone" className={FIELD} value={form.phone} onChange={(event) => update("phone")(event.target.value)} placeholder={copy.phonePlaceholder} autoComplete="tel" type="tel" inputMode="tel" />
              </div>
            </div>
            <div className="mb-5">
              <label htmlFor="c-location" className={LABEL}>{copy.location}</label>
              <input id="c-location" className={FIELD} value={form.location} onChange={(event) => update("location")(event.target.value)} placeholder={copy.locationPlaceholder} />
            </div>
            <div className="mb-6">
              <label htmlFor="c-message" className={LABEL}>{copy.message}</label>
              <textarea id="c-message" rows={5} className={`${FIELD} resize-y`} value={form.message} onChange={(event) => update("message")(event.target.value)} placeholder={copy.messagePlaceholder} />
            </div>

            <p className="mb-4 min-h-[1.25rem] text-sm font-semibold text-accent dark:text-accent-soft" role="alert" aria-live="assertive">{error}</p>
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2.5 rounded-full bg-[#1f8f4e] px-7 text-[.8rem] font-bold uppercase tracking-[.14em] text-white transition-colors hover:bg-[#187540]">
                <WhatsAppIcon className={`h-5 w-5 ${ICON}`} /> {copy.sendWhatsapp}
              </button>
              <button type="button" onClick={sendEmail} className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2.5 rounded-full border border-ink/30 px-7 text-[.8rem] font-bold uppercase tracking-[.14em] transition-colors hover:border-accent hover:text-accent dark:border-white/30 dark:hover:border-accent-soft dark:hover:text-accent-soft">
                <MailIcon className={`h-5 w-5 ${ICON}`} /> {copy.sendEmail}
              </button>
            </div>
            <p className="mb-0 mt-5 text-xs leading-relaxed text-muted dark:text-paper/50">{copy.privacy}</p>
          </form>

          <aside data-reveal="up" data-reveal-delay="120">
            <h2 className="mb-8 font-display text-[clamp(1.8rem,2.6vw,2.4rem)] font-normal italic">{copy.nextTitle}</h2>
            <ol className="relative m-0 list-none p-0">
              <span className="absolute bottom-6 left-[21px] top-6 w-[2px] bg-accent/40" aria-hidden="true" />
              {copy.next.map(([title, text], index) => (
                <li key={title} className="relative flex gap-5 pb-9 last:pb-0">
                  <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-accent bg-paper font-display italic text-accent dark:bg-ink-deep dark:text-accent-soft">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="mb-1.5 text-[.88rem] font-extrabold uppercase tracking-[.12em]">{title}</h3>
                    <p className="m-0 text-[.95rem] leading-relaxed text-muted dark:text-paper/65">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
    </>
  );
}
