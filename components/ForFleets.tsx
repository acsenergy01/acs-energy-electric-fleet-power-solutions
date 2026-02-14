import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { Bus, Truck, BatteryCharging, ArrowRight, CheckCircle2 } from 'lucide-react';

const USE_CASES = [
  {
    id: 'ebus',
    label: 'E-Bus Depots',
    icon: Bus,
    title: 'Mass-Transit Electrification',
    bullets: [
      'Peak demand charge management to reduce fixed costs',
      'FPPCA and FAC auditing to prevent billing leakage',
      'Captive & Open Access structures for 24/7 reliability',
      'Monthly multi-depot visibility for central finance teams',
    ],
  },
  {
    id: 'logistics',
    label: 'Logistics Fleets',
    icon: Truck,
    title: 'Last-Mile Efficiency',
    bullets: [
      'Same benefits as e-bus: demand management, FAC audit, Open Access',
      'Scalable across multiple warehouses and charging hubs',
      'Single dashboard for energy spend across sites',
      'Aligned with EV transition timelines and capex planning',
    ],
  },
  {
    id: 'hubs',
    label: 'Multi-Site EV Hubs',
    icon: BatteryCharging,
    title: 'Network Scaling',
    bullets: [
      'Aggregated procurement for multiple sites under one structure',
      'State-wise tariff optimisation (Maharashtra, Karnataka, etc.)',
      'Standardised contracts and reporting for investors',
      'Future-ready for storage and solar add-ons',
    ],
  },
];

const ForFleets: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ebus');

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0a192f] mb-6">
            Solutions for Fleets
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Every site has unique tariff structures. We manage the complexity so you can focus on operations 
            and scaling your electric fleet.
          </p>
        </div>
      </section>

      {/* Use case tabs */}
      <section className="py-12 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#0a192f] mb-8 text-center">
            Optimised for High-Usage Scenarios
          </h2>
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {USE_CASES.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#0a192f] text-white'
                    : 'bg-white text-slate-500 hover:bg-slate-100 border border-gray-200'
                }`}
              >
                <tab.icon size={20} /> {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-[2rem] p-8 md:p-12 border border-gray-100 shadow-sm">
            {USE_CASES.map((uc) => (
              <div
                key={uc.id}
                className={activeTab === uc.id ? 'block' : 'hidden'}
              >
                <h3 className="text-2xl md:text-3xl font-bold text-[#0a192f] mb-8">
                  {uc.title}
                </h3>
                <ul className="space-y-4 mb-10">
                  {uc.bullets.map((bullet, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="text-emerald-500 shrink-0 mt-1" size={20} />
                      <span className="text-slate-600">{bullet}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={AppRoute.Assessment}
                  className="inline-flex items-center gap-2 text-[#0a192f] font-bold hover:text-emerald-600 transition-colors"
                >
                  Get a custom roadmap <ArrowRight size={18} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0a192f] mb-12 text-center">
            Who We Serve
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'State transport corporations', desc: 'E-bus depots with HT connections and high energy demand.' },
              { title: 'Logistics & last-mile operators', desc: 'Warehouses and EV charging hubs across multiple states.' },
              { title: 'Fleet & charging networks', desc: 'Multi-site operators seeking aggregated renewable supply.' },
            ].map((item, i) => (
              <div key={i} className="p-6 rounded-2xl border border-gray-100 bg-slate-50/50">
                <h3 className="font-bold text-[#0a192f] mb-2">{item.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#0a192f] text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Get a custom roadmap for your fleet
          </h2>
          <p className="text-slate-400 mb-8">
            Start with an assessment and receive a feasibility report tailored to your sites and DISCOM.
          </p>
          <Link
            to={AppRoute.Assessment}
            className="inline-flex items-center gap-2 bg-emerald-500 text-white px-10 py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg"
          >
            Start Assessment <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default ForFleets;
