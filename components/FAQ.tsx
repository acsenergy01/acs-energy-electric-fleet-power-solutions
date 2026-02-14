import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { Plus, Minus, Search, ArrowRight } from 'lucide-react';
import { FAQS } from '../constants';

const FAQ: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const filteredFaqs = useMemo(() => {
    if (!search.trim()) return FAQS;
    const q = search.toLowerCase();
    return FAQS.filter(
      (faq) =>
        faq.q.toLowerCase().includes(q) || faq.a.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="pt-24 pb-12 md:pt-32 md:pb-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0a192f] mb-6">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Quick answers on how ACS Energy works, contracts, eligibility, and rollout.
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="pb-8 bg-white">
        <div className="max-w-2xl mx-auto px-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-slate-50"
            />
          </div>
        </div>
      </section>

      {/* FAQ list */}
      <section className="py-8 pb-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              No questions match your search. Try different keywords or{' '}
              <Link to={AppRoute.Contact} className="text-emerald-600 font-medium hover:underline">
                contact us
              </Link>
              .
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFaqs.map((faq, idx) => {
                const originalIdx = FAQS.indexOf(faq);
                const isActive = activeFaq === originalIdx;
                return (
                  <div
                    key={originalIdx}
                    className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                  >
                    <button
                      onClick={() => setActiveFaq(isActive ? null : originalIdx)}
                      className="w-full flex items-center justify-between p-6 text-left"
                    >
                      <span className="font-bold text-slate-800 pr-4">{faq.q}</span>
                      {isActive ? (
                        <Minus className="text-emerald-500 shrink-0" size={20} />
                      ) : (
                        <Plus className="text-slate-400 shrink-0" size={20} />
                      )}
                    </button>
                    {isActive && (
                      <div className="px-6 pb-6 text-slate-600 text-sm leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* More help */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-[#0a192f] mb-4">
            Still have questions?
          </h2>
          <p className="text-slate-600 mb-8">
            Our Energy Desk can walk you through eligibility, timelines, and contract options.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to={AppRoute.Contact}
              className="inline-flex items-center justify-center gap-2 bg-[#0a192f] text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all"
            >
              Contact Energy Desk <ArrowRight size={18} />
            </Link>
            <Link
              to={AppRoute.Assessment}
              className="inline-flex items-center justify-center gap-2 bg-white text-[#0a192f] border border-gray-200 px-8 py-4 rounded-2xl font-bold hover:border-emerald-500 transition-all"
            >
              Start Assessment
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQ;
