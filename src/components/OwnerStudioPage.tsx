import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Inbox,
  Lock,
  Paperclip,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import type {
  EnquiryRecord,
  EnquiryStatus,
  ProjectCategory,
  SiteContentBundle,
} from '../types/content';
import { fetchAdminStatusWithRetry } from '../utils/adminAuth';
import {
  getAttachmentPreviewKind,
  resolveSafeAttachmentMimeType,
} from '../utils/attachments';

interface OwnerStudioPageProps {
  onContentUpdated: (publicBundle: SiteContentBundle) => void;
}

type StudioTab =
  | 'enquiries'
  | 'settings'
  | 'services'
  | 'projects'
  | 'testimonials'
  | 'faqs'
  | 'guide';

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Computer Repair',
  'Laptop Upgrades',
  'Networking',
  'Office IT Setup',
  'Hardware Installation',
  'System Maintenance',
];

export const OwnerStudioPage: React.FC<OwnerStudioPageProps> = ({
  onContentUpdated,
}) => {
  const [authToken, setAuthToken] = useState<string>('');
  const [setupRequired, setSetupRequired] = useState<boolean | null>(null);
  const [checkingStatus, setCheckingStatus] = useState<boolean>(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<StudioTab>('enquiries');
  const [bundle, setBundle] = useState<SiteContentBundle | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [attachmentLoadingId, setAttachmentLoadingId] = useState<string | null>(null);
  const [attachmentError, setAttachmentError] = useState<string>('');
  const [previewAttachment, setPreviewAttachment] = useState<{
    fileName: string;
    mimeType: string;
    blobUrl: string;
    textContent?: string;
  } | null>(null);

  const closePreviewAttachment = useCallback(() => {
    setPreviewAttachment((current) => {
      if (current?.blobUrl) {
        URL.revokeObjectURL(current.blobUrl);
      }
      return null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (previewAttachment?.blobUrl) {
        URL.revokeObjectURL(previewAttachment.blobUrl);
      }
    };
  }, [previewAttachment]);

  const checkAuthStatus = useCallback(async () => {
    setCheckingStatus(true);
    setAuthError('');
    try {
      const data = await fetchAdminStatusWithRetry();
      setSetupRequired(data.setupRequired);
    } catch (err) {
      setSetupRequired(null);
      setAuthError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach server authentication status.',
      );
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const loadAdminData = useCallback(async (token: string) => {
    const [contentRes, enquiriesRes] = await Promise.all([
      fetch('/api/admin/content', {
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch('/api/admin/enquiries', {
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    if (contentRes.status === 401 || enquiriesRes.status === 401) {
      setAuthToken('');
      return;
    }

    const contentJson = await contentRes.json();
    const enquiriesJson = await enquiriesRes.json();
    setBundle(contentJson);
    setEnquiries(enquiriesJson.enquiries || []);
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (setupRequired === null) {
      await checkAuthStatus();
      return;
    }
    setAuthError('');
    setAuthLoading(true);

    try {
      const endpoint = setupRequired ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAuthToken(data.token);
      setPasswordInput('');
      setSetupRequired(false);
      await loadAdminData(data.token);
    } catch {
      setAuthError('Network error during authentication.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveBundle = async () => {
    if (!bundle || !authToken) return;
    setSaving(true);
    setSaveMessage('');
    setSaveError('');
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(bundle),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || 'Could not save changes.');
        return;
      }
      setBundle(data.adminBundle);
      onContentUpdated(data.publicBundle);
      setSaveMessage('Changes saved and published.');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch {
      setSaveError('Network error while saving content.');
    } finally {
      setSaving(false);
    }
  };

  const handleEnquiryStatusChange = async (id: string, status: EnquiryStatus) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
    }
  };

  const handleOpenAttachment = async (
    item: EnquiryRecord,
    mode: 'view' | 'download',
  ) => {
    if (!authToken || !item.attachmentName) return;
    setAttachmentError('');
    setAttachmentLoadingId(item.id);
    try {
      const res = await fetch(
        `/api/admin/enquiries/${encodeURIComponent(item.id)}/attachment?disposition=${
          mode === 'view' ? 'inline' : 'attachment'
        }`,
        {
          cache: 'no-store',
          credentials: 'same-origin',
          headers: { Authorization: `Bearer ${authToken}` },
        },
      );
      if (res.status === 401) {
        setAuthToken('');
        return;
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setAttachmentError(
          (errData as { error?: string }).error || 'Could not load attachment.',
        );
        return;
      }

      const blob = await res.blob();
      const resolvedMime = resolveSafeAttachmentMimeType(
        blob.type || item.attachmentMimeType,
        item.attachmentName,
      );
      const blobUrl = URL.createObjectURL(blob);

      if (mode === 'download') {
        const anchor = document.createElement('a');
        anchor.href = blobUrl;
        anchor.download = item.attachmentName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
        return;
      }

      const kind = getAttachmentPreviewKind(resolvedMime, item.attachmentName);
      const textContent = kind === 'text' ? await blob.text() : undefined;

      closePreviewAttachment();
      setPreviewAttachment({
        fileName: item.attachmentName,
        mimeType: resolvedMime,
        blobUrl,
        textContent,
      });
    } catch {
      setAttachmentError('Network error while opening attachment.');
    } finally {
      setAttachmentLoadingId(null);
    }
  };

  if (!authToken) {
    return (
      <section className="min-h-[70vh] bg-[#F3F6FA] py-16">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1120] text-cyan-400">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
              {setupRequired ? 'Claim Owner Studio' : 'Twistsystech Owner Studio'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {setupRequired
                ? 'Set an owner password (minimum 8 characters) to manage contact details, projects, testimonials, and incoming customer enquiries.'
                : 'Sign in with your owner passcode to manage website content and view submitted IT service requests.'}
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                <p>{authError}</p>
                {setupRequired === null && (
                  <button
                    type="button"
                    onClick={() => void checkAuthStatus()}
                    disabled={checkingStatus}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-800 hover:bg-red-100/60 disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${checkingStatus ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{checkingStatus ? 'Retrying...' : 'Retry Connection'}</span>
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="owner-password"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {setupRequired ? 'Create Owner Password' : 'Owner Password'}
                </label>
                <input
                  id="owner-password"
                  type="password"
                  required
                  minLength={setupRequired ? 8 : 1}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading || checkingStatus || setupRequired === null}
                className="min-h-[44px] w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                {checkingStatus
                  ? 'Connecting to Server...'
                  : authLoading
                  ? 'Authenticating...'
                  : setupRequired
                  ? 'Set Password & Enter Studio'
                  : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[80vh] bg-[#F3F6FA] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Twistsystech Owner Studio
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Update contact details, services, projects, testimonials, FAQs, and manage enquiries.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeTab !== 'enquiries' && activeTab !== 'guide' && (
              <button
                type="button"
                onClick={handleSaveBundle}
                disabled={saving}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAuthToken('')}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign Out
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}
        {saveError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {saveError}
          </div>
        )}

        {/* Studio Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {[
            { id: 'enquiries' as StudioTab, label: `Enquiries (${enquiries.length})` },
            { id: 'settings' as StudioTab, label: 'Contact & Toggles' },
            { id: 'services' as StudioTab, label: 'Services' },
            { id: 'projects' as StudioTab, label: 'Portfolio Projects' },
            { id: 'testimonials' as StudioTab, label: 'Testimonials' },
            { id: 'faqs' as StudioTab, label: 'FAQs' },
            { id: 'guide' as StudioTab, label: 'Setup & Deployment' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#0B1120] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="mt-6">
          {activeTab === 'enquiries' && (
            <div className="space-y-4">
              {attachmentError && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                >
                  <span>{attachmentError}</span>
                  <button
                    type="button"
                    onClick={() => setAttachmentError('')}
                    className="font-semibold hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}
              {enquiries.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                  <Inbox className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-slate-600">
                    No customer enquiries submitted yet.
                  </p>
                </div>
              ) : (
                enquiries.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-xs text-slate-500 tabular-nums">
                          {item.referenceCode} · {new Date(item.createdAt).toLocaleString()}
                        </p>
                        <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                          {item.fullName} — {item.serviceRequired}
                        </h2>
                        <p className="mt-1 text-xs text-slate-600">
                          {item.clientType} · {item.location} · Preferred:{' '}
                          {item.preferredContactMethod}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Status for ${item.referenceCode}`}
                          value={item.status}
                          onChange={(e) =>
                            handleEnquiryStatusChange(
                              item.id,
                              e.target.value as EnquiryStatus,
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          <option value="new">New</option>
                          <option value="in-review">In Review</option>
                          <option value="responded">Responded</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteEnquiry(item.id)}
                          aria-label={`Delete enquiry ${item.referenceCode}`}
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-4 rounded-xl bg-[#F3F6FA] p-4 text-sm text-slate-700">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                      <div className="flex flex-wrap gap-x-6 gap-y-1">
                        <span>Phone: {item.phoneNumber}</span>
                        <span>Email: {item.emailAddress}</span>
                      </div>

                      {item.attachmentName && (
                        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-[#F3F6FA] px-3 py-1.5">
                          <Paperclip className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                          <span className="font-medium text-slate-800">
                            {item.attachmentName}
                          </span>
                          <button
                            type="button"
                            disabled={attachmentLoadingId === item.id}
                            onClick={() => void handleOpenAttachment(item, 'view')}
                            className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-semibold text-blue-700 ring-1 ring-slate-200 hover:bg-blue-50 disabled:opacity-50"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {attachmentLoadingId === item.id ? 'Loading...' : 'View'}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={attachmentLoadingId === item.id}
                            onClick={() => void handleOpenAttachment(item, 'download')}
                            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'settings' && bundle && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Official Business Contact Details
                  </h2>
                </div>

                {[
                  { label: 'Phone Number', key: 'phoneNumber' as const },
                  {
                    label: 'WhatsApp Number (include country code, e.g. +233...)',
                    key: 'whatsappNumber' as const,
                  },
                  { label: 'Business Email', key: 'businessEmail' as const },
                  { label: 'Location', key: 'location' as const },
                  { label: 'Support Hours', key: 'supportHours' as const },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-semibold text-slate-700">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={bundle.config[field.key]}
                      onChange={(e) =>
                        setBundle({
                          ...bundle,
                          config: { ...bundle.config, [field.key]: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Feature Toggles
                  </h2>

                  <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bundle.config.enableCctvService}
                      onChange={(e) =>
                        setBundle({
                          ...bundle,
                          config: {
                            ...bundle.config,
                            enableCctvService: e.target.checked,
                          },
                        })
                      }
                      className="mt-1 h-4 w-4"
                    />
                    <div>
                      <span className="block text-sm font-semibold text-slate-900">
                        Show Service 08: CCTV &amp; Smart Technology Installation
                      </span>
                      <span className="text-xs text-slate-500">
                        Uncheck to hide CCTV services when not actively offered.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bundle.config.showTestimonials}
                      onChange={(e) =>
                        setBundle({
                          ...bundle,
                          config: {
                            ...bundle.config,
                            showTestimonials: e.target.checked,
                          },
                        })
                      }
                      className="mt-1 h-4 w-4"
                    />
                    <div>
                      <span className="block text-sm font-semibold text-slate-900">
                        Publish Verified Client Testimonials Section
                      </span>
                      <span className="text-xs text-slate-500">
                        When disabled (or when only sample placeholders exist), the public
                        site displays &ldquo;Committed to Reliable Service&rdquo; instead.
                      </span>
                    </div>
                  </label>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Social Media Links (Leave blank if not yet active)
                  </h2>
                  {(['facebook', 'instagram', 'linkedin', 'tiktok'] as const).map(
                    (platform) => (
                      <div key={platform}>
                        <label className="block text-xs font-semibold capitalize text-slate-700">
                          {platform} URL
                        </label>
                        <input
                          type="url"
                          placeholder={`https://${platform}.com/...`}
                          value={bundle.config.socials[platform]}
                          onChange={(e) =>
                            setBundle({
                              ...bundle,
                              config: {
                                ...bundle.config,
                                socials: {
                                  ...bundle.config.socials,
                                  [platform]: e.target.value,
                                },
                              },
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'services' && bundle && (
            <div className="space-y-4">
              {bundle.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold text-blue-600">
                      Service {srv.number}
                    </span>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={srv.enabled}
                        onChange={(e) => {
                          const next = [...bundle.services];
                          next[idx] = { ...srv, enabled: e.target.checked };
                          setBundle({ ...bundle, services: next });
                        }}
                      />
                      <span>Active on Website</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Title
                      </label>
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => {
                          const next = [...bundle.services];
                          next[idx] = { ...srv, title: e.target.value };
                          setBundle({ ...bundle, services: next });
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Pricing / Quotation Note
                      </label>
                      <input
                        type="text"
                        value={srv.pricingNote}
                        onChange={(e) => {
                          const next = [...bundle.services];
                          next[idx] = { ...srv, pricingNote: e.target.value };
                          setBundle({ ...bundle, services: next });
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={srv.description}
                      onChange={(e) => {
                        const next = [...bundle.services];
                        next[idx] = { ...srv, description: e.target.value };
                        setBundle({ ...bundle, services: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'projects' && bundle && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setBundle({
                      ...bundle,
                      projects: [
                        ...bundle.projects,
                        {
                          id: `proj-${Date.now()}`,
                          title: 'New Twistsystech Project',
                          category: 'Networking',
                          shortDescription: 'Describe the completed technical solution.',
                          scopeSummary: 'Full details of equipment installed and outcome.',
                          imageUrl:
                            '/src/assets/images/project_office_network_1795944768627.jpg',
                          isSamplePlaceholder: false,
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1120] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Real Project</span>
                </button>
              </div>

              {bundle.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={proj.isSamplePlaceholder}
                        onChange={(e) => {
                          const next = [...bundle.projects];
                          next[idx] = {
                            ...proj,
                            isSamplePlaceholder: e.target.checked,
                          };
                          setBundle({ ...bundle, projects: next });
                        }}
                      />
                      <span>Mark as Sample Placeholder</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setBundle({
                          ...bundle,
                          projects: bundle.projects.filter((p) => p.id !== proj.id),
                        })
                      }
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove Project
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Project Title
                      </label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) => {
                          const next = [...bundle.projects];
                          next[idx] = { ...proj, title: e.target.value };
                          setBundle({ ...bundle, projects: next });
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Category
                      </label>
                      <select
                        value={proj.category}
                        onChange={(e) => {
                          const next = [...bundle.projects];
                          next[idx] = {
                            ...proj,
                            category: e.target.value as ProjectCategory,
                          };
                          setBundle({ ...bundle, projects: next });
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {PROJECT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Image Path / URL
                    </label>
                    <input
                      type="text"
                      value={proj.imageUrl}
                      onChange={(e) => {
                        const next = [...bundle.projects];
                        next[idx] = { ...proj, imageUrl: e.target.value };
                        setBundle({ ...bundle, projects: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Short Description
                    </label>
                    <textarea
                      rows={2}
                      value={proj.shortDescription}
                      onChange={(e) => {
                        const next = [...bundle.projects];
                        next[idx] = { ...proj, shortDescription: e.target.value };
                        setBundle({ ...bundle, projects: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'testimonials' && bundle && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                <span>
                  Sample testimonials remain hidden from the public website even if toggled
                  on. Only entries with &ldquo;Sample Content&rdquo; unchecked and
                  &ldquo;Published&rdquo; checked appear publicly.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setBundle({
                      ...bundle,
                      testimonials: [
                        ...bundle.testimonials,
                        {
                          id: `test-${Date.now()}`,
                          authorName: '',
                          roleOrContext: '',
                          organization: '',
                          quote: '',
                          isSample: false,
                          published: true,
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1120] px-3 py-2 font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Genuine Testimonial</span>
                </button>
              </div>

              {bundle.testimonials.map((t, idx) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs font-semibold">
                      <label className="inline-flex items-center gap-1.5 text-amber-800">
                        <input
                          type="checkbox"
                          checked={t.isSample}
                          onChange={(e) => {
                            const next = [...bundle.testimonials];
                            next[idx] = { ...t, isSample: e.target.checked };
                            setBundle({ ...bundle, testimonials: next });
                          }}
                        />
                        <span>Sample Content (Never shown publicly)</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-slate-700">
                        <input
                          type="checkbox"
                          checked={t.published}
                          onChange={(e) => {
                            const next = [...bundle.testimonials];
                            next[idx] = { ...t, published: e.target.checked };
                            setBundle({ ...bundle, testimonials: next });
                          }}
                        />
                        <span>Published</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setBundle({
                          ...bundle,
                          testimonials: bundle.testimonials.filter((x) => x.id !== t.id),
                        })
                      }
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Client Full Name"
                      value={t.authorName}
                      onChange={(e) => {
                        const next = [...bundle.testimonials];
                        next[idx] = { ...t, authorName: e.target.value };
                        setBundle({ ...bundle, testimonials: next });
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Role / Service Context"
                      value={t.roleOrContext}
                      onChange={(e) => {
                        const next = [...bundle.testimonials];
                        next[idx] = { ...t, roleOrContext: e.target.value };
                        setBundle({ ...bundle, testimonials: next });
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Organization (optional)"
                      value={t.organization}
                      onChange={(e) => {
                        const next = [...bundle.testimonials];
                        next[idx] = { ...t, organization: e.target.value };
                        setBundle({ ...bundle, testimonials: next });
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Verified client quote..."
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...bundle.testimonials];
                      next[idx] = { ...t, quote: e.target.value };
                      setBundle({ ...bundle, testimonials: next });
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'faqs' && bundle && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setBundle({
                      ...bundle,
                      faqs: [
                        ...bundle.faqs,
                        {
                          id: `faq-${Date.now()}`,
                          question: 'New Question',
                          answer: 'Clear answer here.',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1120] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add FAQ</span>
                </button>
              </div>
              {bundle.faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
                >
                  <div className="flex justify-between gap-4">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...bundle.faqs];
                        next[idx] = { ...faq, question: e.target.value };
                        setBundle({ ...bundle, faqs: next });
                      }}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBundle({
                          ...bundle,
                          faqs: bundle.faqs.filter((f) => f.id !== faq.id),
                        })
                      }
                      className="text-xs font-semibold text-red-600 hover:underline shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...bundle.faqs];
                      next[idx] = { ...faq, answer: e.target.value };
                      setBundle({ ...bundle, faqs: next });
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-5 text-sm leading-relaxed text-slate-700">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Connecting Business Email, WhatsApp, Domain &amp; Hosting
              </h2>
              <ol className="list-decimal space-y-3 pl-5">
                <li>
                  <strong>WhatsApp &amp; Phone:</strong> Open the <em>Contact &amp; Toggles</em>{' '}
                  tab above and enter your Ghana WhatsApp number with country code (e.g.{' '}
                  <span className="font-mono">+233 24 XXX XXXX</span>). All WhatsApp buttons
                  across the site will immediately generate direct pre-filled chat links.
                </li>
                <li>
                  <strong>Email Notifications:</strong> Set{' '}
                  <span className="font-mono">BUSINESS_NOTIFICATION_EMAIL</span> and an HTTPS{' '}
                  <span className="font-mono">ENQUIRY_WEBHOOK_URL</span> (such as Resend,
                  Formspree, or your mail relay endpoint) in your hosting environment secrets
                  to receive instant email alerts whenever someone submits the Contact form.
                </li>
                <li>
                  <strong>Owner Security:</strong> Set{' '}
                  <span className="font-mono">ADMIN_PASSCODE</span> and{' '}
                  <span className="font-mono">SESSION_SECRET</span> in your production
                  environment variables so your Owner Studio password is locked to your
                  deployment secrets.
                </li>
                <li>
                  <strong>Custom Domain &amp; Build:</strong> Run{' '}
                  <span className="font-mono">npm run build</span> and start with{' '}
                  <span className="font-mono">NODE_ENV=production npm start</span>, then
                  point your DNS A/CNAME records for <span className="font-mono">twistsystech.com</span>{' '}
                  (or <span className="font-mono">.com.gh</span>) to your Node hosting
                  service.
                </li>
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Attachment preview: ${previewAttachment.fileName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={closePreviewAttachment}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-[#0B1120] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                <span className="truncate text-sm font-semibold">
                  {previewAttachment.fileName}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewAttachment.blobUrl}
                  download={previewAttachment.fileName}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={closePreviewAttachment}
                  aria-label="Close attachment preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#F3F6FA] p-4">
              {(() => {
                const kind = getAttachmentPreviewKind(
                  previewAttachment.mimeType,
                  previewAttachment.fileName,
                );
                if (kind === 'image') {
                  return (
                    <div className="flex items-center justify-center">
                      <img
                        src={previewAttachment.blobUrl}
                        alt={previewAttachment.fileName}
                        className="max-h-[72vh] w-auto rounded-lg border border-slate-200 bg-white object-contain"
                      />
                    </div>
                  );
                }
                if (kind === 'pdf') {
                  return (
                    <iframe
                      src={previewAttachment.blobUrl}
                      title={previewAttachment.fileName}
                      className="h-[72vh] w-full rounded-lg border border-slate-200 bg-white"
                    />
                  );
                }
                if (kind === 'text') {
                  return (
                    <pre className="max-h-[72vh] overflow-auto rounded-lg border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                      {previewAttachment.textContent ?? ''}
                    </pre>
                  );
                }
                return (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-10 text-center">
                    <FileText className="h-10 w-10 text-slate-400" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-slate-900">
                      Preview is not available in-browser for this document format.
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Use the Download button above to open {previewAttachment.fileName} on your device.
                    </p>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
