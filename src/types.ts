export type ProjectStatus = 'Ongoing' | 'Upcoming' | 'Completed';
export type ProjectType = 'Residential Apartment' | 'Commercial' | 'Duplex & Land';

export interface ProjectOffer {
  active: boolean;
  titleBn: string;
  discountText: string;
  description: string;
  validUntil: string;
}

export interface ProjectSpecification {
  category: string;
  categoryBn: string;
  detail: string;
}

export interface ProgressStage {
  stage: string;
  stageBn: string;
  percentage: number;
  status: 'completed' | 'active' | 'pending';
  note: string;
}

export interface UnitConfig {
  typeLabel: string;
  sizeSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  facing: string;
  parking: string;
  availability: string;
}

export interface Project {
  id: string;
  nameBn: string;
  nameEn: string;
  locationBn: string;
  areaKey: string;
  status: ProjectStatus;
  statusBn: string;
  type: ProjectType;
  typeBn: string;
  landArea: string;
  buildingHeight: string;
  floorsCount: number;
  apartmentSizes: string;
  handoverTimeline: string;
  approvalRef: string;
  overview: string;
  highlights: string[];
  offer?: ProjectOffer;
  units: UnitConfig[];
  specifications: ProjectSpecification[];
  progressOverall: number;
  progressStages: ProgressStage[];
  visualVariant:
    | 'matlab-crest'
    | 'chandpur-commercial'
    | 'chandpur-heritage'
    | 'matlab-duplex'
    | 'hajiganj-heights'
    | 'baburhat-enclave';
  imageUrl?: string;
  videoUrl?: string;
  floorPlanUrl?: string;
  brochureUrl?: string;
  accentTone: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  titleBn: string;
  titleEn: string;
  summary: string;
  deliverables: string[];
  timelineNote: string;
}

export type GalleryCategory = 'elevation' | 'progress' | 'handover' | 'testimonials';

export interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategory, 'testimonials'>;
  titleBn: string;
  projectBn: string;
  locationBn: string;
  dateBn: string;
  caption: string;
  visualScene:
    | 'elevation-1'
    | 'elevation-2'
    | 'elevation-3'
    | 'progress-piling'
    | 'progress-superstructure'
    | 'progress-finishing'
    | 'handover-lobby'
    | 'handover-keys'
    | 'handover-rooftop';
  imageUrl?: string;
  videoUrl?: string;
  hasVideoWalkthrough?: boolean;
  videoDuration?: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  roleBn: string;
  projectBn: string;
  beforeContext: string;
  outcomeQuote: string;
  handoverYear: string;
}

export interface EstimatorPackage {
  id: 'Standard' | 'Premium' | 'Luxury';
  nameBn: string;
  nameEn: string;
  minRate: number;
  maxRate: number;
  summary: string;
  specs: string[];
}

export interface MapPin {
  id: string;
  label: string;
  address: string;
  landmark: string;
  x: number;
  y: number;
}

export interface NewsItem {
  id: string;
  titleBn: string;
  detailsBn: string;
  dateBn: string;
  urgent: boolean;
  active: boolean;
  linkHref?: string;
  linkLabel?: string;
}

export interface FlatListing {
  id: string;
  titleBn: string;
  projectNameBn: string;
  areaKey: string;
  locationBn: string;
  floorLabel: string;
  sizeSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  facing: string;
  parking: string;
  priceText: string;
  pricePerSqFtText: string;
  readiness: 'Ready' | 'Under Construction';
  availability: 'Available' | 'Reserved' | 'Sold';
  offerText?: string;
  highlights: string[];
  visualVariant: Project['visualVariant'];
  imageUrl?: string;
  videoUrl?: string;
  floorPlanUrl?: string;
}

export interface SiteContent {
  brand: {
    nameBn: string;
    nameEn: string;
    taglineBn: string;
    logoUrl: string;
  };
  newsBarEnabled: boolean;
  newsItems: NewsItem[];
  hero: {
    eyebrow: string;
    headline: string;
    subtext: string;
    primaryCtaText: string;
    secondaryCtaText: string;
    trustMarkers: string[];
    flagshipLocation: string;
    flagshipTitle: string;
    flagshipSize: string;
    flagshipImageUrl?: string;
    flagshipVideoUrl?: string;
  };
  about: {
    heading: string;
    storyParagraph1: string;
    storyParagraph2: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    assuranceTitle: string;
    assuranceSub: string;
    qualityPillars: { title: string; desc: string }[];
    stats: { value: string; label: string; sub: string }[];
  };
  areas: string[];
  projects: Project[];
  flatsForSale: FlatListing[];
  services: ServiceItem[];
  estimator: {
    heading: string;
    subtext: string;
    packages: EstimatorPackage[];
    parkingFee: number;
    utilityFee: number;
    disclaimer: string;
  };
  jointVenture: {
    heading: string;
    subtext: string;
    benefits: string[];
    steps: { step: string; title: string; desc: string }[];
  };
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  contact: {
    heading: string;
    subtext: string;
    headOfficeTitle: string;
    headOfficeAddress: string;
    branchOfficeTitle: string;
    branchOfficeAddress: string;
    hotline: string;
    secondaryPhone: string;
    whatsappNumber: string;
    email: string;
    workingHours: string;
    workingHoursNote: string;
    mapPins: MapPin[];
  };
  footer: {
    summary: string;
    copyright: string;
    legalNotice: string;
  };
  updatedAt?: string;
}

export interface ProjectFilterState {
  status: 'All' | ProjectStatus;
  type: 'All' | ProjectType;
  area: 'All' | string;
}

export interface LeadRecord {
  id: string;
  source: 'site-visit' | 'joint-venture' | 'contact' | 'project-inquiry' | 'flat-sale';
  name: string;
  phone: string;
  email?: string;
  projectOrTopic?: string;
  message?: string;
  meta?: Record<string, string>;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}
