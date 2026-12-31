import type { Locale } from "../lib/i18n";

type Localized = Record<Locale, string>;

type SiteImage = {
  src: string;
  width: number;
  height: number;
};

export const COMPANY = {
  name: "SQ Global Équipement",
  location: "Marrakech",
  phone: ["06 61 21 14 20", "06 60 14 41 00", "06 61 42 69 10"],
  emails: ["seqqaoui.ismail@gmail.com", "bersouf69@gmail.com"],
  address: "Bureau N°1 RDC, Ensemble Dar El Hamra 3, Imm. B, Av. Allal El Fassi, Marrakech",
  logo: { src: "/images/logo-transparent.png", width: 703, height: 243 } satisfies SiteImage,
  /** Cleaned, tagline-free marks (no halo): navy/burgundy for light grounds, ivory/rose for dark. */
  mark: {
    onLight: { src: "/images/logo-mark-dark.png", width: 661, height: 150 } satisfies SiteImage,
    onDark: { src: "/images/logo-mark-light.png", width: 661, height: 150 } satisfies SiteImage,
  },
};

/** Social sharing image (generated from the hero photo, 1200×630). */
export const OG_IMAGE = { src: "/images/og-cover.jpg", width: 1200, height: 630 } satisfies SiteImage;


type Expertise = {
  id: string;
  image: SiteImage;
  title: Localized;
  description: Localized;
};

export const EXPERTISES: Expertise[] = [
  {
    id: "terrassement",
    image: { src: "/images/pole-1-presentation.webp", width: 1000, height: 686 },
    title: { fr: "Sous-sol & terrassement", en: "Basements & earthworks" },
    description: {
      fr: "Creusement de sous-sol, terrassement général, fouilles, démolition et évacuation des gravats.",
      en: "Basement excavation, site preparation, trenching, demolition and debris removal.",
    },
  },
  {
    id: "construction",
    image: { src: "/images/pole-2-presentation.webp", width: 1000, height: 672 },
    title: { fr: "Construction de bâtiments", en: "Building construction" },
    description: {
      fr: "Gros œuvre, fondations, villas, immeubles, riads, locaux professionnels, bâtiments industriels et piscines.",
      en: "Structural work, foundations, villas, apartment buildings, riads, commercial spaces, industrial buildings and pools.",
    },
  },
  {
    id: "amenagement",
    image: { src: "/images/pole-3-presentation.webp", width: 1000, height: 669 },
    title: { fr: "Aménagement intérieur & extérieur", en: "Interior & exterior design" },
    description: {
      fr: "Plans 3D, peinture, enduits, micro-ciment, plafonds, boiseries, revêtements et jardins.",
      en: "3D plans, painting, plaster, microcement, ceilings, woodwork, finishes and landscaping.",
    },
  },
  {
    id: "chr",
    image: { src: "/images/pole-4-presentation.webp", width: 1000, height: 668 },
    title: { fr: "Équipements CHR", en: "Commercial kitchen equipment" },
    description: {
      fr: "Cuisines professionnelles, chambres froides, inox sur mesure, installation et mise en service.",
      en: "Professional kitchens, cold rooms, custom stainless steel, installation and commissioning.",
    },
  },
  {
    id: "installations",
    image: { src: "/images/piscine-technique.webp", width: 960, height: 1280 },
    title: { fr: "Installations techniques", en: "Technical installations" },
    description: {
      fr: "Climatisation, plomberie, électricité, gaz et extraction pour tous types de projets.",
      en: "Air conditioning, plumbing, electrical, gas and extraction systems for projects of every kind.",
    },
  },
];

export type ProjectCategory = "realizations" | "works" | "concepts";

export type Project = {
  /** Also the image file name in /public/images (without .webp). */
  id: string;
  category: ProjectCategory;
  width: number;
  height: number;
  title: Localized;
  /** Kind of work shown on the card, so the range (kitchens, riads, pools...) is visible at a glance. */
  service: Localized;
};

