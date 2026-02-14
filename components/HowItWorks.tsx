import React from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { STEPS, VALUE_PROPS } from '../constants';

const HowItWorks: React.FC = () => {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0a192f] mb-6">
            How ACS Energy Works
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            From your electricity bill to a managed renewable power contract in four clear steps. 
            No upfront cost, no operational hassle.
          </p>
        </div>
      </section>

      {/* 4 Steps */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0a192f] mb-12 text-center">
            3 Minutes to Visibility
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-shadow h-full">
                  <div className="bg-emerald-500 w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg mb-4">
                    {step.id}
                  </div>
                  <h3 className="font-bold text-[#0a192f] mb-2">{step.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-px bg-slate-200" />
                )}
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              to={AppRoute.Assessment}
              className="inline-flex items-center gap-2 bg-[#0a192f] text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg"
            >
              Start Your Assessment <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0a192f] mb-4 text-center">
            Why Fleets Choose ACS
          </h2>
          <p className="text-slate-500 text-center max-w-xl mx-auto mb-16">
            Infrastructure-grade energy management with long-term visibility and zero CAPEX.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {VALUE_PROPS.map((prop, idx) => (
              <div
                key={idx}
                className="p-8 rounded-3xl border border-gray-100 hover:border-emerald-100 hover:bg-emerald-50/30 transition-all"
              >
                <div className="bg-emerald-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-emerald-500">
                  {React.cloneElement(prop.icon as React.ReactElement, { className: 'w-8 h-8' })}
                </div>
                <h3 className="text-xl font-bold text-[#0a192f] mb-3">{prop.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{prop.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Detail */}
      <section className="py-20 bg-[#0a192f] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-12 text-center">
            End-to-End Process
          </h2>
          <ul className="space-y-8">
            {[
              { title: 'Upload bill & site details', detail: 'Share your latest electricity bill and depot connection info. We keep data confidential.' },
              { title: 'AI + expert analysis', detail: 'Our Energy Desk models your effective tariff and Open Access viability for your state and DISCOM.' },
              { title: 'Savings report & roadmap', detail: 'Receive a feasibility report with projected savings and a regulatory rollout roadmap.' },
              { title: 'Managed contract rollout', detail: 'We handle power procurement, regulatory filings, and operations; you get stable, green power.' },
            ].map((item, i) => (
              <li key={i} className="flex gap-4">
                <CheckCircle2 className="shrink-0 text-emerald-400 mt-1" size={24} />
                <div>
                  <h3 className="font-bold text-lg mb-1">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="text-center mt-14">
            <Link
              to={AppRoute.Contact}
              className="inline-flex items-center gap-2 text-emerald-400 font-bold hover:text-emerald-300 transition-colors"
            >
              Talk to the Energy Desk <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-[#0a192f] mb-4">
            Ready to see your savings?
          </h2>
          <p className="text-slate-600 mb-8">
            Upload your bill and get a custom feasibility report in 24–72 hours.
          </p>
          <Link
            to={AppRoute.Assessment}
            className="inline-block bg-emerald-500 text-white px-10 py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg"
          >
            Start Assessment
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;
