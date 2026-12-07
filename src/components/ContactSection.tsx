import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  Copy,
  Check,
  Building2,
} from 'lucide-react';
import { Project, ServiceItem, SiteContent } from '../types';

interface ContactSectionProps {
  contact: SiteContent['contact'];
  projects: Project[];
  services: ServiceItem[];
  preselectedTopic: string;
  prefilledMessage: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  contact,
  projects,
  services,
  preselectedTopic,
  prefilledMessage,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(preselectedTopic || projects[0]?.nameBn || '');
  const [message, setMessage] = useState(prefilledMessage || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [activePinId, setActivePinId] = useState(contact.mapPins[0]?.id || 'matlab-hq');
  const [copiedAddress, setCopiedAddress] = useState(false);

  useEffect(() => {
    if (preselectedTopic) {
      setTopic(preselectedTopic);
      setSubmitted(false);
    }
  }, [preselectedTopic]);

  useEffect(() => {
    if (prefilledMessage) {
      setMessage(prefilledMessage);
      setSubmitted(false);
    }
  }, [prefilledMessage]);

  const activePin = contact.mapPins.find((p) => p.id === activePinId) || contact.mapPins[0];

  const handleCopyAddress = () => {
    if (!activePin) return;
    navigator.clipboard?.writeText(activePin.address).catch(() => {});
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s-]/g, '');

