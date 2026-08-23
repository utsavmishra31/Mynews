'use client';

import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export interface ContactPageLayoutProps {
  title: string;
  subtitle: string;
  email: string;
  phone: string;
  address: string;
  officeHours: string;
}

export const ContactPageLayoutBlock = {
  fields: {
    title: { type: 'text' as const, label: 'Page Title' },
    subtitle: { type: 'textarea' as const, label: 'Subtitle / Description' },
    email: { type: 'text' as const, label: 'Newsroom Email' },
    phone: { type: 'text' as const, label: 'Newsroom Phone' },
    address: { type: 'text' as const, label: 'Bureau Address' },
    officeHours: { type: 'text' as const, label: 'Desk Office Hours' },
  },
  defaultProps: {
    title: 'Contact the MyNews Bureau',
    subtitle: 'Have a news tip, investigative lead, or general editorial enquiry? Get in touch with our international desk.',
    email: 'newsroom@mynews.org',
    phone: '+1 (555) 019-2834',
    address: '100 Press Pavilion, Fleet Way, NY 10001',
    officeHours: 'Monday – Friday, 24-Hour International Desk Active',
  },
  render: ({
    title,
    subtitle,
    email,
    phone,
    address,
    officeHours,
  }: ContactPageLayoutProps) => (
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
          <h3 className="text-xl font-bold text-neutral-950 font-serif">Send a Secure News Message</h3>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Your Name</label>
                <input type="text" placeholder="Jane Doe" className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Email Address</label>
                <input type="email" placeholder="jane@example.com" className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Subject / Desk Category</label>
              <select className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950 cursor-pointer">
                <option>General Editorial Enquiry</option>
                <option>Confidential News Tip</option>
                <option>Press Release &amp; Media Kit</option>
                <option>Corrections &amp; Clarifications</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Message Content</label>
              <textarea rows={4} placeholder="Provide story details or information..." className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950"></textarea>
            </div>

            <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs">
              <Send className="w-4 h-4" /> Submit News Message
            </button>
          </form>
        </div>
      </div>
    </div>
  ),
};
