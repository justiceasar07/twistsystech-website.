import React from 'react';
import type { SiteConfig } from '../types/content';

interface LegalPageProps {
  config: SiteConfig;
  onNavigateContact: () => void;
}

export const PrivacyPolicyPage: React.FC<LegalPageProps> = ({
  config,
  onNavigateContact,
}) => {
  return (
    <div className="bg-white">
      <section className="bg-[#0B1120] py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-cyan-400">Legal Notice</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Editable template for {config.businessName}. Have this document reviewed by
            qualified legal counsel before commercial publication.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-8 px-4 py-14 text-sm leading-relaxed text-slate-700 sm:px-6 lg:px-8">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            1. Information Collected Through Contact Forms
          </h2>
          <p className="mt-2">
            When you submit an IT support request or enquiry through the {config.businessName}{' '}
            website, we collect the details you voluntarily provide, including your full name,
            phone number, email address, location, service category, problem description, and
            any optional image or document you choose to attach.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            2. How Customer Information Is Used
          </h2>
          <p className="mt-2">
            We use your information strictly to assess your technical request, prepare
            quotations, coordinate remote or on-site IT support, and follow up on completed
            services. We do not sell or rent customer contact details to third parties.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            3. Communication and Service Enquiries
          </h2>
          <p className="mt-2">
            Depending on your chosen preference, {config.businessName} may respond via
            WhatsApp, phone call, or email to clarify symptoms, schedule appointments, or
            provide status updates.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            4. Data Protection &amp; Retention
          </h2>
          <p className="mt-2">
            Enquiry records and uploaded attachments are stored securely for service
            administration and customer follow-up. Access to enquiry logs is restricted to
            authorized {config.businessName} personnel. You may request correction or deletion
            of your contact record at any time.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            5. Third-Party Services &amp; WhatsApp
          </h2>
          <p className="mt-2">
            If you choose to initiate a conversation via WhatsApp, your communication is also
            governed by WhatsApp&rsquo;s own privacy and security policies.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            6. Cookies &amp; Essential Storage
          </h2>
          <p className="mt-2">
            This website prioritizes minimal, essential technical operation and does not
            deploy invasive advertising trackers. Essential browser capabilities may be used
            for navigation state and security rate-limiting.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            7. Privacy Contact Information
          </h2>
          <p className="mt-2">
            For privacy questions or data removal requests, contact {config.businessName} at{' '}
            <span className="font-medium text-slate-900">{config.businessEmail}</span> or
            via our{' '}
            <button
              type="button"
              onClick={onNavigateContact}
              className="font-semibold text-blue-600 underline hover:text-blue-700"
            >
              Contact Page
            </button>
            .
          </p>
        </div>
      </section>
    </div>
  );
};

export const TermsOfServicePage: React.FC<LegalPageProps> = ({
  config,
  onNavigateContact,
}) => {
  return (
    <div className="bg-white">
      <section className="bg-[#0B1120] py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-cyan-400">Legal Notice</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Editable template for {config.businessName}. Have this document reviewed by
            qualified legal counsel before commercial publication.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-8 px-4 py-14 text-sm leading-relaxed text-slate-700 sm:px-6 lg:px-8">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            1. Scope of Services
          </h2>
          <p className="mt-2">
            {config.businessName} provides IT support, computer and laptop diagnostics and
            repairs, networking installations, software setup, hardware upgrades, business IT
            consulting, cybersecurity guidance, and optional smart technology installations in{' '}
            {config.location}.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            2. Service Requests and Quotations
          </h2>
          <p className="mt-2">
            All enquiries are assessed individually. Because hardware condition, software
            requirements, and site conditions vary, pricing is quoted after assessment and
            confirmed with the customer before billable work proceeds.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            3. Customer Responsibilities &amp; Data Backups
          </h2>
          <p className="mt-2">
            Customers are strongly advised to maintain backups of important files prior to
            hardware repairs, storage replacements, or operating system installations. Where
            requested, {config.businessName} can assist with backup planning before work
            begins.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            4. Repairs and Installations
          </h2>
          <p className="mt-2">
            Repairs and installations are performed using reasonable technical care. Hardware
            parts supplied are subject to applicable manufacturer or supplier warranty terms
            communicated on the quotation.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            5. Payment Terms (Editable Placeholder)
          </h2>
          <p className="mt-2">
            [INSERT PAYMENT TERMS — e.g. Hardware procurement deposits, milestone payments for
            office installations, and payment upon completion for diagnostic/repair services.]
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            6. Limitations of Liability
          </h2>
          <p className="mt-2">
            To the fullest extent permitted by applicable law in {config.location},{' '}
            {config.businessName} is not liable for indirect or consequential business losses,
            pre-existing hardware defects discovered during diagnostics, or data loss where
            prior backups were not available.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            7. Cancellation and Rescheduling
          </h2>
          <p className="mt-2">
            Customers may reschedule or cancel an appointment by notifying{' '}
            {config.businessName} ahead of the scheduled visit via WhatsApp, phone, or email.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            8. Questions
          </h2>
          <p className="mt-2">
            If you have questions about these terms, reach us via our{' '}
            <button
              type="button"
              onClick={onNavigateContact}
              className="font-semibold text-blue-600 underline hover:text-blue-700"
            >
              Contact Page
            </button>
            .
          </p>
        </div>
      </section>
    </div>
  );
};
