import type { Locale } from "../lib/i18n";

/**
 * Copy for every "reach out" surface: navbar actions, the hero project picker,
 * the contact page, the home call-to-action band and the always-visible
 * quick actions. Kept apart from messages.ts so the contact flow reads as one unit.
 */

type ProjectType = { id: string; label: string };

type ReachCopy = {
  nav: {
    links: { expertise: string; projects: string; process: string; contact: string };
    quote: string;
    call: string;
    whatsapp: string;
    menuTitle: string;
    menuReach: string;
    /** Expertises dropdown: heading, short pitch and the "see all" link. */
    megaTitle: string;
    megaText: string;
    allExpertise: string;
  };
  hero: {
    eyebrow: string;
    /** Three stacked lines, each set in its own type style. */
    titleLines: [string, string, string];
    side: string;
    description: string;
    quote: string;
    reassurance: string;
    watch: string;
    callLabel: string;
    proofs: [string, string][];
    stats: string;
    figures: [string, string][];
    /** Live caption of the 3D building as it assembles. `{n}` is the floor number. */
    scene: {
      label: string;
      rotate: string;
      controls: { left: string; right: string; zoomIn: string; zoomOut: string; reset: string };
      plan: string;
      earthworks: string;
      foundations: string;
      structure: string;
      technical: string;
      fitout: string;
      pool: string;
      garden: string;
      furnish: string;
      delivered: string;
    };
  };
  projectTypes: ProjectType[];
  page: {
    eyebrow: string;
    titleFirst: string;
    titleSecond: string;
    intro: string;
    channelsTitle: string;
    whatsappTitle: string;
    whatsappText: string;
    whatsappAction: string;
    callTitle: string;
    callText: string;
    emailTitle: string;
    emailText: string;
    formEyebrow: string;
    formTitle: string;
    formIntro: string;
    name: string;
    namePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    projectType: string;
    location: string;
    locationPlaceholder: string;
    message: string;
    messagePlaceholder: string;
    sendWhatsapp: string;
    sendEmail: string;
    privacy: string;
    missing: string;
    peopleTitle: string;
    manager: string;
    officeTitle: string;
    address: string;
    directions: string;
    nextTitle: string;
    next: [string, string][];
    emailSubject: string;
    composed: {
      greeting: string;
      name: string;
      phone: string;
      project: string;
      location: string;
      message: string;
    };
  };
  band: {
    eyebrow: string;
    titleFirst: string;
    titleSecond: string;
    text: string;
    quote: string;
    whatsapp: string;
    call: string;
  };
  quick: { call: string; whatsapp: string; quote: string; floating: string; whatsappMessage: string };
};

