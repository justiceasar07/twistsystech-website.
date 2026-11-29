export type AppRoute =
  | '/'
  | '/services'
  | '/about'
  | '/projects'
  | '/contact'
  | '/privacy'
  | '/terms'
  | '/manage';

export interface RouteMeta {
  route: AppRoute;
  title: string;
  description: string;
}

export const ROUTE_META: Record<AppRoute, RouteMeta> = {
  '/': {
    route: '/',
    title: 'Twistsystech — Your Trusted Technology Partner | IT Services Ghana',
    description:
      'Twistsystech delivers reliable IT support, computer and laptop repair, networking, Wi-Fi installation, and business IT solutions across Ghana.',
  },
  '/services': {
    route: '/services',
    title: 'IT Services & Solutions in Ghana | Twistsystech',
    description:
      'Explore IT support, computer repair, networking, software setup, hardware upgrades, business IT, and cybersecurity services across Ghana from Twistsystech.',
  },
  '/about': {
    route: '/about',
    title: 'About Twistsystech — Technology Made Simple & Reliable',
    description:
      'Learn about Twistsystech, our mission, vision, core values, and four-step technical support process serving individuals and businesses in Ghana.',
  },
  '/projects': {
    route: '/projects',
    title: 'Projects & Our Work — Technology Solutions in Action | Twistsystech',
    description:
      'Explore Twistsystech technical capabilities across computer repair, laptop upgrades, office network installations, and workstation setups.',
  },
  '/contact': {
    route: '/contact',
    title: 'Contact Twistsystech — Request IT Support in Ghana',
    description:
      'Submit an IT support request, ask for a quotation, or chat directly on WhatsApp with Twistsystech in Ghana.',
  },
  '/privacy': {
    route: '/privacy',
    title: 'Privacy Policy | Twistsystech',
    description:
      'Privacy Policy template outlining how Twistsystech handles contact enquiry data and customer communications.',
  },
  '/terms': {
    route: '/terms',
    title: 'Terms of Service | Twistsystech',
    description:
      'Terms of Service template covering Twistsystech IT support, quotations, repairs, installations, and service scheduling.',
  },
  '/manage': {
    route: '/manage',
    title: 'Owner Studio | Twistsystech',
    description:
      'Manage Twistsystech website content, contact details, portfolio projects, testimonials, and incoming service enquiries.',
  },
};

export function normalizeRoute(pathname: string): AppRoute {
  const clean = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (clean in ROUTE_META) {
    return clean as AppRoute;
  }
  return '/';
}

export function getRouteMeta(pathname: string): RouteMeta {
  return ROUTE_META[normalizeRoute(pathname)];
}
