/**
 * Verified business information extracted strictly from the attached
 * Google Business Profile screenshot. No fabricated addresses, emails,
 * statistics, projects, or reviews.
 */

export const BUSINESS = {
  name: 'Design Vee Architects',
  category: 'Interior designer in Chennai, Tamil Nadu',
  shortLocation: 'Kolathur, Chennai',
  address: 'PA medu, Bharathi Nagar, Lakshmipuram, Kolathur, Chennai, Tamil Nadu 600099',
  phoneDisplay: '097911 49218',
  phoneTel: '+919791149218',
  whatsappDigits: '919791149218',
  hoursStatus: 'Open',
  hoursDetail: 'Closes 5 PM',
  rating: '5.0',
  reviewCount: 10,
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(
      'Design Vee Architects PA medu Bharathi Nagar Lakshmipuram Kolathur Chennai Tamil Nadu 600099',
    ),
} as const;

export type ServiceItem = {
  id: string;
  index: string;
  title: string;
  summary: string;
  details: string;
  projectTypeValue: string;
  icon: 'compass' | 'layers' | 'sun' | 'building' | 'layout';
  spanClass: string;
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'interior-design',
    index: '01',
    title: 'Residential Interior Design',
    summary:
      'Living rooms, bedrooms, kitchens, and custom timber joinery composed for quiet warmth and lasting daily function.',
    details: 'Space planning · Ceiling & wood detailing · Material pairing',
    projectTypeValue: 'Residential Interior Design',
    icon: 'layers',
    spanClass: 'md:col-span-2',
  },
  {
    id: 'architectural-planning',
    index: '02',
    title: 'Architectural Planning',
    summary:
      'Proportion-driven floorplans, room circulation, natural ventilation, and structural zoning tailored to your plot.',
    details: 'Floorplan concepts · Site zoning · Daylight orientation',
    projectTypeValue: 'Architectural Planning',
    icon: 'compass',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'materiality-lighting',
    index: '03',
    title: 'Materiality & Lighting',
    summary:
      'Coordinated stone, dark wood, metallic accents, and layered recessed lighting balanced for day and evening light.',
    details: 'Surface curation · Warm lighting schemes · Hardware finishes',
    projectTypeValue: 'Materiality & Lighting',
    icon: 'sun',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'elevation-facade',
    index: '04',
    title: 'Elevation & Facade Design',
    summary:
      'Clean contemporary exteriors, compound entries, shading louvers, and balanced facade geometry suited to Chennai climate.',
    details: 'Front elevations · Entry gates · Shading screens',
    projectTypeValue: 'Elevation & Facade Design',
    icon: 'building',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'renovation',
    index: '05',
    title: 'Space Renovation & Remodelling',
    summary:
      'Reworking existing rooms to open sightlines, improve storage clarity, and introduce cohesive contemporary finishes.',
    details: 'Layout refinement · Interior updates · Finish upgrades',
    projectTypeValue: 'Space Renovation & Remodelling',
    icon: 'layout',
    spanClass: 'md:col-span-1',
  },
];

export type WorkCategory = 'Interior' | 'Architecture' | 'Elevation';

export type ProjectGalleryItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: WorkCategory;
};

/** Permanently saved project photos (read-only). */
export const PROJECT_GALLERY: ProjectGalleryItem[] = [
  {
    id: 'project-bedroom-suite',
    src: '/assets/aistudio/unnamed__4__ab9d09de.webp',
    alt: 'Modern bedroom interior with geometric accent wall, warm wood TV unit, cove lighting, and brass-inlaid tray ceiling',
    title: 'Bedroom Suite & Ceiling Detailing',
    category: 'Interior',
  },
  {
    id: 'project-office-partition',
    src: '/assets/aistudio/unnamed_7af7f1a3.webp',
    alt: 'Commercial office interior behind a black steel and glass grid partition with recessed warm cove ceiling lighting',
    title: 'Office Interior & Steel-Glass Partition',
    category: 'Interior',
  },
  {
    id: 'project-rooftop-terrace',
    src: '/assets/aistudio/unnamed__9__ebd578e1.webp',
    alt: 'Covered rooftop terrace with blue skylight grid, terracotta breeze-block screen, and stained-glass double doors',
    title: 'Skylight Rooftop Terrace',
    category: 'Architecture',
  },
  {
    id: 'project-modular-kitchen',
    src: '/assets/aistudio/unnamed__3__7dedf588.webp',
    alt: 'Modern modular kitchen with white upper cabinets, dark woodgrain lower cabinets, marble-vein feature wall, and under-cabinet lighting',
    title: 'Modular Kitchen & Stone Feature Wall',
    category: 'Interior',
  },
  {
    id: 'project-bedroom-headboard',
    src: '/assets/aistudio/unnamed__2__dcc5fe2b.webp',
    alt: 'Bedroom interior with hexagonal wooden headboard panels, charcoal sliding wardrobe, and warm under-bed lighting',
    title: 'Custom Woodwork Bedroom',
    category: 'Interior',
  },
  {
    id: 'project-storefront-facade',
    src: '/assets/aistudio/unnamed__1__57f42142.webp',
    alt: 'Commercial storefront with geometric colored polycarbonate glazing, glass entrance doors, and timber counter cladding',
    title: 'Commercial Glazing & Entry Facade',
    category: 'Elevation',
  },
];

export type ReviewScreenshotItem = {
  id: string;
  src: string;
  alt: string;
  reviewer: string;
};

/** Permanently saved Google review screenshots (read-only). */
export const REVIEW_SCREENSHOTS: ReviewScreenshotItem[] = [
  {
    id: 'review-r1',
    src: '/assets/aistudio/r1_8fb3b3b3.png',
    alt: 'Google review by Ramesh B — 5 stars: Very good price and Quality work. Awesome support. Positive: Professionalism. Includes reply from Design Vee Architects.',
    reviewer: 'Ramesh B',
  },
  {
    id: 'review-r2',
    src: '/assets/aistudio/r2_33afcfab.png',
    alt: 'Google review by Ranjana Dheenadayalan — 5 stars: Awe some and quality of work.',
    reviewer: 'Ranjana Dheenadayalan',
  },
  {
    id: 'review-r3',
    src: '/assets/aistudio/r3_fbf5ffc7.png',
    alt: 'Google review by Raja Shekar — 5 stars: Quality designs on time.',
    reviewer: 'Raja Shekar',
  },
];

export const PROJECT_TYPE_OPTIONS = [
  'Residential Interior Design',
  'Architectural Planning',
  'Materiality & Lighting',
  'Elevation & Facade Design',
  'Space Renovation & Remodelling',
  'General Consultation',
];
