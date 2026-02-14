
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  Plus, 
  Minus,
  Bus,
  Truck,
  BatteryCharging
} from 'lucide-react';
import { VALUE_PROPS, STEPS, FAQS, STATES, DISCOMS } from '../constants';

const Landing: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('ebus');
  const [quickForm, setQuickForm] = useState({ state: '', discom: '', consumer: '' });

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-32 md:pb-40 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase border border-emerald-100">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Net Zero Energy Desk
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-[#0a192f] leading-tight">
                Cheaper, cleaner power for <span className="text-emerald-500 underline decoration-emerald-200 underline-offset-8">electric fleets</span>
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
                Upload your electricity bill and get a savings plan for structured renewable power contracts managed end-to-end by our expert energy desk. No upfront cost.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Link to={AppRoute.Assessment} className="w-full sm:w-auto px-8 py-4 bg-[#0a192f] text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2">
                  Start Assessment <ArrowRight size={20} />
                </Link>
                <button className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 font-bold rounded-2xl border border-gray-200 hover:border-emerald-500 transition-all flex items-center justify-center gap-2">
                  Talk to Energy Desk
                </button>
              </div>
            </div>

            {/* Visual Card Mock */}
            <div className="relative group">
              <div className="absolute inset-0 bg-emerald-500/5 blur-3xl rounded-full"></div>
              <div className="relative bg-white p-8 rounded-[2.5rem] shadow-2xl border border-gray-100 transform group-hover:-translate-y-2 transition-transform duration-500">
                <div className="flex justify-between items-start mb-10">
                  <div className="bg-emerald-50 p-3 rounded-2xl">
                    <Zap className="text-emerald-500" size={24} fill="#10b981" />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                    <p className="text-xs font-bold text-emerald-600">Active Saving</p>
                  </div>
                </div>
                <div className="space-y-6 mb-10">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <span className="text-slate-400 text-sm">Current Grid Cost</span>
                    <span className="font-bold text-slate-700 text-lg">₹ 8.50/kWh</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <span className="text-slate-400 text-sm">ACS Projected</span>
                    <span className="font-bold text-emerald-600 text-lg">₹ 6.20/kWh</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Net Savings</span>
                    <span className="font-extrabold text-[#0a192f] text-2xl">28% Reduction</span>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <img key={i} src={`https://picsum.photos/seed/${i}/100/100`} className="w-8 h-8 rounded-full border-2 border-white" alt="Team" />
                    ))}
                  </div>
                  <p className="text-[10px] font-semibold text-slate-500">AI + Human Expert Verified</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Minute Start Inline Form */}
      <section className="py-12 bg-slate-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-gray-100 -mt-20 relative z-10">
            <h3 className="text-2xl font-bold text-[#0a192f] mb-8 text-center md:text-left">Check your potential power savings</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">State</label>
                <select 
                  className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
                  value={quickForm.state}
                  onChange={(e) => setQuickForm({...quickForm, state: e.target.value, discom: ''})}
                >
                  <option value="">State</option>
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">DISCOM</label>
                <select 
                  className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
                  value={quickForm.discom}
                  onChange={(e) => setQuickForm({...quickForm, discom: e.target.value})}
                  disabled={!quickForm.state}
                >
                  <option value="">Select</option>
                  {(DISCOMS[quickForm.state] || []).map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Consumer No.</label>
                <input 
                  type="text" 
                  placeholder="ID Number"
                  className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
                />
              </div>
              <div>
                <Link to={AppRoute.Assessment} className="w-full p-4 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-all text-center block shadow-lg">
                  Generate Assessment
                </Link>
              </div>
            </div>
            <p className="mt-6 text-[11px] text-center text-slate-400 uppercase tracking-[0.2em]">
              Designed for E-Bus Depots, Logistics Hubs, and Charging Networks
            </p>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0a192f] mb-4">Infrastructure-Grade Energy Management</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">We don't just supply power; we engineer a long-term energy strategy for your mission-critical fleet.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {VALUE_PROPS.map((prop, idx) => (
              <div key={idx} className="group p-8 rounded-3xl hover:bg-slate-50 transition-all duration-300 border border-transparent hover:border-gray-100">
                <div className="mb-6 bg-emerald-50 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                  {React.cloneElement(prop.icon as React.ReactElement, { className: 'w-8 h-8' })}
                </div>
                <h4 className="text-xl font-bold text-[#0a192f] mb-4">{prop.title}</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{prop.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-[#0a192f] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-bold mb-4">3 Minutes to Visibility</h2>
              <p className="text-slate-400">Our automated assessment flow analyzes your utility patterns against current state regulations to find optimization gaps.</p>
            </div>
            <Link to={AppRoute.HowItWorks} className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors flex items-center gap-2">
              Learn the full process <ArrowRight size={18} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {STEPS.map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 mb-6">
                  <div className="bg-emerald-500 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold mb-6">
                    {step.id}
                  </div>
                  <h4 className="font-bold text-lg mb-2">{step.title}</h4>
                  <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
                {idx < 3 && <div className="hidden md:block absolute top-1/2 -right-6 w-12 h-px bg-slate-700"></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases (Tabs) */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-[#0a192f] mb-4">Optimized for High-Usage Scenarios</h2>
            <p className="text-slate-500">Every site has unique tariff structures. We manage the complexity.</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {[
              { id: 'ebus', label: 'E-Bus Depots', icon: <Bus size={18} /> },
              { id: 'logistics', label: 'Logistics Fleets', icon: <Truck size={18} /> },
              { id: 'hubs', label: 'Multi-site EV Hubs', icon: <BatteryCharging size={18} /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${activeTab === tab.id ? 'bg-[#0a192f] text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-slate-50 rounded-[3rem] p-8 md:p-12 border border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h3 className="text-3xl font-bold text-[#0a192f]">
                {activeTab === 'ebus' ? 'Mass-transit Electrification' : activeTab === 'logistics' ? 'Last-Mile Efficiency' : 'Network Scaling'}
              </h3>
              <div className="space-y-4">
                {[
                  'Peak demand charge management to reduce fixed costs',
                  'FPPCA and FAC auditing to prevent billing leakage',
                  'Captive & Open Access structures for 24/7 reliability',
                  'Monthly multi-depot visibility for central finance teams'
                ].map((bullet, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="text-emerald-500 shrink-0 mt-1" size={18} />
                    <span className="text-slate-600">{bullet}</span>
                  </div>
                ))}
              </div>
              <Link to={AppRoute.Assessment} className="inline-flex items-center gap-2 text-[#0a192f] font-bold hover:underline">
                Get a custom roadmap <ArrowRight size={18} />
              </Link>
            </div>
            <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-gray-100 p-2">
              <img src="https://picsum.photos/seed/dashboard/800/600" className="rounded-[1.5rem] w-full" alt="Dashboard Mock" />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-[#0a192f] mb-12 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <button 
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-6 text-left"
                >
                  <span className="font-bold text-slate-800">{faq.q}</span>
                  {activeFaq === idx ? <Minus className="text-emerald-500" /> : <Plus className="text-slate-400" />}
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-6 text-slate-500 text-sm leading-relaxed animate-in fade-in duration-300">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="gradient-bg rounded-[3rem] p-12 md:p-24 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-400 via-transparent to-transparent"></div>
            <h2 className="text-4xl md:text-5xl font-bold mb-8 relative z-10">Know your savings before you commit.</h2>
            <p className="text-slate-400 mb-12 max-w-xl mx-auto relative z-10">Get a data-backed feasibility report for your electric fleet depot today. No upfront costs, no obligations.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
              <Link to={AppRoute.Assessment} className="px-10 py-5 bg-accent-green text-white font-bold rounded-2xl hover:bg-emerald-600 transition-all shadow-xl">
                Upload Bill & Start Assessment
              </Link>
              <button className="px-10 py-5 bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold rounded-2xl hover:bg-white/20 transition-all">
                Schedule a Consultation
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