    if (!name.trim()) {
      setErrorMsg('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(cleanedPhone)) {
      setErrorMsg('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('সঠিক ইমেইল ঠিকানা দিন অথবা ঘরটি খালি রাখুন।');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('অনুগ্রহ করে আপনার বার্তা বা জিজ্ঞাসা সংক্ষেপে লিখুন।');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contact',
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          projectOrTopic: topic,
          message: message.trim(),
        }),
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${contact.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম, চৌধুরী বিল্ডার্সের মতলব ও চাঁদপুর প্রজেক্ট সম্পর্কে জানতে চাই।',
  )}`;

  return (
    <section id="contact" className="bg-[#EFF6FF] border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
            যোগাযোগ · মতলব ও চাঁদপুর অফিস
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug mb-3">
            {contact.heading}
          </h2>
          <p className="text-base text-slate-600">{contact.subtext}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#D3E4FA] rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base sm:text-sm font-bold text-[#0B235E]">{contact.headOfficeTitle}</h3>
                  <p className="text-base sm:text-sm text-slate-600 mt-0.5">{contact.headOfficeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Building2 className="w-5 h-5 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base sm:text-sm font-bold text-[#0B235E]">{contact.branchOfficeTitle}</h3>
                  <p className="text-base sm:text-sm text-slate-600 mt-0.5">{contact.branchOfficeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Phone className="w-5 h-5 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base sm:text-sm font-bold text-[#0B235E]">হটলাইন ও বিক্রয় বিভাগ</h3>
                  <a
                    href={`tel:${contact.hotline.replace(/[\s-]/g, '')}`}
                    className="text-base sm:text-sm font-semibold text-slate-800 hover:text-[#0B235E] font-mono-tabular block mt-0.5"
                  >
                    {contact.hotline}
                  </a>
                  {contact.secondaryPhone && (
                    <a
                      href={`tel:${contact.secondaryPhone.replace(/[\s-]/g, '')}`}
                      className="text-sm sm:text-xs text-slate-500 font-mono-tabular block mt-0.5"
                    >
                      {contact.secondaryPhone} (অফিস)
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Mail className="w-5 h-5 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base sm:text-sm font-bold text-[#0B235E]">ইমেইল</h3>
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-base sm:text-sm text-slate-700 hover:text-[#0B235E] block mt-0.5 break-all"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Clock className="w-5 h-5 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base sm:text-sm font-bold text-[#0B235E]">অফিস সময়সূচি</h3>
                  <p className="text-base sm:text-sm text-slate-600 mt-0.5">{contact.workingHours}</p>
                  <p className="text-sm sm:text-xs text-slate-500 mt-0.5">{contact.workingHoursNote}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#128C7E] hover:bg-[#0e7266] rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>হোয়াটসঅ্যাপে সরাসরি কথা বলুন</span>
                </a>
              </div>
            </div>

            {/* Interactive Chandpur & Matlab Office & Project Site Map */}
            <div className="bg-white border border-[#D3E4FA] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#D3E4FA] flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0B235E]">চাঁদপুর ও মতলব অফিস লোকেশন ম্যাপ</span>
                <span className="text-xs text-slate-500">পিন নির্বাচন করুন</span>
              </div>

              <div className="bg-[#EEF3F8] p-3">
                <svg
                  viewBox="0 0 460 260"
                  className="w-full h-auto rounded-lg bg-[#E4ECF3] border border-[#D3E4FA]"
                  role="img"
                  aria-label="Chandpur and Matlab Office and Site Map"
                >
                  {/* Meghna & Dhonagoda River Schematic */}
                  <path
                    d="M 40 0 Q 75 130 55 260"
                    stroke="#93C5FD"
                    strokeWidth="22"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.7"
                  />
                  <path
                    d="M 65 95 Q 190 85 330 40"
                    stroke="#93C5FD"
                    strokeWidth="12"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.7"
                  />
                  {/* Highway Network */}
                  <g stroke="#FFFFFF" strokeWidth="5.5" fill="none">
                    <path d="M 135 205 L 245 120 L 165 65" />
                    <path d="M 135 205 Q 240 200 410 185" />
                    <path d="M 245 120 L 345 185" />
                  </g>
                  <text x="15" y="135" fill="#1E40AF" fontSize="9.5" fontWeight="600" transform="rotate(-85 15 135)">
                    মেঘনা নদী
                  </text>
                  <text x="245" y="68" fill="#1E40AF" fontSize="9" fontWeight="600">
                    ধনাগোদা নদী
                  </text>

                  {contact.mapPins.map((pin) => {
                    const selected = pin.id === activePin?.id;
                    return (
                      <g
                        key={pin.id}
                        className="cursor-pointer"
                        onClick={() => setActivePinId(pin.id)}
                      >
                        <circle
                          cx={pin.x}
                          cy={pin.y}
                          r={selected ? 15 : 11}
                          fill={selected ? '#0B235E' : '#FFFFFF'}
                          stroke={selected ? '#F6A45D' : '#0B235E'}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={pin.x}
                          cy={pin.y}
                          r={4}
                          fill={selected ? '#F6A45D' : '#0B235E'}
                        />
                        <text
                          x={pin.x}
                          y={pin.y + (selected ? 28 : 23)}
                          textAnchor="middle"
                          fill="#0B235E"
                          fontSize={selected ? '12' : '11'}
                          fontWeight={selected ? '700' : '600'}
                        >
                          {pin.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {activePin && (
                <div className="p-4 flex items-center justify-between gap-3 border-t border-[#D3E4FA] bg-[#EFF6FF]">
                  <div>
                    <p className="text-sm sm:text-xs font-bold text-[#0B235E]">{activePin.label}</p>
                    <p className="text-sm sm:text-xs text-slate-600">{activePin.address}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{activePin.landmark}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm sm:text-xs font-semibold text-[#0B235E] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shrink-0 cursor-pointer"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>ঠিকানা কপি</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#D3E4FA] rounded-xl p-5 sm:p-8">
            <h3 className="text-xl font-bold text-[#0B235E] mb-1">
              সরাসরি বার্তা বা ইনকোয়ারি পাঠান
            </h3>
            <p className="text-base sm:text-sm text-slate-600 mb-6">
              ফ্ল্যাটের প্রাপ্যতা, অফার, মূল্য তালিকা কিংবা নির্মাণ পরামর্শের জন্য নিচের ফর্মটি পূরণ করুন।
            </p>

            {submitted ? (
              <div className="bg-[#EFF6FF] border border-emerald-200 rounded-xl p-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" aria-hidden="true" />
                <h4 className="text-xl font-bold text-[#0B235E]">
                  ধন্যবাদ, আপনার বার্তাটি পৌঁছেছে!
                </h4>
                <p className="text-base sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  জনাব/বেগম <strong>{name}</strong>, আপনার নির্বাচিত বিষয় (<strong>{topic}</strong>) সম্পর্কে আমাদের মতলব ও চাঁদপুর অফিস টিম শীঘ্রই{' '}
                  <span className="font-mono-tabular">{phone}</span> নম্বরে যোগাযোগ করবে।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setPhone('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="inline-flex items-center justify-center px-5 py-3 text-base sm:text-sm font-semibold text-[#0B235E] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  নতুন বার্তা পাঠান
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      আপনার নাম *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="আপনার পূর্ণ নাম লিখুন"
                      className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      মোবাইল নম্বর *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 font-mono-tabular focus:outline-none focus:border-[#0B235E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-email" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      ইমেইল ঠিকানা (ঐচ্ছিক)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      আগ্রহী প্রজেক্ট বা সেবা *
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                    >
                      <optgroup label="প্রজেক্টসমূহ">
                        {projects.map((p) => (
                          <option key={p.id} value={p.nameBn}>
                            {p.nameBn} ({p.areaKey})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="সার্ভিসসমূহ">
                        {services.map((s) => (
                          <option key={s.id} value={s.titleBn}>
                            {s.titleBn}
                          </option>
                        ))}
                      </optgroup>
                      <option value="ফ্লোর ও প্রাইস গাইড কোটেশন">
                        ফ্লোর ও প্রাইস গাইড কোটেশন
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                    আপনার বার্তা *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="আপনার পছন্দের ফ্ল্যাট সাইজ, বাজেট বা নির্মাণ সংক্রান্ত প্রয়োজন লিখুন..."
                    className="w-full p-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                  />
                </div>

                {errorMsg && (
                  <p className="text-sm sm:text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base sm:text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                  <span>{submitting ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