export const PROJECTS: Project[] = [
  { id: "villa-piscine-verte", category: "realizations", width: 960, height: 1280, title: { fr: "Villa contemporaine & piscine", en: "Contemporary villa & pool" }, service: { fr: "Villa & piscine", en: "Villa & pool" } },
  { id: "cuisine", category: "realizations", width: 960, height: 1280, title: { fr: "Cuisine professionnelle", en: "Professional kitchen" }, service: { fr: "Cuisine pro", en: "Pro kitchen" } },
  { id: "riad-piscine", category: "realizations", width: 960, height: 1280, title: { fr: "Riad avec piscine", en: "Riad with pool" }, service: { fr: "Riad", en: "Riad" } },
  { id: "camp-desert", category: "works", width: 1280, height: 960, title: { fr: "Bassins & tentes", en: "Pools & desert tents" }, service: { fr: "Hôtellerie", en: "Hospitality" } },
  { id: "coffrage", category: "works", width: 1208, height: 1600, title: { fr: "Coffrage de dalle", en: "Slab formwork" }, service: { fr: "Gros œuvre", en: "Structure" } },
  { id: "villa-piscine-jardin", category: "realizations", width: 960, height: 1280, title: { fr: "Piscine paysagée", en: "Landscaped pool" }, service: { fr: "Piscine", en: "Pool" } },
  { id: "riad-galerie", category: "realizations", width: 960, height: 1280, title: { fr: "Galerie de riad", en: "Riad gallery" }, service: { fr: "Riad", en: "Riad" } },
  { id: "riad-patio", category: "works", width: 960, height: 1280, title: { fr: "Patio de riad", en: "Riad courtyard" }, service: { fr: "Riad", en: "Riad" } },
  { id: "riad-facade", category: "works", width: 960, height: 1280, title: { fr: "Façade sur patio", en: "Courtyard facade" }, service: { fr: "Riad", en: "Riad" } },
  { id: "villa-structure", category: "works", width: 1280, height: 720, title: { fr: "Structure de villa", en: "Villa structure" }, service: { fr: "Gros œuvre", en: "Structure" } },
  { id: "villa-murs", category: "works", width: 1280, height: 720, title: { fr: "Élévation des murs", en: "Wall construction" }, service: { fr: "Gros œuvre", en: "Structure" } },
  { id: "gros-oeuvre-maison", category: "works", width: 1280, height: 960, title: { fr: "Gros œuvre", en: "Structural works" }, service: { fr: "Gros œuvre", en: "Structure" } },
  { id: "piscine-revetement", category: "works", width: 960, height: 1280, title: { fr: "Pose du revêtement", en: "Pool tiling" }, service: { fr: "Piscine", en: "Pool" } },
  { id: "piscine-technique", category: "works", width: 960, height: 1280, title: { fr: "Réseaux de piscine", en: "Pool systems" }, service: { fr: "Piscine", en: "Pool" } },
  { id: "piscine-demolition", category: "works", width: 960, height: 1280, title: { fr: "Démolition de piscine", en: "Pool demolition" }, service: { fr: "Démolition", en: "Demolition" } },
  { id: "extension-toit", category: "concepts", width: 1179, height: 820, title: { fr: "Extension en toiture", en: "Rooftop extension" }, service: { fr: "Extension", en: "Extension" } },
  { id: "plan-3d", category: "concepts", width: 800, height: 571, title: { fr: "Plan 3D de villa", en: "3D villa concept" }, service: { fr: "Plan 3D", en: "3D plan" } },
];

type JourneyStep = {
  image: SiteImage;
  title: Localized;
  description: Localized;
};

/** Featured villa, from bare plot to handover. */
export const JOURNEY: JourneyStep[] = [
  {
    image: { src: "/images/featured-villa-01.webp", width: 960, height: 1280 },
    title: { fr: "Préparation du terrain", en: "Site preparation" },
    description: {
      fr: "Le terrain est préparé pour accueillir les fondations et les futurs espaces extérieurs.",
      en: "The site is prepared for the foundations and the outdoor spaces to come.",
    },
  },
  {
    image: { src: "/images/featured-villa-02.webp", width: 960, height: 1280 },
    title: { fr: "Fondations & structure", en: "Foundations & structure" },
    description: {
      fr: "Les premières structures sont mises en place pour donner au projet une base solide.",
      en: "The first structural elements establish a strong base for the project.",
    },
  },
  {
    image: { src: "/images/featured-villa-03.webp", width: 1280, height: 720 },
    title: { fr: "Élévation des murs", en: "Wall construction" },
    description: {
      fr: "Les murs prennent forme et dessinent progressivement les volumes de la villa.",
      en: "The walls rise and begin to define the villa’s spaces.",
    },
  },
  {
    image: { src: "/images/featured-villa-04.webp", width: 1280, height: 720 },
    title: { fr: "Gros œuvre", en: "Structural work" },
    description: {
      fr: "Le gros œuvre avance et révèle l’organisation des espaces.",
      en: "Structural work advances and reveals the layout of the building.",
    },
  },
  {
    image: { src: "/images/featured-villa-05.webp", width: 1204, height: 1600 },
    title: { fr: "Structure & toiture", en: "Structure & roofing" },
    description: {
      fr: "Les éléments structurels et la toiture donnent son enveloppe au bâtiment.",
      en: "The main structure and roof give the building its form.",
    },
  },
  {
    image: { src: "/images/featured-villa-06.webp", width: 960, height: 1280 },
    title: { fr: "Construction de la piscine", en: "Pool construction" },
    description: {
      fr: "La piscine est construite et intégrée aux abords de la maison.",
      en: "The swimming pool takes shape alongside the villa.",
    },
  },
  {
    image: { src: "/images/featured-villa-07.webp", width: 1280, height: 960 },
    title: { fr: "Aménagement des abords", en: "Outdoor finishing" },
    description: {
      fr: "Les sols et les finitions extérieures sont posés avec soin.",
      en: "Outdoor surfaces and finishes are carefully installed.",
    },
  },
  {
    image: { src: "/images/featured-villa-08.webp", width: 960, height: 1280 },
    title: { fr: "Mise en eau", en: "Pool filled" },
    description: {
      fr: "Les derniers ajustements précèdent la mise en eau du bassin.",
      en: "Final adjustments are made before the pool is filled.",
    },
  },
  {
    image: { src: "/images/featured-villa-09.webp", width: 960, height: 1280 },
    title: { fr: "Extérieurs paysagers", en: "Landscaped exterior" },
    description: {
      fr: "Les plantations et le jardin viennent compléter les espaces extérieurs.",
      en: "Planting and landscaping complete the outdoor areas.",
    },
  },
  {
    image: { src: "/images/featured-villa-10.webp", width: 960, height: 1280 },
    title: { fr: "Vue complète de la villa", en: "Full view of the villa" },
    description: {
      fr: "Une vue d’ensemble révèle les volumes et l’architecture de la villa.",
      en: "A full view reveals the villa’s architecture and proportions.",
    },
  },
  {
    image: { src: "/images/featured-villa-cover.webp", width: 960, height: 1280 },
    title: { fr: "Projet livré", en: "Project complete" },
    description: {
      fr: "Le projet prend vie, entre villa, piscine et jardin aménagé.",
      en: "The completed villa, pool and garden come together as one.",
    },
  },
];
