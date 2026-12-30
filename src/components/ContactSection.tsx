import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS, PROJECT_TYPE_OPTIONS } from '../data/business';

interface ContactSectionProps {
  selectedProjectType: string;
  onProjectTypeChange: (value: string) => void;
}

export function ContactSection({
  selectedProjectType,
  onProjectTypeChange,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedAddress) return;
    const t = window.setTimeout(() => setCopiedAddress(false), 2200);
    return () => window.clearTimeout(t);
  }, [copiedAddress]);

  const buildMessage = () => {
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanNote = note.trim();
    const lines = [
      `Hello ${BUSINESS.name},`,
      `I would like to book a consultation.`,
      ``,
      `Name: ${cleanName}`,
      `Phone: ${cleanPhone}`,
      `Project Type: ${selectedProjectType}`,
    ];
    if (cleanNote) {
      lines.push(`Details: ${cleanNote}`);
    }
    return lines.join('\n');
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${BUSINESS.name}, ${BUSINESS.address}`);
      setCopiedAddress(true);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setError('Please enter your name so we can address your inquiry.');
      return;
    }
    if (digitsOnly.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setError('');
    const message = buildMessage();
    const waUrl = `https://wa.me/${BUSINESS.whatsappDigits}?text=${encodeURIComponent(message)}`;
    setSubmittedUrl(waUrl);
    setSubmittedSummary(message);

    // Open WhatsApp via a standard anchor element click
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-32 bg-[#0F0F12] border-t border-[#F5F0E8]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium tracking-wide text-[#C9A46C] mb-3">
            Consultation & Direct Inquiry
          </p>
          <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold text-[#F5F0E8] text-balance">
            Start your project conversation directly on WhatsApp.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Verified Studio Contact Information */}
          <div className="lg:col-span-5 flex flex-col justify-between p-7 sm:p-9 rounded-xl border border-[#F5F0E8]/10 bg-[#131317]">
            <div className="space-y-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#F5F0E8]">
                  {BUSINESS.name}
                </h3>
                <p className="mt-1.5 text-sm text-[#9E968B]">{BUSINESS.category}</p>
              </div>

              <div className="space-y-6 pt-6 border-t border-[#F5F0E8]/8">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-4 h-4 text-[#C9A46C] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#9E968B] mb-1">Studio Location</p>
                    <p className="text-sm leading-relaxed text-[#E7DDD0]">{BUSINESS.address}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={handleCopyAddress}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9A46C] hover:text-[#E0BE86] transition-colors cursor-pointer"
                      >
                        {copiedAddress ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Address copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy address
                          </>
                        )}
                      </button>

                      <a
                        href={BUSINESS.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C8C0B4] hover:text-[#F5F0E8] transition-colors"
                      >
                        Open in Maps <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-[#C9A46C] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#9E968B] mb-1">Telephone</p>
                    <a
                      href={`tel:${BUSINESS.phoneTel}`}
                      className="text-base font-medium text-[#F5F0E8] hover:text-[#C9A46C] transition-colors tabular-nums"
                    >
                      {BUSINESS.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="w-4 h-4 text-[#C9A46C] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#9E968B] mb-1">Listed Hours</p>
                    <p className="text-sm text-[#E7DDD0]">
                      {BUSINESS.hoursStatus}
                      <span className="mx-2 text-[#9E968B]/50" aria-hidden="true">
                        ·
                      </span>
                      {BUSINESS.hoursDetail}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#F5F0E8]/8">
              <a
                href={`tel:${BUSINESS.phoneTel}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#F5F0E8] bg-[#1C1C22] hover:bg-[#25252D] border border-[#F5F0E8]/14 hover:border-[#C9A46C]/45 rounded-md transition-colors duration-200 tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#C9A46C]" />
                Call Now · {BUSINESS.phoneDisplay}
              </a>
            </div>
          </div>

          {/* Right Column: Interactive WhatsApp Consultation Form */}
          <div className="lg:col-span-7 p-7 sm:p-9 rounded-xl border border-[#F5F0E8]/10 bg-[#131317] flex flex-col justify-between">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="consult-name"
                    className="block text-xs font-medium text-[#C8C0B4] mb-2"
                  >
                    Your Name
                  </label>
                  <input
                    id="consult-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#6F685F] bg-[#0B0B0D] border border-[#F5F0E8]/14 focus:border-[#C9A46C] rounded-md transition-colors focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="consult-phone"
                    className="block text-xs font-medium text-[#C8C0B4] mb-2"
                  >
                    Phone Number
                  </label>
                  <input
                    id="consult-phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="e.g. 98765 43210"
                    className="w-full px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#6F685F] bg-[#0B0B0D] border border-[#F5F0E8]/14 focus:border-[#C9A46C] rounded-md transition-colors tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="consult-project"
                  className="block text-xs font-medium text-[#C8C0B4] mb-2"
                >
                  Project Type
                </label>
                <select
                  id="consult-project"
                  name="projectType"
                  value={selectedProjectType}
                  onChange={(e) => onProjectTypeChange(e.target.value)}
                  className="w-full px-4 py-3 text-sm text-[#F5F0E8] bg-[#0B0B0D] border border-[#F5F0E8]/14 focus:border-[#C9A46C] rounded-md transition-colors focus:outline-none"
                >
                  {PROJECT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0B0B0D] text-[#F5F0E8]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="consult-note"
                  className="block text-xs font-medium text-[#C8C0B4] mb-2"
                >
                  Brief Project Notes <span className="text-[#8D857B]">(Optional)</span>
                </label>
                <textarea
                  id="consult-note"
                  name="note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share your location, approximate area, or goals..."
                  className="w-full px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#6F685F] bg-[#0B0B0D] border border-[#F5F0E8]/14 focus:border-[#C9A46C] rounded-md transition-colors resize-none focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-[#F2B8A2] bg-[#2A1914] border border-[#E07A5F]/30 px-4 py-2.5 rounded-md"
                >
                  {error}
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="submit"
                  className="cta-glow inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B0B0D] bg-[#C9A46C] hover:bg-[#E0BE86] rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Inquiry on WhatsApp
                </button>
                <span className="text-xs text-[#8D857B] tabular-nums">
                  Opens WhatsApp to {BUSINESS.phoneDisplay}
                </span>
              </div>
            </form>

            {submittedUrl && submittedSummary && (
              <div className="mt-7 pt-6 border-t border-[#F5F0E8]/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs font-medium text-[#C9A46C]">
                    Inquiry prepared for WhatsApp ({BUSINESS.phoneDisplay})
                  </p>
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F0E8] underline underline-offset-4 hover:text-[#C9A46C] transition-colors"
                  >
                    Open WhatsApp link manually <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <pre className="mt-3 p-3.5 rounded-md bg-[#0B0B0D] border border-[#F5F0E8]/8 text-xs text-[#B5ADA2] whitespace-pre-wrap font-mono leading-relaxed">
                  {submittedSummary}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
