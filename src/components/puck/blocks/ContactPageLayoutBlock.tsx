'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, ArrowRight } from 'lucide-react';

export interface ContactPageLayoutProps {
  title: string;
  subtitle: string;
  email: string;
  phone: string;
  address: string;
  officeHours: string;
  thankYouTitle?: string;
  thankYouMessage?: string;
}

export const ContactPageLayoutComponent = ({
  title,
  subtitle,
  email,
  phone,
  address,
  officeHours,
  thankYouTitle = 'Thank you!',
  thankYouMessage = 'Your message has been submitted successfully. Our team will get back to you soon.',
}: ContactPageLayoutProps) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
    topic: 'Feedback',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    } catch (err) {
      console.warn('Failed to submit contact form:', err);
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }
  };

  const handleReset = () => {
    setFormData({
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      topic: 'Feedback',
      message: '',
    });
    setIsSubmitted(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-serif text-neutral-900 space-y-12">
      {/* Header */}
      <div className="border-b-2 border-neutral-950 pb-6 space-y-2">
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-neutral-950">{title}</h1>
        <p className="text-neutral-600 text-base max-w-2xl">{subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Details Card */}
        <div className="lg:col-span-5 bg-neutral-950 text-white rounded-2xl p-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Bureau Information</h2>

            <div className="space-y-4 text-sm font-sans">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-neutral-400 uppercase tracking-wider font-bold">Email</div>
                  <div className="font-semibold">{email}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-neutral-400 uppercase tracking-wider font-bold">Phone</div>
                  <div className="font-semibold">{phone}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-neutral-400 uppercase tracking-wider font-bold">Address</div>
                  <div className="font-semibold">{address}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-neutral-800 text-xs text-neutral-400 font-sans">
            <strong>Desk Hours:</strong> {officeHours}
          </div>
        </div>

        {/* Interactive Contact Form */}
        <div className="lg:col-span-7 bg-neutral-50 border border-neutral-200 rounded-2xl p-8 space-y-6 shadow-xs font-sans">
          {isSubmitted ? (
            <div className="py-12 px-4 text-center space-y-5 animate-fade-in">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-neutral-950 font-serif">{thankYouTitle}</h3>
                <p className="text-neutral-600 text-sm max-w-md mx-auto leading-relaxed">
                  {thankYouMessage}
                </p>
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Send another message <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3 className="text-xl font-bold text-neutral-950 font-serif">Send Us a Message</h3>

              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      placeholder="John"
                      className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      placeholder="Doe"
                      className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john.doe@example.com"
                      className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                    What is this about?
                  </label>
                  <select
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950 cursor-pointer"
                  >
                    <option value="Feedback">Feedback</option>
                    <option value="Advertise with us">Advertise with us</option>
                    <option value="complaint">complaint</option>
                    <option value="other">other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                    Write your message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Write your message here..."
                    className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <Send className="w-4 h-4" /> Submit
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const ContactPageLayoutBlock = {
  fields: {
    title: { type: 'text' as const, label: 'Page Title' },
    subtitle: { type: 'textarea' as const, label: 'Subtitle / Description' },
    email: { type: 'text' as const, label: 'Newsroom Email' },
    phone: { type: 'text' as const, label: 'Newsroom Phone' },
    address: { type: 'text' as const, label: 'Bureau Address' },
    officeHours: { type: 'text' as const, label: 'Desk Office Hours' },
    thankYouTitle: { type: 'text' as const, label: 'Thank You Heading' },
    thankYouMessage: { type: 'textarea' as const, label: 'Thank You Message' },
  },
  defaultProps: {
    title: 'Contact the MyNews Bureau',
    subtitle: 'Have a news tip, investigative lead, or general editorial enquiry? Get in touch with our international desk.',
    email: 'newsroom@mynews.org',
    phone: '+1 (555) 019-2834',
    address: '100 Press Pavilion, Fleet Way, NY 10001',
    officeHours: 'Monday – Friday, 24-Hour International Desk Active',
    thankYouTitle: 'Thank you!',
    thankYouMessage: 'Your message has been submitted successfully. Our team will get back to you soon.',
  },
  render: (props: ContactPageLayoutProps) => <ContactPageLayoutComponent {...props} />,
};

