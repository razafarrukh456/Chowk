import React, { useState } from 'react';
import { Calculator, Ruler, Building, HardHat, Info, ArrowRight, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { getConstructionEstimate } from '@/src/services/geminiService';

const InputField = ({ label, icon: Icon, value, onChange, placeholder, type = "number" }: any) => (
  <div className="space-y-2">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
      <Icon className="w-3 h-3" /> {label}
    </label>
    <div className="relative">
      <input 
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-300 font-medium"
      />
    </div>
  </div>
);

export const EstimatorPage = () => {
  const [area, setArea] = useState('');
  const [stories, setStories] = useState('1');
  const [laborType, setLaborType] = useState('Premium');
  const [loading, setLoading] = useState(false);
  const [estimate, setEstimate] = useState<any>(null);

  const handleCalculate = async () => {
    if (!area) return;
    setLoading(true);
    try {
      const result = await getConstructionEstimate(area, stories, laborType);
      setEstimate(result);
    } catch (error) {
      console.error("Estimation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10 pb-20">
      <div className="text-center max-w-2xl mx-auto font-sans">
        <div className="w-16 h-16 bg-blue-600 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-100">
          <Calculator className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">AI Project Estimator</h1>
        <p className="text-slate-500 mt-4 leading-relaxed font-medium">
          Get a professional-grade estimate for your construction project powered by <span className="text-blue-600">Gemini 1.5 Flash</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Input Side */}
        <div className="lg:col-span-12 xl:col-span-5 bg-white border border-slate-100 p-10 rounded-[3rem] shadow-xl shadow-slate-100 space-y-8">
          <InputField label="Total Plot Area (sq. ft.)" icon={Ruler} value={area} onChange={setArea} placeholder="e.g. 1500" />
          
          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Building className="w-3 h-3" /> Number of Stories (Floors)
            </label>
            <div className="grid grid-cols-3 gap-3">
              {['1', '2', '3'].map((n) => (
                <button
                  key={n}
                  disabled={loading}
                  onClick={() => setStories(n)}
                  className={cn(
                    "py-3 rounded-xl text-sm font-bold transition-all border",
                    stories === n 
                      ? "bg-slate-900 text-white border-slate-900 shadow-lg" 
                      : "bg-slate-50 text-slate-500 border-slate-100 hover:border-slate-200"
                  )}
                >
                  {n} Floor{n !== '1' && 's'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <HardHat className="w-3 h-3" /> Construction Quality
            </label>
            <div className="space-y-3">
              {['Standard', 'Premium', 'Luxury'].map((type) => (
                <button
                  key={type}
                  disabled={loading}
                  onClick={() => setLaborType(type)}
                  className={cn(
                    "w-full p-4 rounded-2xl text-sm font-bold transition-all border flex items-center justify-between group",
                    laborType === type 
                      ? "bg-blue-100 text-blue-700 border-blue-600" 
                      : "bg-white text-slate-500 border-slate-100 hover:border-blue-200"
                  )}
                >
                  <span>{type} Finish</span>
                  <div className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                    laborType === type ? "border-blue-600 bg-blue-600" : "border-slate-100 group-hover:border-blue-200"
                  )}>
                    {laborType === type && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={handleCalculate}
            disabled={!area || loading}
            className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-bold text-lg shadow-2xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed group active:scale-95 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing Market Rates...</>
            ) : (
              <>Calculate AI Estimate <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
            )}
          </button>
        </div>

        {/* Results Side */}
        <div className="lg:col-span-12 xl:col-span-7 space-y-8">
          {!estimate ? (
            <div className="h-full bg-slate-100/50 rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-20 text-center space-y-6">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-slate-300 shadow-sm">
                <Info className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-400">Ready to Estimate</h3>
                <p className="text-sm text-slate-400 mt-2 max-w-xs">Fill in your project details on the left to see a full AI-powered budget breakdown.</p>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-5 duration-500 space-y-8">
              {/* Grand Total */}
              <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-blue-200 flex flex-col md:flex-row md:items-center justify-between gap-8 relative overflow-hidden">
                <div className="relative z-10">
                  <p className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> AI Generated Estimate
                  </p>
                  <h2 className="text-5xl font-black">${estimate.totalEstimatedCost.toLocaleString()}</h2>
                  <p className="text-slate-400 text-sm mt-4 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Estimated Timeline: {estimate.timelineMonths} Months
                  </p>
                </div>
                <button className="relative z-10 px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl whitespace-nowrap">
                  Save Estimate
                </button>
                {/* Decor */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(estimate.breakdown || []).map((item: any, i: number) => (
                  <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 text-blue-600 font-bold">
                        {item.percentage}%
                      </div>
                      <h4 className="text-lg font-bold text-slate-900 text-right">${item.cost.toLocaleString()}</h4>
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm">{item.category}</h5>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.details}</p>
                    </div>
                  </div>
                ))}
              </div>

              {estimate.expertTips && (
                <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-500" /> Expert Tips from Gemini
                  </h3>
                  <div className="space-y-3">
                    {estimate.expertTips.map((tip: string, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-8 bg-slate-100 rounded-[2.5rem] border border-slate-200 flex items-start gap-4">
                <Info className="w-6 h-6 text-slate-400 flex-shrink-0" />
                <p className="text-[10px] text-slate-500 leading-relaxed uppercase font-bold tracking-tight">
                  <span className="font-black text-slate-900">Market Disclaimer:</span> This is an AI-generated model estimate. Material prices fluctuate daily. We recommend using our <span className="text-blue-600">Material Store</span> to lock in current rates or connecting with a <span className="text-blue-600">Verified Contractor</span> for a formal site-verified quote.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