export const REACH: Record<Locale, ReachCopy> = {
  fr: {
    nav: {
      links: { expertise: "Expertises", projects: "Projets", process: "Méthode", contact: "Contact" },
      quote: "Demander un devis",
      call: "Appeler",
      whatsapp: "WhatsApp",
      menuTitle: "Menu",
      menuReach: "Une question sur votre projet ?",
      megaTitle: "Une seule équipe, tous les corps de métier",
      megaText: "Du terrassement aux finitions, chaque étape est gérée par nos équipes. Un seul devis, un seul interlocuteur.",
      allExpertise: "Toutes nos expertises",
    },
    hero: {
      eyebrow: "Construction · Aménagement · Équipement · Marrakech",
      titleLines: ["Construire,", "aménager,", "équiper."],
      side: "Particuliers, hôtels, restaurants et entreprises. Une seule équipe.",
      description: "Villas, riads, immeubles, locaux professionnels, piscines, cuisines professionnelles : du terrassement aux finitions, une seule équipe mène votre projet, avec un devis clair poste par poste.",
      quote: "Recevoir mon devis",
      reassurance: "Sans engagement",
      watch: "Voir un projet prendre forme",
      callLabel: "Ou appelez",
      proofs: [
        ["Plan 3D avant travaux", "Vous voyez votre projet avant le premier coup de pelle."],
        ["Devis poste par poste", "Un budget clair dès le départ."],
        ["Un seul interlocuteur", "Tous les corps de métier, une équipe."],
      ],
      stats: "projets en images",
      figures: [
        ["5", "Pôles d’expertise"],
        ["1", "Interlocuteur unique"],
      ],
      scene: {
        label: "Maquette 3D d’une villa contemporaine qui se construit étape par étape : plan 3D, terrassement, fondations, gros œuvre, installations techniques, aménagement intérieur et cuisine, piscine, jardins puis mobilier",
        rotate: "Glissez pour tourner autour de la villa",
        controls: { left: "Tourner à gauche", right: "Tourner à droite", zoomIn: "Zoomer", zoomOut: "Dézoomer", reset: "Revoir la construction" },
        plan: "Plan 3D & implantation",
        earthworks: "Terrassement & sous-sol",
        foundations: "Fondations",
        structure: "Gros œuvre · Niveau {n}",
        technical: "Climatisation · Plomberie · Électricité",
        fitout: "Aménagement intérieur & cuisine",
        pool: "Piscine",
        garden: "Jardins & extérieurs",
        furnish: "Mobilier & décoration",
        delivered: "Projet livré, clé en main",
      },
    },
    projectTypes: [
      { id: "villa", label: "Villa" },
      { id: "riad", label: "Riad" },
      { id: "batiment", label: "Immeuble / local pro" },
      { id: "piscine", label: "Piscine" },
      { id: "renovation", label: "Rénovation" },
      { id: "amenagement", label: "Aménagement" },
      { id: "chr", label: "Cuisine pro / CHR" },
      { id: "autre", label: "Autre" },
    ],
    page: {
      eyebrow: "Contact & devis",
      titleFirst: "Parlons de",
      titleSecond: "votre projet.",
      intro: "Le plus simple : un message WhatsApp ou un appel. Vous pouvez aussi remplir le formulaire ci-dessous, il prépare le message pour vous.",
      channelsTitle: "Nous joindre directement",
      whatsappTitle: "WhatsApp",
      whatsappText: "Envoyez un message, des photos ou un plan.",
      whatsappAction: "Ouvrir WhatsApp",
      callTitle: "Téléphone",
      callText: "Appelez l’une de nos lignes.",
      emailTitle: "E-mail",
      emailText: "Pour un dossier ou des documents.",
      formEyebrow: "Demande de devis",
      formTitle: "Décrivez votre projet en une minute.",
      formIntro: "Le formulaire compose le message ; vous l’envoyez par WhatsApp ou par e-mail.",
      name: "Votre nom",
      namePlaceholder: "Prénom et nom",
      phone: "Votre téléphone",
      phonePlaceholder: "06 …",
      projectType: "Type de projet",
      location: "Lieu du projet",
      locationPlaceholder: "Marrakech, quartier…",
      message: "Votre projet",
      messagePlaceholder: "Surface, état actuel, délais souhaités, questions…",
      sendWhatsapp: "Envoyer sur WhatsApp",
      sendEmail: "Envoyer par e-mail",
      privacy: "Rien n’est enregistré sur ce site : le message part depuis votre WhatsApp ou votre messagerie.",
      missing: "Indiquez au moins votre nom et le type de projet ou un message.",
      peopleTitle: "Vos interlocuteurs",
      manager: "Gérant",
      officeTitle: "Notre bureau",
      address: "Bureau N°1 RDC, Ensemble Dar El Hamra 3, Imm. B, Av. Allal El Fassi, Marrakech",
      directions: "Itinéraire",
      nextTitle: "Et ensuite ?",
      next: [
        ["Premier échange", "Nous revenons vers vous pour comprendre votre besoin."],
        ["Visite & étude", "Visite du lieu si nécessaire, puis premières orientations et plan 3D."],
        ["Devis détaillé", "Une estimation claire, poste par poste, avant tout engagement."],
      ],
      emailSubject: "Demande de devis",
      composed: {
        greeting: "Bonjour SQ Global Équipement,",
        name: "Nom",
        phone: "Téléphone",
        project: "Projet",
        location: "Lieu",
        message: "Message",
      },
    },
    band: {
      eyebrow: "Parlons de votre projet",
      titleFirst: "Un projet en tête ?",
      titleSecond: "Écrivez-nous.",
      text: "Villa, riad, local professionnel, cuisine pro ou rénovation : un message suffit pour démarrer. Nous vous recontactons pour en parler, puis préparer une étude et un devis détaillé.",
      quote: "Demander un devis",
      whatsapp: "WhatsApp",
      call: "Appeler",
    },
    quick: {
      call: "Appeler",
      whatsapp: "WhatsApp",
      quote: "Devis",
      floating: "Écrire sur WhatsApp",
      whatsappMessage: "Bonjour SQ Global Équipement, je souhaite parler d’un projet.",
    },
  },
  en: {
    nav: {
      links: { expertise: "Services", projects: "Projects", process: "Process", contact: "Contact" },
      quote: "Request a quote",
      call: "Call",
      whatsapp: "WhatsApp",
      menuTitle: "Menu",
      menuReach: "A question about your project?",
      megaTitle: "One team, every trade",
      megaText: "From earthworks to finishes, every stage is handled by our own crews. One quote, one point of contact.",
      allExpertise: "All our services",
    },
    hero: {
      eyebrow: "Construction · Fit-out · Equipment · Marrakech",
      titleLines: ["Build,", "fit out,", "equip."],
      side: "Homeowners, hotels, restaurants and businesses. One single team.",
      description: "Villas, riads, apartment buildings, commercial spaces, pools and professional kitchens: from earthworks to finishes, one team runs your project, with a clear itemised quote.",
      quote: "Get my quote",
      reassurance: "No commitment",
      watch: "Watch a project take shape",
      callLabel: "Or call",
      proofs: [
        ["3D plan before work starts", "See your project before the first dig."],
        ["Itemised quote", "A clear budget from day one."],
        ["One point of contact", "Every trade, one team."],
      ],
      stats: "projects in pictures",
      figures: [
        ["5", "Areas of expertise"],
        ["1", "Point of contact"],
      ],
      scene: {
        label: "3D model of a contemporary villa assembling step by step: 3D plan, earthworks, foundations, structure, technical installations, interior fit-out and kitchen, pool, gardens and furniture",
        rotate: "Drag to walk around the villa",
        controls: { left: "Turn left", right: "Turn right", zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Replay the build" },
        plan: "3D plan & site layout",
        earthworks: "Earthworks & basement",
        foundations: "Foundations",
        structure: "Structure · Level {n}",
        technical: "HVAC · Plumbing · Electrical",
        fitout: "Interior fit-out & kitchen",
        pool: "Swimming pool",
        garden: "Gardens & landscaping",
        furnish: "Furniture & styling",
        delivered: "Delivered, turnkey",
      },
    },
    projectTypes: [
      { id: "villa", label: "Villa" },
      { id: "riad", label: "Riad" },
      { id: "batiment", label: "Building / commercial" },
      { id: "piscine", label: "Pool" },
      { id: "renovation", label: "Renovation" },
      { id: "amenagement", label: "Interior & exterior" },
      { id: "chr", label: "Commercial kitchen" },
      { id: "autre", label: "Other" },
    ],
    page: {
      eyebrow: "Contact & quotes",
      titleFirst: "Let’s talk about",
      titleSecond: "your project.",
      intro: "The easiest way is a WhatsApp message or a call. You can also fill in the form below and it will write the message for you.",
      channelsTitle: "Reach us directly",
      whatsappTitle: "WhatsApp",
      whatsappText: "Send a message, photos or a plan.",
      whatsappAction: "Open WhatsApp",
      callTitle: "Phone",
      callText: "Call any of our lines.",
      emailTitle: "Email",
      emailText: "For files and documents.",
      formEyebrow: "Quote request",
      formTitle: "Describe your project in a minute.",
      formIntro: "The form writes the message; you send it by WhatsApp or email.",
      name: "Your name",
      namePlaceholder: "First and last name",
      phone: "Your phone",
      phonePlaceholder: "+212 6 …",
      projectType: "Project type",
      location: "Project location",
      locationPlaceholder: "Marrakech, area…",
      message: "Your project",
      messagePlaceholder: "Size, current state, timing, questions…",
      sendWhatsapp: "Send on WhatsApp",
      sendEmail: "Send by email",
      privacy: "Nothing is stored on this site: the message is sent from your own WhatsApp or email app.",
      missing: "Please add at least your name and a project type or a message.",
      peopleTitle: "Your contacts",
      manager: "Managing Director",
      officeTitle: "Our office",
      address: "Office 1, Ground Floor, Dar El Hamra 3 Complex, Building B, Allal El Fassi Avenue, Marrakech",
      directions: "Directions",
      nextTitle: "What happens next?",
      next: [
        ["First conversation", "We get back to you to understand what you need."],
        ["Visit & study", "A site visit if needed, then first directions and a 3D plan."],
        ["Detailed quote", "A clear estimate, item by item, before you commit."],
      ],
      emailSubject: "Quote request",
      composed: {
        greeting: "Hello SQ Global Équipement,",
        name: "Name",
        phone: "Phone",
        project: "Project",
        location: "Location",
        message: "Message",
      },
    },
    band: {
      eyebrow: "Let’s talk about your project",
      titleFirst: "Have a project in mind?",
      titleSecond: "Write to us.",
      text: "Villa, riad, commercial space, professional kitchen or renovation: one message is enough to start. We’ll get back to you to talk it through, then prepare a study and a detailed quote.",
      quote: "Request a quote",
      whatsapp: "WhatsApp",
      call: "Call",
    },
    quick: {
      call: "Call",
      whatsapp: "WhatsApp",
      quote: "Quote",
      floating: "Message us on WhatsApp",
      whatsappMessage: "Hello SQ Global Équipement, I’d like to talk about a project.",
    },
  },
};
