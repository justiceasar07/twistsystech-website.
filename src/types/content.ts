export type ClientType = 'Individual' | 'Business';

export type PreferredContactMethod = 'WhatsApp' | 'Phone Call' | 'Email';

export type ServiceSlug =
  | 'it-support'
  | 'computer-repair'
  | 'networking'
  | 'software-installation'
  | 'hardware-upgrades'
  | 'business-it'
  | 'cybersecurity'
  | 'cctv-smart';

export interface SocialLinks {
  facebook: string;
  instagram: string;
  linkedin: string;
  tiktok: string;
}

export interface SiteConfig {
  businessName: string;
  tagline: string;
  location: string;
  phoneNumber: string;
  whatsappNumber: string;
  businessEmail: string;
  supportHours: string;
  enableCctvService: boolean;
  showTestimonials: boolean;
  socials: SocialLinks;
}

export interface ServiceItem {
  id: string;
  slug: ServiceSlug;
  number: string;
  title: string;
  shortSummary: string;
  description: string;
  features: string[];
  pricingNote: string;
  whatsappTopic: string;
  isOptional?: boolean;
  enabled: boolean;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  description: string;
}

export type ProjectCategory =
  | 'Computer Repair'
  | 'Laptop Upgrades'
  | 'Networking'
  | 'Office IT Setup'
  | 'Hardware Installation'
  | 'System Maintenance';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  shortDescription: string;
  scopeSummary: string;
  imageUrl: string;
  beforeNote?: string;
  afterNote?: string;
  galleryImages?: string[];
  isSamplePlaceholder: boolean;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  roleOrContext: string;
  organization: string;
  quote: string;
  isSample: boolean;
  published: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteContentBundle {
  config: SiteConfig;
  services: ServiceItem[];
  whyChoose: WhyChooseItem[];
  processSteps: ProcessStep[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export interface ContactAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
}

export interface ContactFormPayload {
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  serviceRequired: string;
  clientType: ClientType;
  location: string;
  preferredContactMethod: PreferredContactMethod;
  description: string;
  website?: string; // Honeypot field
  attachment?: ContactAttachment | null;
}

export type EnquiryStatus = 'new' | 'in-review' | 'responded' | 'archived';

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  createdAt: string;
  status: EnquiryStatus;
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  serviceRequired: string;
  clientType: ClientType;
  location: string;
  preferredContactMethod: PreferredContactMethod;
  description: string;
  attachmentName?: string;
  attachmentMimeType?: string;
  emailForwarded: boolean;
}
