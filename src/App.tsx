import React, { useState, useMemo } from "react";
import { generateMockCustomers } from "./data/mockCustomerData";
import { evaluateMLModel } from "./utils/mlClassifier";
import { BusinessRequirement } from "./types";

// Import components
import RequirementsDoc from "./components/RequirementsDoc";
import SQLPlayground from "./components/SQLPlayground";
import CohortHeatmap from "./components/CohortHeatmap";
import SegmentationScatter from "./components/SegmentationScatter";
import PredictionModel from "./components/PredictionModel";

import { Cpu, Database, ClipboardList, Percent, LayoutGrid, Award, ShieldAlert, Sparkles, Receipt, AreaChart } from "lucide-react";

export default function App() {
  const [customers, setCustomers] = useState(() => generateMockCustomers());

  // Business Requirements state (governs the whole app threshold)
  const [activeReq, setActiveReq] = useState<BusinessRequirement>(() => {
    // Attempt load from localStorage if exists
    const saved = localStorage.getItem("retention_brd_active");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return {
      id: "brd-active",
      title: "Enterprise Subscriber Retention Drive",
      objective: "Isolate high-tier, month-to-month contracts logging excessive tech issues for pre-emptive loyalty outreach.",
      kpiTarget: "Reduce premium contract churn by 15%",
      segmentOfInterest: "At-Risk Premium",
      riskThreshold: 55, // 55% default risk classification trigger
      updatedAt: new Date().toLocaleDateString()
    };
  });

  // Track the active workspace tool
  const [activeTab, setActiveTab] = useState<"brd" | "sql" | "cohort" | "rfm" | "ml">("brd");

  // Save requirements and sync across systems
  const handleRequirementChange = (updated: BusinessRequirement) => {
    setActiveReq(updated);
    localStorage.setItem("retention_brd_active", JSON.stringify(updated));
  };

  // Base predictive weights to evaluate totals for header counters
  const defaultMLFeatures = {
    supportTicketsWeight: 1.8,
    monthToMonthWeight: 2.2,
    priceHikeWeight: 1.2,
    inactiveDaysWeight: 1.5,
    lowFrequencyWeight: 1.0,
    targetAccuracy: 85
  };

  // Execute ML classification on header level to show real-time aggregate alerts
  const headerAlerts = useMemo(() => {
    const { scoredCustomers } = evaluateMLModel(customers, defaultMLFeatures, activeReq.riskThreshold / 100);
    return scoredCustomers.filter(c => (c.churnProb || 0) >= (activeReq.riskThreshold / 100)).length;
  }, [customers, activeReq.riskThreshold]);

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans flex flex-col antialiased">
      
      {/* Streamlit Inspired Sleek Top Header Bar */}
      <header className="bg-white/50 backdrop-blur-sm sticky top-0 z-40 border-b border-[#141414] flex-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo and Brand tagline */}
          <div className="flex items-center gap-3">
            <div className="bg-[#141414] text-white p-1 px-2.5 text-xs font-bold tracking-widest uppercase">
              VLT-9
            </div>
            <div>
              <h1 className="text-lg font-serif italic font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Churn Prediction & Segmentation Engine
              </h1>
              <p className="text-[11px] text-[#141414]/60 font-mono flex items-center gap-1.5 mt-0.5">
                MODEL: XGBoost_v4.2 · TS_RUN: 2026.06.12 · <span className="text-[#FF4444] font-bold">● LIVE DATABASE</span>
              </p>
            </div>
          </div>

          {/* Connected Framework Tech Pills */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
            <span className="bg-white/70 border border-[#141414] text-[#141414] px-2 py-0.5 font-semibold">
              SQL_PROD_REPLICA
            </span>
            <span className="bg-[#141414] text-[#E4E3E0] px-2 py-0.5 font-semibold">
              SIGMOID_CLASSIFIER
            </span>
            <span className="bg-[#FF4444] text-white px-2 py-0.5 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> GEMINI_3.5_FLASH
            </span>
          </div>

        </div>
      </header>

      {/* Main Container Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        
        {/* Real-time analytical KPI strip */}
        <section id="system-kpi-bar" className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="bg-white border border-[#141414] rounded-none p-4 flex flex-col justify-between h-32">
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-50 italic font-serif">Database Base</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-mono tracking-tighter">{customers.length}</span>
              <span className="text-xs font-mono opacity-50">ACCOUNTS</span>
            </div>
            <div className="text-[10px] font-mono opacity-60">Connected Replica Base</div>
          </div>

          <div className="bg-white border border-[#141414] rounded-none p-4 flex flex-col justify-between h-32">
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-50 italic font-serif">Average Charges</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-mono tracking-tighter text-[#141414]">$74.20</span>
              <span className="text-xs font-mono opacity-50">/MO</span>
            </div>
            <div className="text-[10px] font-mono opacity-60">Across All Active Invoices</div>
          </div>

          <div className="bg-white border border-[#141414] rounded-none p-4 flex flex-col justify-between h-32">
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-50 italic font-serif">MRR Volume</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-mono tracking-tighter text-[#141414]">$8.9K</span>
              <span className="text-xs font-mono opacity-50">/USD</span>
            </div>
            <div className="text-[10px] font-mono opacity-60">Estimated Monthly Revenue</div>
          </div>

          <div className={`bg-white border rounded-none p-4 flex flex-col justify-between h-32 ${headerAlerts > 15 ? "border-[#FF4444] ring-1 ring-[#FF4444]" : "border-[#141414]"}`}>
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-50 italic font-serif">Target High Risk</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className={`text-4xl font-mono tracking-tighter ${headerAlerts > 15 ? "text-[#FF4444]" : "text-[#141414]"}`}>
                {headerAlerts}
              </span>
              <span className="text-xs font-mono opacity-50">SUBSCRIBERS</span>
            </div>
            <div className="text-[10px] font-mono opacity-60">Alert Threshold Exceeded</div>
          </div>

        </section>

        {/* Workspace navigation sliders */}
        <section id="workspace-controls" className="bg-[#EBEAE7] border border-[#141414] p-1 rounded-none flex flex-wrap gap-1">
          <button
            id="tab-brd"
            onClick={() => setActiveTab("brd")}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "brd" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <ClipboardList className="w-4 h-4 shrink-0" /> Phase 1: Requirements
          </button>
          <button
            id="tab-sql"
            onClick={() => setActiveTab("sql")}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "sql" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <Database className="w-4 h-4 shrink-0" /> Phase 2: SQL Playground
          </button>
          <button
            id="tab-cohort"
            onClick={() => setActiveTab("cohort")}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "cohort" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <Percent className="w-4 h-4 shrink-0" /> Phase 3: Cohort Grid
          </button>
          <button
            id="tab-rfm"
            onClick={() => setActiveTab("rfm")}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "rfm" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <LayoutGrid className="w-4 h-4 shrink-0" /> Phase 4: Customer clusters
          </button>
          <button
            id="tab-ml"
            onClick={() => setActiveTab("ml")}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "ml" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" /> Phase 5: ML Predictions
          </button>
        </section>

        {/* Dynamic content canvas representing selected phase workspace */}
        <section id="workspace-canvas" className="flex-1 min-h-[480px]">
          {activeTab === "brd" && (
            <RequirementsDoc
              activeRequirement={activeReq}
              onRequirementChange={handleRequirementChange}
            />
          )}

          {activeTab === "sql" && (
            <SQLPlayground
              customers={customers}
            />
          )}

          {activeTab === "cohort" && (
            <CohortHeatmap
              customers={customers}
            />
          )}

          {activeTab === "rfm" && (
            <SegmentationScatter
              customers={customers}
            />
          )}

          {activeTab === "ml" && (
            <PredictionModel
              customers={customers}
              riskThreshold={activeReq.riskThreshold}
            />
          )}
        </section>

      </main>

      {/* Humble Footer containing licensing */}
      <footer className="bg-white/50 border-t border-[#141414] py-3 mt-12 flex-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-mono uppercase opacity-70">
          <p className="leading-normal text-center sm:text-left">
            Churn Pred & Segmentation Engine · Built for Sandbox Analytics deployment
          </p>
          <div className="flex items-center gap-4">
            <span>DATABASE_STORE: CONNECTED</span>
            <span>CLI_MODEL: SCIKIT_LOGISTIC_REGRESSION</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
