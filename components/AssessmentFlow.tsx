
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, 
  ArrowRight, 
  ArrowLeft, 
  Building2, 
  Info, 
  Loader2, 
  CheckCircle2, 
  TrendingDown,
  Calendar,
  Download,
  Zap
} from 'lucide-react';
import { STATES, DISCOMS } from '../constants';
import { AssessmentData, ReportResult, AppRoute } from '../types';
import { generateEnergyInsights } from '../services/geminiService';

const AssessmentFlow: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AssessmentData>({
    state: '',
    discom: '',
    consumerNumber: '',
    billFile: null,
    siteName: '',
    address: '',
    connectionType: 'HT',
    contractDemand: '',
    chargerCount: '',
    monthlyUnits: ''
  });
  const [report, setReport] = useState<ReportResult | null>(null);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: '', company: '', email: '' });

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const startProcessing = async () => {
    setLoading(true);
    setStep(3);
    // Simulate complex modelling
    await new Promise(r => setTimeout(r, 4000));
    const result = await generateEnergyInsights(data);
    setReport(result);
    setLoading(false);
    setStep(4);
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLeadCaptured(true);
    setStep(5);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-10 pb-20">
      <div className="max-w-3xl mx-auto px-4">
        {/* Progress Bar */}
        {step < 3 && (
          <div className="mb-12">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Step {step} of 2</span>
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{step === 1 ? 'Energy Profile' : 'Site Configuration'}</span>
            </div>
            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 transition-all duration-500 ease-out" 
                style={{ width: `${(step / 2) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Step 1: Upload & Identity */}
        {step === 1 && (
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-3xl font-bold text-[#0a192f] mb-2 text-center">Start your Assessment</h2>
            <p className="text-slate-500 text-center mb-8">Upload a recent bill to let our Energy Desk model your savings.</p>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">State</label>
                  <select 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none appearance-none bg-slate-50"
                    value={data.state}
                    onChange={(e) => setData({...data, state: e.target.value, discom: ''})}
                  >
                    <option value="">Select State</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">DISCOM</label>
                  <select 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none appearance-none bg-slate-50"
                    value={data.discom}
                    onChange={(e) => setData({...data, discom: e.target.value})}
                    disabled={!data.state}
                  >
                    <option value="">Select DISCOM</option>
                    {(DISCOMS[data.state] || []).map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Consumer Number</label>
                <input 
                  type="text" 
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                  placeholder="As per your bill"
                  value={data.consumerNumber}
                  onChange={(e) => setData({...data, consumerNumber: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Upload Electricity Bill (PDF/JPG)</label>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center bg-slate-50 hover:border-emerald-500 transition-colors group cursor-pointer">
                  <input 
                    type="file" 
                    className="hidden" 
                    id="bill-upload" 
                    onChange={(e) => setData({...data, billFile: e.target.files?.[0] || null})}
                  />
                  <label htmlFor="bill-upload" className="cursor-pointer">
                    <Upload className="mx-auto w-12 h-12 text-slate-300 group-hover:text-emerald-500 transition-colors mb-4" />
                    <p className="text-sm font-medium text-slate-600">
                      {data.billFile ? data.billFile.name : 'Drag and drop or click to upload'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">Recommended: Latest 3 months</p>
                  </label>
                </div>
              </div>

              <button 
                onClick={handleNext}
                disabled={!data.state || !data.discom || !data.consumerNumber}
                className="w-full py-4 bg-[#0a192f] text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue <ArrowRight size={20} />
              </button>
              
              <p className="text-[10px] text-center text-slate-400 uppercase tracking-widest">
                No Upfront Cost • Data Stays Confidential
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Site Details */}
        {step === 2 && (
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 animate-in fade-in slide-in-from-right-4">
            <button onClick={handleBack} className="text-slate-400 hover:text-slate-600 flex items-center gap-1 mb-6 text-sm">
              <ArrowLeft size={16} /> Back
            </button>
            <h2 className="text-3xl font-bold text-[#0a192f] mb-2">Site Configuration</h2>
            <p className="text-slate-500 mb-8">Tell us about your depot to refine the ROI modelling.</p>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Site Name</label>
                  <input 
                    type="text" 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                    placeholder="e.g. Pune Depot A"
                    value={data.siteName}
                    onChange={(e) => setData({...data, siteName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Connection Type</label>
                  <div className="flex bg-slate-50 p-1 rounded-xl border border-gray-200">
                    <button 
                      onClick={() => setData({...data, connectionType: 'LT'})}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${data.connectionType === 'LT' ? 'bg-white shadow text-emerald-600' : 'text-slate-400'}`}
                    >
                      LT Connection
                    </button>
                    <button 
                      onClick={() => setData({...data, connectionType: 'HT'})}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${data.connectionType === 'HT' ? 'bg-white shadow text-emerald-600' : 'text-slate-400'}`}
                    >
                      HT Connection
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Contract Demand (kW/kVA)</label>
                  <input 
                    type="number" 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                    placeholder="e.g. 500"
                    value={data.contractDemand}
                    onChange={(e) => setData({...data, contractDemand: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Avg. Monthly Units (Optional)</label>
                  <input 
                    type="number" 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                    placeholder="kWh"
                    value={data.monthlyUnits}
                    onChange={(e) => setData({...data, monthlyUnits: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">EV Chargers Count (Optional)</label>
                <input 
                  type="number" 
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                  placeholder="Total chargers installed"
                  value={data.chargerCount}
                  onChange={(e) => setData({...data, chargerCount: e.target.value})}
                />
              </div>

              <button 
                onClick={startProcessing}
                className="w-full py-4 bg-accent-green text-white rounded-2xl font-bold text-lg hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                Generate Savings Report <Zap size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Processing */}
        {step === 3 && loading && (
          <div className="bg-[#0a192f] p-12 rounded-3xl shadow-2xl text-center text-white animate-in zoom-in">
            <Loader2 className="w-16 h-16 text-emerald-400 mx-auto animate-spin mb-8" />
            <h2 className="text-3xl font-bold mb-4">Building your Energy Model</h2>
            <div className="space-y-4 max-w-sm mx-auto">
              <div className="flex items-center gap-3 text-emerald-400 text-sm animate-pulse">
                <CheckCircle2 size={16} /> Reading consumption patterns...
              </div>
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <CheckCircle2 size={16} /> Calculating effective ₹/kWh...
              </div>
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <CheckCircle2 size={16} /> Checking Open Access viability...
              </div>
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <CheckCircle2 size={16} /> Generating savings range...
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Results Preview */}
        {step === 4 && report && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white px-6 py-2 rounded-bl-3xl text-sm font-bold flex items-center gap-2">
                <Zap size={16} fill="white" /> AI + Human Verified
              </div>
              
              <div className="mb-10 pt-4">
                <h2 className="text-2xl font-bold text-[#0a192f]">Assessment Results: {data.siteName}</h2>
                <p className="text-slate-500">Based on {data.state} / {data.discom} industrial tariff data.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Current Effective Tariff</p>
                    <p className="text-3xl font-bold text-slate-700">₹{report.currentTariff}<span className="text-sm font-normal text-slate-400"> / kWh</span></p>
                  </div>
                  <TrendingDown className="text-rose-500 w-8 h-8 opacity-20" />
                </div>
                <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-emerald-600 uppercase mb-1">ACS Projected Tariff</p>
                    <p className="text-3xl font-bold text-emerald-700">₹{report.projectedTariff}<span className="text-sm font-normal text-emerald-600"> / kWh</span></p>
                  </div>
                  <Zap className="text-emerald-500 w-8 h-8" fill="rgb(16, 185, 129)" />
                </div>
              </div>

              <div className="bg-slate-900 p-8 rounded-2xl text-white mb-10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold">Total Estimated Savings</h3>
                  <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30">
                    Tier 1 Opportunity
                  </div>
                </div>
                <div className="flex gap-12">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Monthly</p>
                    <p className="text-2xl font-bold text-emerald-400">{report.monthlySavings}</p>
                  </div>
                  <div className="border-l border-white/10 pl-12">
                    <p className="text-xs text-slate-400 mb-1">Annual</p>
                    <p className="text-2xl font-bold text-emerald-400">{report.annualSavings}</p>
                  </div>
                </div>
              </div>

              <div className="mb-10">
                <h4 className="font-bold text-[#0a192f] mb-4 flex items-center gap-2">
                  <Info className="text-emerald-500" size={18} /> Strategic Energy Insights
                </h4>
                <div className="whitespace-pre-line text-slate-600 text-sm leading-relaxed bg-slate-50 p-5 rounded-xl">
                  {report.aiInsights}
                </div>
              </div>

              {/* Lead Gate */}
              <div className="border-t border-gray-100 pt-8 text-center">
                <h4 className="font-bold text-[#0a192f] mb-2">Unlock Full Feasibility PDF</h4>
                <p className="text-sm text-slate-500 mb-6">Enter your details to receive the 12-page breakdown and regulatory roadmap.</p>
                <form onSubmit={handleLeadSubmit} className="max-w-md mx-auto space-y-4">
                  <input 
                    type="text" 
                    required
                    placeholder="Full Name"
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    value={leadForm.name}
                    onChange={e => setLeadForm({...leadForm, name: e.target.value})}
                  />
                  <input 
                    type="text" 
                    required
                    placeholder="Company Name"
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    value={leadForm.company}
                    onChange={e => setLeadForm({...leadForm, company: e.target.value})}
                  />
                  <input 
                    type="email" 
                    required
                    placeholder="Work Email"
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    value={leadForm.email}
                    onChange={e => setLeadForm({...leadForm, email: e.target.value})}
                  />
                  <button className="w-full py-4 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg flex items-center justify-center gap-2">
                    <Download size={20} /> Download Full Report
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Success & Book Call */}
        {step === 5 && (
          <div className="bg-white p-12 rounded-3xl shadow-xl border border-gray-100 text-center animate-in fade-in zoom-in">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="text-emerald-500 w-10 h-10" />
            </div>
            <h2 className="text-3xl font-bold text-[#0a192f] mb-4">Report Sent Successfully</h2>
            <p className="text-slate-500 max-w-sm mx-auto mb-10">
              We've emailed the full PDF to <b>{leadForm.email}</b>. Our Energy Desk has been notified of your site potential.
            </p>
            
            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-[#0a192f] mb-4 flex items-center justify-center gap-2">
                <Calendar size={18} className="text-emerald-500" /> Final Step: Technical Walkthrough
              </h4>
              <p className="text-sm text-slate-500 mb-6">Schedule a 15-min call with our regulatory experts to discuss the rollout roadmap for {data.siteName}.</p>
              <button 
                onClick={() => navigate(AppRoute.Home)}
                className="inline-flex items-center gap-2 bg-[#0a192f] text-white px-8 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md"
              >
                Book Expert Consultation <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentFlow;
