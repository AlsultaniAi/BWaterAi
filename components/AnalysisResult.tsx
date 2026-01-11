
import React, { useState } from 'react';
import { ChartAnalysis, TradeParameters } from '../types';
import { GoogleGenAI } from "@google/genai";

interface AnalysisResultProps {
  data: ChartAnalysis; 
}

const SimpleExplainer: React.FC<{ text: string }> = ({ text }) => {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const dumbDown = async () => {
    if (explanation) {
      setIsOpen(!isOpen);
      return;
    }
    
    setLoading(true);
    setIsOpen(true);
    try {
      const ai = new GoogleGenAI({ apiKey: (process.env as any).API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Explain this trading insight in plain English for a beginner. 
        If the insight mentions a "retrace", "dip", or "pullback", explain exactly why price needs to drop to that area (e.g., to find more buyers or fill a gap) before it can go higher, or vice-versa. 
        Be direct and informative. 1-2 short sentences maximum.
        
        Insight: "${text}"`,
      });
      setExplanation(response.text || "Could not simplify this.");
    } catch (e) {
      setExplanation("Connection error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inline-block ml-2 align-middle z-[100]">
      <button 
        onClick={(e) => {
          e.stopPropagation();
          dumbDown();
        }}
        className={`w-4 h-4 rounded-full border border-sky-500/40 flex items-center justify-center text-[10px] hover:bg-sky-500/20 transition-all ${isOpen ? 'bg-sky-500 text-black' : 'text-sky-400'}`}
        title="Simplify"
      >
        <i className={`fas ${loading ? 'fa-spinner fa-spin' : (isOpen ? 'fa-times' : 'fa-question')}`}></i>
      </button>
      
      {isOpen && explanation && (
        <div className="fixed md:absolute z-[110] bottom-full left-1/2 -translate-x-1/2 mb-4 w-[280px] p-4 bg-[#0d151e] border border-sky-500/80 rounded-lg shadow-[0_20px_60px_rgba(0,0,0,0.9)] animate-in fade-in zoom-in-95 duration-200">
          <p className="text-[12px] font-bold leading-relaxed text-sky-50/90 text-center">
            {explanation}
          </p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-[10px] border-transparent border-t-[#0d151e]"></div>
        </div>
      )}
    </div>
  );
};

const TradeSetupView: React.FC<{ setup: TradeParameters; isBullish: boolean }> = ({ setup, isBullish }) => (
  <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
    <div className="flex justify-between items-end">
      <div className="flex-1">
        <p className="text-[8px] text-slate-500 uppercase font-bold tracking-widest mb-1">Targets</p>
        <div className="flex flex-wrap gap-1.5">
          {setup.targets.map((t, i) => (
            <span key={i} className={`text-xs font-bold px-2 py-0.5 border rounded ${isBullish ? 'text-emerald-400 bg-emerald-500/5 border-emerald-500/10' : 'text-rose-400 bg-rose-500/5 border-rose-500/10'}`}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">R:R</p>
        <span className="text-sm font-black text-sky-400">{setup.riskRewardRatio}</span>
      </div>
    </div>
    <div>
      <p className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">Stop Loss</p>
      <span className="text-xs font-bold text-rose-500/80">{setup.stopLoss}</span>
    </div>
  </div>
);

const ScenarioCard: React.FC<{ scenario: any; label: string; primary: boolean }> = ({ scenario, label, primary }) => {
  const isBullish = (scenario.bias || '').toLowerCase().includes('bull');
  
  return (
    <div className={`p-6 border rounded-lg transition-all flex flex-col justify-between relative ${primary ? 'bg-sky-500/[0.03] border-sky-500/30 shadow-xl z-[10]' : 'bg-black/40 border-white/5 opacity-80 z-[5]'}`}>
      <div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-[10px] font-black uppercase tracking-widest text-sky-400">{label}</span>
          <span className="text-xl font-black text-white">{scenario.probability}%</span>
        </div>

        <div className="flex items-center gap-2 mb-3">
           <i className={`fas ${isBullish ? 'fa-arrow-up text-emerald-500' : 'fa-arrow-down text-rose-500'} text-lg`}></i>
           <p className="text-sm font-black text-white uppercase tracking-tight">
             {scenario.bias}
           </p>
        </div>

        <p className="text-sm text-white font-bold mb-2 leading-snug">
          {scenario.path}
        </p>

        <div className="relative">
          <p className="text-xs text-slate-400 leading-relaxed font-medium mb-4 pr-6">
            {scenario.logic}
          </p>
          <div className="absolute top-0 right-0">
             <SimpleExplainer text={scenario.logic} />
          </div>
        </div>
      </div>
      
      <TradeSetupView setup={scenario.tradeSetup} isBullish={isBullish} />
    </div>
  );
};

const AnalysisResult: React.FC<AnalysisResultProps> = ({ data }) => {
  const getTrendColor = (trend: string) => {
    const t = trend.toLowerCase();
    if (t.includes('bull')) return 'text-emerald-400';
    if (t.includes('bear')) return 'text-rose-400';
    return 'text-sky-400';
  };

  const getPivots = (path: string) => {
    return path.match(/\d+(\.\d+)?,\d+(\.\d+)?/g) || [];
  };

  return (
    <div className="space-y-8 font-sans pb-24">
      <div className="p-6 rounded-lg glass-panel border-l-4 border-sky-500 bg-white/[0.01] relative">
        <div className="flex justify-between items-start">
          <h3 className="text-[10px] font-black mb-3 text-sky-400 uppercase tracking-widest">Market Summary</h3>
          <SimpleExplainer text={data.summary} />
        </div>
        <p className="text-slate-100 text-lg font-medium leading-snug">
          {data.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-lg glass-panel border border-white/5">
            <h4 className="text-[10px] uppercase tracking-widest text-sky-400 font-bold mb-4">Structural Profile</h4>
            <div className="space-y-4">
               <div>
                <p className="text-[8px] text-slate-500 mb-1 uppercase font-bold">Current Trend</p>
                <span className={`text-2xl font-black ${getTrendColor(data.currentTrend)} uppercase tracking-tighter`}>
                  {data.currentTrend}
                </span>
               </div>
               <div>
                <p className="text-[8px] text-slate-500 mb-2 uppercase font-bold">Price Action Factors</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.structuralConfirmations.map((ind: string, i: number) => (
                    <span key={i} className="text-[9px] bg-white/5 border border-white/10 px-2 py-1 rounded text-slate-300 font-bold uppercase">{ind}</span>
                  ))}
                </div>
               </div>
            </div>
          </div>

          <div className="p-6 rounded-lg border border-sky-500/20 bg-sky-500/5">
             <h4 className="text-[10px] uppercase tracking-widest text-sky-400 font-bold mb-4">Market Signal</h4>
             <div className="flex items-center gap-3">
                <p className={`text-2xl font-black uppercase ${data.signals.type === 'buy' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {data.signals.type}
                </p>
             </div>
             <p className="text-xs text-slate-300 mt-2 font-medium opacity-80">"{data.signals.advice}"</p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
           <h4 className="text-[10px] uppercase tracking-widest text-sky-400 font-bold px-1">Projections</h4>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ScenarioCard scenario={data.scenarios.scenarioA} label="Scenario A" primary={true} />
              <ScenarioCard scenario={data.scenarios.scenarioB} label="Scenario B" primary={false} />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-lg glass-panel border border-white/5 relative">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-[10px] uppercase tracking-widest text-sky-400 font-bold">Levels of Interest</h4>
            <SimpleExplainer text="Specific price levels (Support/Resistance) where the market is likely to pause or reverse because many orders are sitting there." />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="text-[8px] font-black text-rose-500 uppercase tracking-widest opacity-70">Supply / Resistance</p>
              <div className="space-y-2">
                {data.resistanceLevels.map((lvl: string, i: number) => (
                  <div key={i} className="text-lg font-bold text-slate-100 font-sans tracking-tight">{lvl}</div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest opacity-70">Demand / Support</p>
              <div className="space-y-2">
                {data.supportLevels.map((lvl: string, i: number) => (
                  <div key={i} className="text-lg font-bold text-slate-100 font-sans tracking-tight">{lvl}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-lg glass-panel border border-white/5 relative">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-[10px] uppercase tracking-widest text-sky-400 font-bold">Price Objectives</h4>
            <SimpleExplainer text="The short and long-term targets the price is aiming for. These are often areas where previous high-volume selling happened." />
          </div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="block text-[8px] text-slate-500 uppercase font-bold">Short Term</span>
                <span className="text-xl font-black text-sky-400 font-sans tracking-tight">{data.priceTargets.shortTerm}</span>
              </div>
              <div className="space-y-1">
                <span className="block text-[8px] text-slate-500 uppercase font-bold">Extended Goal</span>
                <span className="text-xl font-black text-white font-sans tracking-tight">{data.priceTargets.longTerm}</span>
              </div>
            </div>
            <div className="pt-4 border-t border-white/5 relative">
              <p className="text-[8px] text-slate-500 uppercase font-bold mb-1">Risk Assessment</p>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">"{data.riskLevels}"</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-lg bg-white/[0.02] border border-white/10">
        <h4 className="text-[10px] uppercase tracking-[0.4em] text-sky-400 font-black mb-6">Next Confirmation Triggers</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 border border-emerald-500/20 bg-emerald-500/5 rounded-md">
            <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-2">Bullish Confirmation</p>
            <p className="text-[11px] text-emerald-50/80 font-bold leading-relaxed">{data.whatToWatch.bullishConfirmation}</p>
          </div>
          <div className="p-4 border border-rose-500/20 bg-rose-500/5 rounded-md">
            <p className="text-[8px] font-black text-rose-400 uppercase tracking-widest mb-2">Bearish Invalidation</p>
            <p className="text-[11px] text-rose-50/80 font-bold leading-relaxed">{data.whatToWatch.bearishInvalidation}</p>
          </div>
          <div className="p-4 border border-sky-500/20 bg-sky-500/5 rounded-md">
            <p className="text-[8px] font-black text-sky-400 uppercase tracking-widest mb-2">Key Variable</p>
            <p className="text-[11px] text-sky-50/80 font-bold leading-relaxed">{data.whatToWatch.keyTrigger}</p>
          </div>
        </div>
      </div>

      <div className="p-8 rounded-xl glass-panel border border-sky-500/20 shadow-2xl overflow-hidden bg-black/80 relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 blur-3xl rounded-full -mr-10 -mt-10"></div>
        <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <h4 className="text-[10px] uppercase tracking-widest text-sky-400 font-black">Pattern and structure type</h4>
              <span className="px-2 py-0.5 bg-sky-500/20 text-sky-400 text-[8px] font-black uppercase rounded border border-sky-500/30">
                Confidence: {data.chartPattern.confidence}
              </span>
            </div>
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter leading-none italic">{data.chartPattern.name}</h2>
            <p className="text-slate-300 text-sm leading-relaxed max-w-xl font-medium border-l-2 border-white/10 pl-4">{data.chartPattern.description}</p>
          </div>
          
          <div className="w-full md:w-96 h-64 border border-white/10 rounded-xl bg-[#05070a] relative flex items-center justify-center overflow-hidden shadow-inner">
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #38bdf8 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <svg width="100%" height="100%" viewBox="0 -10 100 120" preserveAspectRatio="none" className="p-8">
               <path 
                 d={data.chartPattern.svgPath} 
                 className="stroke-[2.5] fill-none" 
                 stroke="#38bdf8"
                 strokeLinecap="round"
                 strokeLinejoin="round"
               />
               {getPivots(data.chartPattern.svgPath).map((coord, idx) => {
                 const [x, y] = coord.split(',');
                 return (
                   <g key={idx}>
                     <circle cx={x} cy={y} r="1.5" className="fill-sky-400" />
                   </g>
                 );
               })}
            </svg>
            <div className="absolute bottom-2 right-4 text-[7px] font-black text-slate-600 uppercase tracking-[0.3em]">AI Reconstruction Engine</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;
