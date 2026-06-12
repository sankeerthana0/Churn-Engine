import React, { useState, useEffect } from "react";
import { BusinessRequirement } from "../types";
import { Save, HelpCircle, FileText, TrendingDown, Target, ShieldAlert } from "lucide-react";

interface RequirementsDocProps {
  onRequirementChange: (req: BusinessRequirement) => void;
  activeRequirement: BusinessRequirement;
}

export default function RequirementsDoc({ onRequirementChange, activeRequirement }: RequirementsDocProps) {
  const [localReq, setLocalReq] = useState<BusinessRequirement>({ ...activeRequirement });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setLocalReq({ ...activeRequirement });
  }, [activeRequirement]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onRequirementChange(localReq);
    
    setToastMessage("Requirements successfully synced with analytic metrics!");
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleFieldChange = (field: keyof BusinessRequirement, value: any) => {
    setLocalReq(prev => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toLocaleDateString()
    }));
  };

  return (
    <div id="brd-module" className="bg-white rounded-none border border-[#141414] p-6 shadow-none">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#141414] pb-4 mb-6">
        <div>
          <span className="text-[10px] font-bold text-white bg-[#141414] px-2.5 py-1 rounded-none uppercase tracking-widest font-mono">
            Phase 1: Gathering & Documentation
          </span>
          <h2 className="text-2xl font-serif italic text-slate-900 mt-3 flex items-center gap-2">
            <FileText className="w-5.5 h-5.5 text-[#141414]" /> Business Requirements (BRD)
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-2 sm:mt-0 font-mono uppercase">SYNCED: {localReq.updatedAt}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <p className="text-sm text-slate-700 leading-relaxed mb-6">
            Establishing structured thresholds and success parameters is key to successful retention marketing campaigns. Complete the active business scope profile below. The designated <strong>Risk Threshold</strong> will instantly calibrate active labels on the predictive model.
          </p>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Initiative Title</label>
              <input
                id="req-title"
                type="text"
                value={localReq.title}
                onChange={e => handleFieldChange("title", e.target.value)}
                className="w-full px-4 py-2.5 rounded-none border border-[#141414] text-sm text-slate-800 font-sans focus:ring-0 focus:border-[#141414] focus:outline-none transition-all placeholder:opacity-50"
                placeholder="Enterprise Subscriber Retention Drive"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Business Target & Key Objective</label>
                <textarea
                  id="req-objective"
                  value={localReq.objective}
                  onChange={e => handleFieldChange("objective", e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-none border border-[#141414] text-sm text-slate-700 font-sans focus:ring-0 focus:border-[#141414] focus:outline-none transition-all resize-none placeholder:opacity-50"
                  placeholder="Isolate high-tier, month-to-month contracts logging excessive tech issues for pre-emptive loyalty outreach."
                />
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Primary Churn KPI Goal</label>
                  <input
                    id="req-kpi"
                    type="text"
                    value={localReq.kpiTarget}
                    onChange={e => handleFieldChange("kpiTarget", e.target.value)}
                    className="w-full px-4 py-2.5 rounded-none border border-[#141414] text-sm text-slate-800 focus:ring-0 focus:border-[#141414] focus:outline-none transition-all placeholder:opacity-50"
                    placeholder="Reduce high-risk M2M turnover by 15%"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Critical Target Segment</label>
                  <select
                    id="req-segment"
                    value={localReq.segmentOfInterest}
                    onChange={e => handleFieldChange("segmentOfInterest", e.target.value)}
                    className="w-full px-4 py-2.5 rounded-none border border-[#141414] text-sm text-slate-800 bg-white focus:ring-0 focus:border-[#141414] focus:outline-none transition-all"
                  >
                    <option value="At-Risk Premium">At-Risk Premium (Highest Vulnerability)</option>
                    <option value="Hibernating">Hibernating (Silent Sleepers)</option>
                    <option value="New Onboarders">New Onboarders (Month 1-3)</option>
                    <option value="All Segments">All Segments (General Study)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-[#EBEAE7] p-4 rounded-none border border-[#141414] mt-2">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#FF4444]" />
                  <label className="text-[10px] font-bold text-[#141414] uppercase tracking-widest font-mono">
                    Model Churn Risk Alert Threshold (%)
                  </label>
                </div>
                <span className="text-xs font-bold font-mono text-white bg-[#141414] px-2 py-0.5 rounded-none">
                  {localReq.riskThreshold}%
                </span>
              </div>
              <input
                id="req-threshold"
                type="range"
                min="30"
                max="85"
                step="5"
                value={localReq.riskThreshold}
                onChange={e => handleFieldChange("riskThreshold", Number(e.target.value))}
                className="w-full h-1 bg-[#141414] rounded-none appearance-none cursor-pointer accent-[#141414]"
              />
              <div className="flex justify-between text-[9px] text-[#141414]/60 font-mono mt-1 uppercase">
                <span>30% (Sensitive Alarm)</span>
                <span>55% (Balanced)</span>
                <span>85% (Conservative Alert)</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
              <span className="text-[11px] text-slate-500 leading-normal flex items-start sm:items-center gap-1.5 max-w-md font-mono">
                <HelpCircle className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5 sm:mt-0" />
                These parameters govern local ML classifiers and flag high-risk accounts in cohort analysis.
              </span>
              <button
                id="save-brd-btn"
                type="submit"
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-none text-xs font-bold uppercase tracking-wider text-white bg-[#141414] hover:bg-[#141414]/90 active:bg-black transition-all cursor-pointer w-full sm:w-auto"
              >
                <Save className="w-4 h-4" /> Save & Calibrate Platform
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <div className="bg-[#141414] text-[#E4E3E0] rounded-none p-5 border border-[#141414] shadow-none">
            <h3 className="text-[10px] font-mono font-bold tracking-widest text-[#FF4444] uppercase mb-3">
              Strategic Target KPIs
            </h3>
            <div className="space-y-4 mt-1">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white/10 rounded-none border border-[#E4E3E0]/20">
                  <TrendingDown className="w-4.5 h-4.5 text-[#E4E3E0]" />
                </div>
                <div>
                  <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest">KPI Goal</p>
                  <p className="text-sm font-serif italic mt-1 font-bold">{localReq.kpiTarget || "Set Goal..."}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-white/10 rounded-none border border-[#E4E3E0]/20">
                  <Target className="w-4.5 h-4.5 text-[#E4E3E0]" />
                </div>
                <div>
                  <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest">Target Segment Focus</p>
                  <p className="text-sm font-serif italic mt-1 font-bold">{localReq.segmentOfInterest}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-white/10 rounded-none border border-[#E4E3E0]/20">
                  <ShieldAlert className="w-4.5 h-4.5 text-[#FF4444]" />
                </div>
                <div>
                  <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest">Trigger Sensitivity</p>
                  <p className="text-sm font-serif italic mt-1 font-bold">{localReq.riskThreshold}% Risk Probability</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#EBEAE7] border border-[#141414] rounded-none p-5">
            <h4 className="text-[10px] font-bold text-[#141414] uppercase tracking-widest font-mono mb-2.5 border-b border-[#141414]/20 pb-1.5">
              Methodology Blueprint
            </h4>
            <ol className="text-xs text-slate-700 space-y-2 list-decimal list-inside pl-1 font-sans">
              <li>Define initiative intent and set risk flags</li>
              <li>Query customer logs via the SQL Playground</li>
              <li>Tether cohorts to pinpoint retention friction and dropoff points</li>
              <li>Calibrate and backtest classifier weights</li>
              <li>Query Gemini Copilot for tailored segment campaigns</li>
            </ol>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div id="brd-toast" className="fixed bottom-6 right-6 bg-[#141414] text-white text-xs font-bold font-mono uppercase tracking-wider px-4 py-3 rounded-none shadow-none border border-white flex items-center gap-3 z-50">
          <div className="w-2.5 h-2.5 bg-[#FF4444] animate-pulse" />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
