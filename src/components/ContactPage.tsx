import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Paperclip,
  Phone,
  Send,
} from 'lucide-react';
import type {
  ClientType,
  ContactAttachment,
  ContactFormPayload,
  EnquiryRecord,
  PreferredContactMethod,
  SiteConfig,
} from '../types/content';
import {
  ALLOWED_ATTACHMENT_MIME_TYPES,
  ALLOWED_CLIENT_TYPES,
  ALLOWED_CONTACT_METHODS,
  ALLOWED_SERVICE_OPTIONS,
  MAX_ATTACHMENT_BYTES,
  validateEnquiryPayload,
  type ValidationErrors,
} from '../utils/validation';
import { buildWhatsAppLink, mapServiceLabelToKey } from '../utils/whatsapp';

interface ContactPageProps {
  config: SiteConfig;
  preselectedService?: string;
  onOpenWhatsAppModal: (serviceTopic?: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  config,
  preselectedService,
  onOpenWhatsAppModal,
}) => {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [serviceRequired, setServiceRequired] = useState<string>(
    preselectedService &&
      ALLOWED_SERVICE_OPTIONS.includes(
        preselectedService as (typeof ALLOWED_SERVICE_OPTIONS)[number],
      )
      ? preselectedService
      : 'IT Support',
  );
  const [clientType, setClientType] = useState<ClientType>('Individual');
  const [location, setLocation] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] =
    useState<PreferredContactMethod>('WhatsApp');
  const [description, setDescription] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [attachment, setAttachment] = useState<ContactAttachment | null>(null);
  const [fileError, setFileError] = useState<string>('');

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{
    enquiry: EnquiryRecord;
    emailForwardingConfigured: boolean;
  } | null>(null);

  useEffect(() => {
    if (preselectedService) {
      const matched = ALLOWED_SERVICE_OPTIONS.find(
        (opt) =>
          opt.toLowerCase() === preselectedService.toLowerCase() ||
          preselectedService.toLowerCase().includes(opt.toLowerCase()),
      );
      if (matched) {
        setServiceRequired(matched);
      }
    }
  }, [preselectedService]);

  const serviceOptions = config.enableCctvService
    ? ALLOWED_SERVICE_OPTIONS
    : ALLOWED_SERVICE_OPTIONS.filter((opt) => opt !== 'CCTV & Smart Technology');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) {
      setAttachment(null);
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFileError('File exceeds the 4 MB maximum size.');
      setAttachment(null);
      return;
    }
    if (
      !ALLOWED_ATTACHMENT_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_ATTACHMENT_MIME_TYPES)[number],
      )
    ) {
      setFileError('Supported files: PNG, JPG, WEBP, PDF, TXT, or DOCX.');
      setAttachment(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment({
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          dataBase64: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const payload: ContactFormPayload = {
      fullName,
      phoneNumber,
      emailAddress,
      serviceRequired,
      clientType,
      location,
      preferredContactMethod,
      description,
      website: websiteHoneypot,
      attachment,
    };

    const validation = validateEnquiryPayload(payload);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setServerError(data.error || 'Could not submit your request. Please try again.');
        return;
      }

      setSubmittedRecord({
        enquiry: data.enquiry,
        emailForwardingConfigured: Boolean(data.emailForwardingConfigured),
      });
      setFullName('');
      setPhoneNumber('');
      setEmailAddress('');
      setLocation('');
      setDescription('');
      setAttachment(null);
    } catch {
      setServerError('Network error while submitting your request. Please try WhatsApp below.');
    } finally {
      setSubmitting(false);
    }
  };

  const dynamicWa = buildWhatsAppLink(
    config.whatsappNumber,
    mapServiceLabelToKey(serviceRequired),
  );

  return (
    <div>
      {/* Dark Page Header */}
      <section className="bg-[#0B1120] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-cyan-400">Contact Twistsystech</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
            Let&rsquo;s Solve Your Technology Challenges.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Tell us what you need help with—whether a single computer repair, office Wi-Fi
            installation, or business IT consulting—and we will respond promptly.
          </p>
        </div>
      </section>

      <section className="bg-[#F3F6FA] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Form Column */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
              {submittedRecord ? (
                <div className="space-y-6 py-4" role="status" aria-live="polite">
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="font-display text-lg font-bold">
                        Service Request Received
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-emerald-900">
                        Reference{' '}
                        <span className="font-mono font-semibold tabular-nums">
                          {submittedRecord.enquiry.referenceCode}
                        </span>{' '}
                        has been saved securely in Twistsystech&rsquo;s service log for{' '}
                        <strong>{submittedRecord.enquiry.serviceRequired}</strong>.
                      </p>
                      {!submittedRecord.emailForwardingConfigured && (
                        <p className="mt-2 text-xs text-emerald-800">
                          Note: Direct outbound email notification is not configured on this
                          server yet, so your submission is stored directly in our Owner
                          Studio inbox. For immediate response, you can also forward this
                          summary on WhatsApp below.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Submit Another Enquiry
                    </button>

                    {(() => {
                      const summaryWa = buildWhatsAppLink(
                        config.whatsappNumber,
                        mapServiceLabelToKey(submittedRecord.enquiry.serviceRequired),
                        `Ref ${submittedRecord.enquiry.referenceCode} (${submittedRecord.enquiry.location})`,
                      );
                      return summaryWa.configured ? (
                        <a
                          href={summaryWa.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-95"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Send Reference on WhatsApp</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenWhatsAppModal(submittedRecord.enquiry.serviceRequired)
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-95"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Chat on WhatsApp</span>
                        </button>
                      );
                    })()}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Request IT Support or a Quotation
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Fields marked with * are required so we can assess your request.
                    </p>
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  {/* Honeypot anti-spam trap */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="website-field">Leave blank</label>
                    <input
                      id="website-field"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteHoneypot}
                      onChange={(e) => setWebsiteHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-fullName"
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Kwame Boateng"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phoneNumber"
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="contact-phoneNumber"
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="e.g. +233 24 000 0000"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                      {errors.phoneNumber && (
                        <p className="mt-1 text-xs text-red-600">{errors.phoneNumber}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-emailAddress"
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-emailAddress"
                        type="email"
                        required
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        placeholder="name@company.com"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                      {errors.emailAddress && (
                        <p className="mt-1 text-xs text-red-600">{errors.emailAddress}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-serviceRequired"
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Service Required *
                      </label>
                      <select
                        id="contact-serviceRequired"
                        value={serviceRequired}
                        onChange={(e) => setServiceRequired(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      >
                        {serviceOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.serviceRequired && (
                        <p className="mt-1 text-xs text-red-600">{errors.serviceRequired}</p>
                      )}
                    </div>

                    <div>
                      <span className="block text-sm font-semibold text-slate-800">
                        Individual or Business *
                      </span>
                      <div className="mt-1.5 grid grid-cols-2 gap-2">
                        {ALLOWED_CLIENT_TYPES.map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setClientType(type)}
                            aria-pressed={clientType === type}
                            className={`min-h-[42px] rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                              clientType === type
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-location"
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Location (City / Area) *
                      </label>
                      <input
                        id="contact-location"
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. East Legon, Accra"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                      {errors.location && (
                        <p className="mt-1 text-xs text-red-600">{errors.location}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-semibold text-slate-800">
                      Preferred Contact Method *
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {ALLOWED_CONTACT_METHODS.map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPreferredContactMethod(method)}
                          aria-pressed={preferredContactMethod === method}
                          className={`min-h-[42px] rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                            preferredContactMethod === method
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-description"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Brief Description of the Problem or Requirement *
                    </label>
                    <textarea
                      id="contact-description"
                      rows={4}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the device, issue symptoms, number of computers, or office networking needs..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                    {errors.description && (
                      <p className="mt-1 text-xs text-red-600">{errors.description}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-attachment"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Attach Screenshot or Document (Optional, max 4 MB)
                    </label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <label
                        htmlFor="contact-attachment"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Paperclip className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        <span>{attachment ? attachment.fileName : 'Choose Image or PDF'}</span>
                      </label>
                      <input
                        id="contact-attachment"
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.docx"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                      {attachment && (
                        <button
                          type="button"
                          onClick={() => setAttachment(null)}
                          className="text-xs font-medium text-slate-500 hover:text-red-600"
                        >
                          Remove file
                        </button>
                      )}
                    </div>
                    {(fileError || errors.attachment) && (
                      <p className="mt-1 text-xs text-red-600">
                        {fileError || errors.attachment}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60 sm:w-auto"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Submitting Request...' : 'Submit Service Request'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Direct Channels Column */}
            <div className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Direct Contact Details
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">{config.supportHours}</p>

                <dl className="mt-6 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-slate-900">Phone</dt>
                      <dd className="text-slate-600">
                        {config.phoneNumber.includes('[') ? (
                          config.phoneNumber
                        ) : (
                          <a
                            href={`tel:+${config.phoneNumber.replace(/\(0\)/g, '').replace(/\D/g, '')}`}
                            className="hover:text-blue-600 hover:underline"
                          >
                            {config.phoneNumber}
                          </a>
                        )}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MessageCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#25D366]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-slate-900">WhatsApp</dt>
                      <dd className="text-slate-600">
                        {dynamicWa.configured ? (
                          <a
                            href={dynamicWa.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-blue-600 hover:underline"
                          >
                            {config.whatsappNumber}
                          </a>
                        ) : (
                          config.whatsappNumber
                        )}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-slate-900">Email</dt>
                      <dd className="text-slate-600">
                        {config.businessEmail.includes('[') ? (
                          config.businessEmail
                        ) : (
                          <a
                            href={`mailto:${config.businessEmail.trim()}`}
                            className="hover:text-blue-600 hover:underline"
                          >
                            {config.businessEmail}
                          </a>
                        )}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-slate-900">Service Region</dt>
                      <dd className="text-slate-600">{config.location}</dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#0B1120] p-6 text-white">
                <h3 className="font-display text-lg font-bold">Prefer WhatsApp?</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Start a conversation pre-filled for{' '}
                  <span className="font-semibold text-white">{serviceRequired}</span>.
                </p>
                {dynamicWa.configured ? (
                  <a
                    href={dynamicWa.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-slate-950 transition-opacity hover:opacity-95"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenWhatsAppModal(serviceRequired)}
                    className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-slate-950 transition-opacity hover:opacity-95"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
