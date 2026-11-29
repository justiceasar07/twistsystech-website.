import type { SiteContentBundle } from '../types/content.ts';

export const DEFAULT_SITE_CONTENT: SiteContentBundle = {
  config: {
    businessName: 'Twistsystech',
    tagline: 'Your Trusted Technology Partner.',
    location: 'Ghana',
    phoneNumber: '233 (0) 200 554 755',
    whatsappNumber: '+233241276881',
    businessEmail: 'info@twistsystech.com',
    supportHours:
      'Sunday – Friday · Remote & On-Site Support Across Ghana · Saturday Emergency Work: 6:00 PM – 9:00 PM',
    enableCctvService: true,
    showTestimonials: false,
    socials: {
      facebook: '',
      instagram: '',
      linkedin: '',
      tiktok: '',
    },
  },
  services: [
    {
      id: 'srv-it-support',
      slug: 'it-support',
      number: '01',
      title: 'IT Support & Consulting',
      shortSummary:
        'Remote and on-site diagnostics, troubleshooting, and practical technology guidance.',
      description:
        'Reliable IT support for individuals, businesses, and organizations. We diagnose technical problems, provide troubleshooting, and help you make informed technology decisions.',
      features: [
        'IT troubleshooting',
        'Remote technical support',
        'On-site support',
        'IT consultations',
        'System maintenance',
        'Technology recommendations',
        'Business IT support',
      ],
      pricingNote: 'Quoted after initial issue assessment.',
      whatsappTopic: 'it-support',
      enabled: true,
    },
    {
      id: 'srv-computer-repair',
      slug: 'computer-repair',
      number: '02',
      title: 'Computer & Laptop Repair',
      shortSummary:
        'Diagnostics, hardware repairs, SSD/RAM upgrades, malware cleanup, and thermal care.',
      description:
        'Professional computer and laptop diagnostics, repairs, upgrades, and maintenance to keep your devices operating efficiently.',
      features: [
        'Hardware diagnostics',
        'Laptop and desktop repair',
        'Operating system installation',
        'Windows troubleshooting',
        'Performance optimization',
        'RAM and storage upgrades',
        'SSD installation',
        'Virus and malware removal',
        'Computer cleaning and maintenance',
      ],
      pricingNote: 'Depends on diagnostic findings and required parts.',
      whatsappTopic: 'computer-repair',
      enabled: true,
    },
    {
      id: 'srv-networking',
      slug: 'networking',
      number: '03',
      title: 'Networking Solutions',
      shortSummary:
        'Structured LAN cabling, router setup, Wi-Fi coverage optimization, and fault resolution.',
      description:
        'Reliable network installation, configuration, and troubleshooting to keep your home, office, and business connected.',
      features: [
        'Wi-Fi installation and configuration',
        'Router configuration',
        'LAN setup',
        'Ethernet cabling',
        'Network troubleshooting',
        'Office network installation',
        'Network expansion',
        'Wireless coverage optimization',
      ],
      pricingNote: 'Scoped by site layout, cabling distance, and equipment.',
      whatsappTopic: 'networking',
      enabled: true,
    },
    {
      id: 'srv-software',
      slug: 'software-installation',
      number: '04',
      title: 'Software & Operating System Installation',
      shortSummary:
        'Clean Windows and Linux deployments, driver setup, essential applications, and tuning.',
      description:
        'Professional software installation, system configuration, and optimization for your computer and business technology needs.',
      features: [
        'Windows installation',
        'Linux installation',
        'Operating system upgrades',
        'Software installation',
        'Driver installation',
        'System configuration',
        'Software troubleshooting',
        'Computer setup',
      ],
      pricingNote: 'Quoted based on system count and licensing needs.',
      whatsappTopic: 'software-installation',
      enabled: true,
    },
    {
      id: 'srv-hardware',
      slug: 'hardware-upgrades',
      number: '05',
      title: 'Hardware Installation & Upgrades',
      shortSummary:
        'Custom desktop assembly, workstation peripherals, printers, and component replacements.',
      description:
        'Upgrade your computer systems and hardware to improve performance, reliability, and productivity.',
      features: [
        'Desktop computer assembly',
        'Hardware installation',
        'RAM upgrades',
        'SSD upgrades',
        'Printer installation',
        'Peripheral setup',
        'Office equipment installation',
        'Computer hardware replacement',
      ],
      pricingNote: 'Labor and hardware quoted clearly before work begins.',
      whatsappTopic: 'hardware-upgrades',
      enabled: true,
    },
    {
      id: 'srv-business-it',
      slug: 'business-it',
      number: '06',
      title: 'Business IT Solutions',
      shortSummary:
        'End-to-end office IT deployment, equipment planning, and dependable business maintenance.',
      description:
        'Technology solutions designed to support your business operations, improve productivity, and reduce technical disruptions.',
      features: [
        'Office IT setup',
        'Business computer deployment',
        'Small business IT support',
        'IT infrastructure planning',
        'Equipment setup',
        'IT maintenance',
        'Technology consulting',
      ],
      pricingNote: 'Tailored to team size and operational requirements.',
      whatsappTopic: 'business-it',
      enabled: true,
    },
    {
      id: 'srv-cybersecurity',
      slug: 'cybersecurity',
      number: '07',
      title: 'Cybersecurity & Digital Protection',
      shortSummary:
        'Practical device hardening, antivirus setup, Wi-Fi security, and backup guidance.',
      description:
        'Practical cybersecurity support to help individuals and businesses protect their devices, accounts, networks, and digital information.',
      features: [
        'Basic security assessments',
        'Security configuration',
        'Antivirus installation and configuration',
        'Account security guidance',
        'Security awareness',
        'Device hardening',
        'Backup guidance',
        'Wi-Fi security configuration',
      ],
      pricingNote: 'Scoped to number of devices and network environment.',
      whatsappTopic: 'cybersecurity',
      enabled: true,
    },
    {
      id: 'srv-cctv-smart',
      slug: 'cctv-smart',
      number: '08',
      title: 'CCTV & Smart Technology Installation',
      shortSummary:
        'Optional installation and configuration for surveillance cameras and smart office devices.',
      description:
        'Installation and configuration support for selected smart technology and surveillance solutions.',
      features: [
        'CCTV installation',
        'Camera configuration',
        'Smart device setup',
        'Basic system troubleshooting',
        'Remote viewing setup',
      ],
      pricingNote: 'Available on request; quoted after site assessment.',
      whatsappTopic: 'cctv-smart',
      isOptional: true,
      enabled: true,
    },
  ],
  whyChoose: [
    {
      id: 'why-reliable',
      title: 'Reliable Support',
      description:
        'We focus on resolving technical problems efficiently and helping customers minimize unnecessary downtime.',
      iconName: 'ShieldCheck',
    },
    {
      id: 'why-customer',
      title: 'Customer-Focused Service',
      description:
        'We listen, understand the problem, and recommend solutions that match the client’s needs.',
      iconName: 'Users',
    },
    {
      id: 'why-practical',
      title: 'Practical Technology Solutions',
      description:
        'We prioritize solutions that are reliable, useful, maintainable, and appropriate for the customer’s budget.',
      iconName: 'Wrench',
    },
    {
      id: 'why-professional',
      title: 'Professional Approach',
      description:
        'We strive to provide clear communication, transparent recommendations, and quality technical service.',
      iconName: 'ClipboardCheck',
    },
    {
      id: 'why-affordable',
      title: 'Affordable Solutions',
      description:
        'We aim to provide cost-conscious IT solutions without compromising the quality of our work.',
      iconName: 'Wallet',
    },
    {
      id: 'why-partnership',
      title: 'Long-Term Partnership',
      description:
        'We want to build lasting relationships with customers by supporting their technology needs as they grow.',
      iconName: 'Handshake',
    },
  ],
  processSteps: [
    {
      stepNumber: '01',
      title: 'Contact Us',
      description:
        'Reach Twistsystech through WhatsApp, phone, email, or our contact form and describe your technology need.',
    },
    {
      stepNumber: '02',
      title: 'Assessment',
      description:
        'We assess the issue, determine the technical requirements, and recommend the right solution with a clear quotation.',
    },
    {
      stepNumber: '03',
      title: 'Solution & Service',
      description:
        'We carry out the agreed repair, installation, network configuration, or technical support carefully.',
    },
    {
      stepNumber: '04',
      title: 'Support & Follow-Up',
      description:
        'We verify everything works as expected and provide practical guidance and follow-up support.',
    },
  ],
  projects: [
    {
      id: 'proj-sample-network',
      title: 'Structured Office LAN & Wi-Fi Deployment (Sample Showcase)',
      category: 'Networking',
      shortDescription:
        'Sample project slot illustrating structured Ethernet cabling, switch labeling, and multi-zone office Wi-Fi configuration.',
      scopeSummary:
        'Demonstrates how Twistsystech documents network rack organization, router configuration, and wireless coverage optimization for Ghanaian offices.',
      imageUrl: '/src/assets/images/project_office_network_1795944768627.jpg',
      beforeNote: 'Unorganized cabling, frequent Wi-Fi dead zones, and inconsistent printer connectivity.',
      afterNote: 'Labeled Cat6 patch panel, segmented office Wi-Fi, and reliable wired workstations.',
      galleryImages: ['/src/assets/images/project_office_network_1795944768627.jpg'],
      isSamplePlaceholder: true,
    },
    {
      id: 'proj-sample-laptop',
      title: 'Laptop NVMe SSD & RAM Performance Upgrade (Sample Showcase)',
      category: 'Laptop Upgrades',
      shortDescription:
        'Sample project slot illustrating hardware diagnostics, thermal cleaning, NVMe SSD installation, and OS migration.',
      scopeSummary:
        'Demonstrates Twistsystech computer and laptop repair capabilities, storage upgrades, and clean operating system setup.',
      imageUrl: '/src/assets/images/project_laptop_repair_1795944768669.jpg',
      beforeNote: 'Slow mechanical drive boot times, thermal throttling, and low memory capacity.',
      afterNote: 'High-speed NVMe SSD, expanded dual-channel RAM, fresh driver setup, and cleaned cooling fans.',
      galleryImages: ['/src/assets/images/project_laptop_repair_1795944768669.jpg'],
      isSamplePlaceholder: true,
    },
    {
      id: 'proj-sample-workstation',
      title: 'Small Business Workstation & Peripheral Rollout (Sample Showcase)',
      category: 'Office IT Setup',
      shortDescription:
        'Sample project slot illustrating dual-monitor workstation deployment, software setup, and clean desk cabling.',
      scopeSummary:
        'Demonstrates business IT deployment for startups, schools, NGOs, and growing offices ready to equip staff workstations.',
      imageUrl: '/src/assets/images/project_workstation_setup_1795944769752.jpg',
      beforeNote: 'New office space requiring coordinated computer setup, software licensing, and printer sharing.',
      afterNote: 'Ready-to-work dual-display desks with standardized OS configuration and security baselines.',
      galleryImages: ['/src/assets/images/project_workstation_setup_1795944769752.jpg'],
      isSamplePlaceholder: true,
    },
  ],
  testimonials: [
    {
      id: 'test-sample-1',
      authorName: 'Sample Client Name',
      roleOrContext: 'Operations Manager (Sample Placeholder)',
      organization: 'Replace via Owner Studio',
      quote:
        'This is an editable sample testimonial placeholder. Keep public testimonials disabled until verified customer feedback is added.',
      isSample: true,
      published: false,
    },
    {
      id: 'test-sample-2',
      authorName: 'Sample Individual Client',
      roleOrContext: 'Laptop Upgrade Client (Sample Placeholder)',
      organization: 'Replace via Owner Studio',
      quote:
        'Replace this entry in Owner Studio (/manage) with genuine client feedback once a project is completed.',
      isSample: true,
      published: false,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'What IT services does Twistsystech provide?',
      answer:
        'Twistsystech provides IT support and consulting, computer and laptop repair, networking and Wi-Fi solutions, software and operating system installation, hardware installation and upgrades, business IT solutions, cybersecurity guidance, and optional CCTV and smart technology installation.',
    },
    {
      id: 'faq-2',
      question: 'Do you provide on-site IT support?',
      answer:
        'Yes. We provide on-site technical support, office installations, and troubleshooting for homes, offices, schools, NGOs, and businesses, alongside remote assistance where appropriate.',
    },
    {
      id: 'faq-3',
      question: 'Do you repair laptops and desktop computers?',
      answer:
        'Yes. We handle hardware diagnostics, laptop and desktop repairs, RAM and SSD upgrades, thermal cleaning, virus and malware removal, and operating system recovery.',
    },
    {
      id: 'faq-4',
      question: 'Can you set up Wi-Fi and office networks?',
      answer:
        'Yes. We design and install reliable home and office networks, including router configuration, structured Ethernet cabling, LAN setup, network expansion, and Wi-Fi coverage optimization.',
    },
    {
      id: 'faq-5',
      question: 'Do you support small businesses?',
      answer:
        'Yes. Supporting startups, SMEs, offices, schools, churches, and NGOs is central to our work—from initial office IT setup and workstation deployment to ongoing maintenance and IT consulting.',
    },
    {
      id: 'faq-6',
      question: 'Do you install operating systems and software?',
      answer:
        'Yes. We perform clean Windows and Linux installations, OS upgrades, essential software setup, driver configuration, and software troubleshooting.',
    },
    {
      id: 'faq-7',
      question: 'How can I request IT support?',
      answer:
        'You can submit your details through our Contact page enquiry form, message us directly on WhatsApp for quick triage, or reach us by phone or email.',
    },
    {
      id: 'faq-8',
      question: 'Do you provide remote technical assistance?',
      answer:
        'Yes. Many software, configuration, email, and troubleshooting issues can be resolved quickly through secure remote support sessions without waiting for a site visit.',
    },
    {
      id: 'faq-9',
      question: 'How much does computer repair or IT support cost?',
      answer:
        'Pricing depends on the nature of the service, diagnostic findings, hardware or component requirements, and overall complexity. Contact us with a brief description of your issue and we will provide a transparent quotation before proceeding.',
    },
    {
      id: 'faq-10',
      question: 'How can I contact Twistsystech?',
      answer:
        'You can contact Twistsystech via our Contact page form, the floating WhatsApp button on any page, or our listed phone and email channels.',
    },
  ],
};
