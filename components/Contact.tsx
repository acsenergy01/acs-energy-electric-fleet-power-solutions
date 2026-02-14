import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { Mail, Phone, MapPin, Send, ArrowRight, CheckCircle2 } from 'lucide-react';

const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="pt-24 pb-12 md:pt-32 md:pb-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0a192f] mb-6">
            Contact Our Energy Desk
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Get in touch for feasibility discussions, regulatory queries, or to schedule a consultation 
            with our energy experts.
          </p>
        </div>
      </section>

      <section className="py-12 pb-24 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact info */}
            <div className="lg:col-span-1 space-y-8">
              <div>
                <h2 className="text-xl font-bold text-[#0a192f] mb-6">
                  Get in touch
                </h2>
                <ul className="space-y-6">
                  <li className="flex items-start gap-4">
                    <div className="bg-emerald-50 p-3 rounded-xl shrink-0">
                      <Mail className="text-emerald-600 w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email</p>
                      <a href="mailto:desk@acsenergy.in" className="text-[#0a192f] font-medium hover:text-emerald-600">
                        desk@acsenergy.in
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="bg-emerald-50 p-3 rounded-xl shrink-0">
                      <Phone className="text-emerald-600 w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Phone</p>
                      <a href="tel:+919876543210" className="text-[#0a192f] font-medium hover:text-emerald-600">
                        +91 98765 43210
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="bg-emerald-50 p-3 rounded-xl shrink-0">
                      <MapPin className="text-emerald-600 w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Office</p>
                      <p className="text-slate-600 text-sm">
                        Ayka Control Systems Energy Infrastructure<br />
                        India
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
              <div className="pt-6 border-t border-gray-200">
                <p className="text-sm text-slate-500 mb-4">
                  Prefer to see your savings first? Start with an assessment and we’ll follow up.
                </p>
                <Link
                  to={AppRoute.Assessment}
                  className="inline-flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700"
                >
                  Start Assessment <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100">
                {submitted ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="text-emerald-600 w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-[#0a192f] mb-2">Message sent</h3>
                    <p className="text-slate-600 mb-8">
                      We’ll get back to you within 1–2 business days.
                    </p>
                    <button
                      type="button"
                      onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', company: '', message: '' }); }}
                      className="text-emerald-600 font-bold hover:underline"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-bold text-[#0a192f] mb-6">
                      Send a message
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Name *</label>
                          <input
                            type="text"
                            name="name"
                            required
                            value={form.name}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                            placeholder="Your name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Email *</label>
                          <input
                            type="email"
                            name="email"
                            required
                            value={form.email}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                            placeholder="you@company.com"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
                          <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                            placeholder="+91"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Company</label>
                          <input
                            type="text"
                            name="company"
                            value={form.company}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                            placeholder="Company name"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Message *</label>
                        <textarea
                          name="message"
                          required
                          value={form.message}
                          onChange={handleChange}
                          rows={5}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
                          placeholder="Tell us about your fleet, sites, or what you’d like to discuss..."
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0a192f] text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg"
                      >
                        <Send size={18} /> Send message
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
