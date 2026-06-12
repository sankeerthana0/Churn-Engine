import React, { useState, useMemo } from "react";
import { Customer, SegmentDetail, AIRetentionCampaign } from "../types";
import { SEGMENTS } from "../data/mockCustomerData";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Sparkles, Loader2, Mail, PhoneCall, Gift, CheckCircle, ChevronRight, HelpCircle, LayoutGrid } from "lucide-react";

interface SegmentationScatterProps {
  customers: Customer[];
}

export default function SegmentationScatter({ customers }: SegmentationScatterProps) {
  const [selectedSegment, setSelectedSegment] = useState<Customer["segment"]>("At-Risk Premium");
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [campaignData, setCampaignData] = useState<AIRetentionCampaign | null>(null);
  const [loadingCampaign, setLoadingCampaign] = useState<boolean>(false);
  const [campaignError, setCampaignError] = useState<string | null>(null);

  // Calculate segment summaries dynamically
  const segmentMetrics = useMemo(() => {
    const list: Record<Customer["segment"], SegmentDetail> = {} as any;

    Object.keys(SEGMENTS).forEach((key) => {
      const segName = key as Customer["segment"];
      const segCusts = customers.filter(c => c.segment === segName);
      const count = segCusts.length;

      // Churn risk math
      const baseModelRiskSum = segCusts.reduce((sum, c) => {
        // High tickets, M2M, and high prices drive risk
        let base = 15;
        if (c.contract === "Month-to-month") base += 40;
        if (c.supportTickets > 2) base += 25;
        if (c.recency > 20) base += 15;
        if (c.frequency < 8) base += 10;
        return sum + Math.min(98, base);
      }, 0);

      const avgChurnRisk = count > 0 ? Math.round(baseModelRiskSum / count) : 0;
      
      const avgTenure = count > 0 ? Math.round((segCusts.reduce((sum, c) => sum + c.tenure, 0) / count) * 10) / 10 : 0;
      const avgMonthlyCharges = count > 0 ? Math.round(segCusts.reduce((sum, c) => sum + c.monthlyCharges, 0) / count) : 0;
      const avgCLV = Math.round(avgMonthlyCharges * avgTenure * 1.15); // multiplier for loyalty expansion

      list[segName] = {
        ...SEGMENTS[segName],
        count,
        avgChurnRisk,
        avgCLV,
        avgMonthlyCharges,
        avgTenure
      };
    });

    return list;
  }, [customers]);

  // Handle building campaign via Server-side Gemini API
  const handleGenerateCampaign = async (segName: Customer["segment"]) => {
    setLoadingCampaign(true);
    setCampaignError(null);
    setCampaignData(null);

    const metrics = segmentMetrics[segName];

    try {
      const response = await fetch("/api/generate-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segment: metrics.name,
          riskScore: metrics.avgChurnRisk,
          avgTenure: metrics.avgTenure,
          monthlyCharges: metrics.avgMonthlyCharges,
          keyBehavior: metrics.keyBehavior
        })
      });

      if (!response.ok) {
        throw new Error("Local analytics server did not reply correctly. Using backup retention playbook.");
      }

      const campaign = await response.json();
      setCampaignData(campaign);
    } catch (err: any) {
      console.error(err);
      setCampaignError(err?.message || "Connection failure");
      // Load offline robust fallback template so dashboard is robust to workspace outages
      setCampaignData({
        emailSubject: `Exclusive Client Benefits: Re-establishing your connection`,
        emailBody: `Hello [Customer Name],\n\nWe noticed you have been a valuable partner for ${metrics.avgTenure} months. We noticed some recent connection drop-offs and want to personally offer our primary configuration assistance program.\n\nLet's hook up a quick 10-minute calibration dial!`,
        offerDetails: `25% off monthly standard subscription fees for 3 billing periods.`,
        playbookSteps: [
          "Establish high priority VIP routing tag for segment help requests.",
          "Trigger system-led discount email invite.",
          "Dispatch proactive wellness SMS."
        ],
        outreachScript: `Hi, this is customer excellence. I observed some ticket backlogs and outstanding items on your profile. To thank you for your ongoing support, I've logged a 25% discount on your account, and would love to review any open support logs...`
      });
    } finally {
      setLoadingCampaign(false);
    }
  };

  // Convert chart data from list
  const scatterData = useMemo(() => {
    return customers.map(c => ({
      x: c.tenure,
      y: c.monthlyCharges,
      id: c.id,
      name: c.name,
      segment: c.segment,
      color: SEGMENTS[c.segment].color,
      customerObj: c
    }));
  }, [customers]);

  const handleScatterClick = (node: any) => {
    if (node && node.customerObj) {
      setActiveCustomer(node.customerObj);
    }
  };

  // Segment colors dictionary
  const getSegmentColor = (seg: string) => {
    if (seg === "Champions") return "#10b981";
    if (seg === "Loyal Customers") return "#3b82f6";
    if (seg === "At-Risk Premium") return "#ef4444";
    if (seg === "Hibernating") return "#f59e0b";
    return "#8b5cf6"; // New Onboarders
  };

  const currentSegmentMetrics = segmentMetrics[selectedSegment];

  return (
    <div id="segmentation-module" className="bg-white rounded-none border border-[#141414] p-6 shadow-none">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#141414] pb-4 mb-6">
        <div>
          <span className="text-[10px] font-bold text-white bg-[#141414] px-2.5 py-1 rounded-none uppercase tracking-widest font-mono">
            Phase 4: Customer Segmentation & Profiling
          </span>
          <h2 className="text-2xl font-serif italic text-slate-900 mt-3 flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-[#141414]" /> K-Means RFM Segment Navigator
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-1 sm:mt-0 font-mono uppercase font-semibold">
          Scatter dimensions: y = Monthly Charges ($) | x = Tenure (Months)
        </p>
      </div>

      <p className="text-sm text-slate-700 mb-6 leading-relaxed">
        Our underlying clustering algorithms divide customer bases based on Recency, Frequency, and Monetary (RFM) variables. Hover or click on the 2D cluster scatter-space points to query individual profiles, or select segment cards to activate the Gemini campaignstrategist.
      </p>

      {/* Grid: Columns of Scatter Plot vs Segment summary metadata cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scatter diagram */}
        <div className="lg:col-span-2 space-y-4">
          <div className="border border-[#141414] rounded-none p-4 bg-[#EBEAE7] h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#141414" strokeOpacity={0.1} />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Tenure"
                  unit=" mo"
                  stroke="#141414"
                  fontSize={10}
                  label={{ value: "Tenure (Months)", position: "insideBottom", offset: -5, fill: "#141414", fontSize: 10, fontWeight: "bold" }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Charges"
                  unit=" $"
                  stroke="#141414"
                  fontSize={10}
                  label={{ value: "Charges (Monthly)", angle: -90, position: "insideLeft", offset: -2, fill: "#141414", fontSize: 10, fontWeight: "bold" }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      const cust = data.customerObj;
                      return (
                        <div className="bg-[#141414] text-white p-3.5 rounded-none shadow-none border border-white text-[11px] font-mono leading-relaxed pointer-events-none">
                          <p className="font-bold text-xs border-b border-neutral-700 pb-1.5 mb-1.5 font-sans italic text-[#EBEAE7]">
                            {data.name} ({data.id})
                          </p>
                          <p>Segment: <span style={{ color: data.color }} className="font-bold">{data.segment}</span></p>
                          <p>Tenure months: <span className="font-bold text-slate-300">{cust.tenure} mo</span></p>
                          <p>Monthly charges: <span className="font-bold text-slate-300">${cust.monthlyCharges}</span></p>
                          <p>Active Frequency: <span className="font-bold text-slate-300">{cust.frequency} logins/mo</span></p>
                          <p>Support Tickets: <span className="font-bold text-rose-400">{cust.supportTickets} open</span></p>
                          <p className="mt-1 text-[10px] text-zinc-400">Click node to lock customer focus</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter
                  data={scatterData}
                  fill="#8884d8"
                  onClick={(node) => handleScatterClick(node)}
                  className="cursor-pointer"
                >
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke={activeCustomer?.id === entry.id ? "#000" : "none"} strokeWidth={activeCustomer?.id === entry.id ? 2 : 0} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Active single customer profiling */}
          <div className="border border-[#141414] rounded-none p-4 bg-white shadow-none flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            {activeCustomer ? (
              <>
                <div>
                  <p className="text-[10px] font-mono font-bold text-rose-600 uppercase tracking-widest leading-none mb-1">
                    Inspecting Customer Node
                  </p>
                  <h3 className="text-base font-serif italic font-bold text-slate-900">
                    {activeCustomer.name} <span className="text-xs text-slate-500 font-mono font-normal">({activeCustomer.id})</span>
                  </h3>
                  <p className="text-xs text-slate-550 font-mono mt-0.5">{activeCustomer.email}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full md:w-auto text-center font-mono">
                  <div className="bg-[#EBEAE7] rounded-none p-2 border border-[#141414]/20">
                    <p className="text-[10px] text-slate-550 font-bold">Contract</p>
                    <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">{activeCustomer.contract}</p>
                  </div>
                  <div className="bg-[#EBEAE7] rounded-none p-2 border border-[#141414]/20">
                    <p className="text-[10px] text-slate-[#141414] font-bold">Charges (Mo)</p>
                    <p className="text-xs font-bold text-emerald-700 mt-0.5">${activeCustomer.monthlyCharges}</p>
                  </div>
                  <div className="bg-[#EBEAE7] rounded-none p-2 border border-[#141414]/20">
                    <p className="text-[10px] text-slate-550 font-bold">Logins/Mo</p>
                    <p className="text-xs font-bold text-indigo-700 mt-0.5">{activeCustomer.frequency}</p>
                  </div>
                  <div className="bg-[#EBEAE7] rounded-none p-2 border border-[#141414]/20">
                    <p className="text-[10px] text-slate-550 font-bold">Unresolved</p>
                    <p className={`text-xs font-bold mt-0.5 ${activeCustomer.supportTickets > 2 ? "text-rose-600" : "text-green-700"}`}>{activeCustomer.supportTickets}</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-2 text-xs text-slate-500 italic font-mono w-full">
                No individual customer point selected. Click any point on the scatter graph to load single member attributes.
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Segment selector right rail */}
        <div className="space-y-3.5">
          <p className="text-[10px] font-bold text-[#141414] uppercase tracking-widest pl-1 font-mono">
            Segment Playbooks
          </p>

          <div className="space-y-2.5">
            {(Object.values(segmentMetrics) as SegmentDetail[]).map((metrics) => (
              <button
                key={metrics.name}
                onClick={() => {
                  setSelectedSegment(metrics.name as Customer["segment"]);
                  setCampaignData(null);
                }}
                className={`w-full text-left p-3.5 rounded-none border transition-all relative block outline-none cursor-pointer ${
                  selectedSegment === metrics.name
                    ? "border-[#141414] bg-[#141414]/10 ring-1 ring-[#141414] shadow-none"
                    : "border-[#141414]/30 hover:border-[#141414] bg-white hover:bg-[#EBEAE7]"
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-none" style={{ backgroundColor: metrics.color }} />
                    <span className="font-serif italic font-bold text-[#141414] text-xs">{metrics.name}</span>
                  </div>
                  <span className="text-[9px] font-mono font-bold bg-[#141414] text-white px-1.5 py-0.5 rounded-none">
                    N = {metrics.count}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-normal line-clamp-2 pr-2">{metrics.description}</p>
                
                {/* Micro indicators */}
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono mt-2 pt-2 border-t border-[#141414]/10">
                  <span>Avg Risk: <strong className={metrics.avgChurnRisk > 50 ? "text-rose-600 font-bold" : "text-emerald-700 font-bold"}>{metrics.avgChurnRisk}%</strong></span>
                  <span>Cap CLV: <strong className="text-slate-900 font-bold">${metrics.avgCLV}</strong></span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Campaign strategist workspace trigger based on current Segment */}
      <div id="ai-recommender-pane" className="mt-8 border-t border-[#141414] pt-6">
        <div className="p-5 bg-[#EBEAE7] border border-[#141414] rounded-none">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-[#141414]" />
                <span className="text-[11px] font-mono font-bold text-[#141414] uppercase tracking-widest">
                  Enterprise ML Retention Copilot
                </span>
              </div>
              <h3 className="text-lg font-serif italic font-bold text-slate-900 mt-2">
                Generate Churn Mitigation Playbook: <span style={{ color: getSegmentColor(selectedSegment) }}>{selectedSegment}</span>
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-normal max-w-2xl">
                Tether our server-side LLM model to build highly relevant conversion copy directives tailored precisely to average monthly bills (${currentSegmentMetrics.avgMonthlyCharges}) and the segment behavior blueprint.
              </p>
            </div>

            <button
              id="gemini-strategist-btn"
              onClick={() => handleGenerateCampaign(selectedSegment)}
              disabled={loadingCampaign}
              className="flex items-center justify-center gap-2 bg-[#141414] hover:bg-[#141414]/95 active:bg-black text-white px-5 py-3 rounded-none text-xs font-bold border border-white tracking-wider cursor-pointer shrink-0 disabled:opacity-50 font-mono"
            >
              {loadingCampaign ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" /> CONSULTING GEMINI AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-300 fill-slate-100" /> GENERATE CAMPAIGN PLAYBOOK
                </>
              )}
            </button>
          </div>

          {/* Prompt result pane with beautiful markdown components */}
          {campaignData && (
            <div id="gemini-response-box" className="bg-white border border-[#141414] rounded-none overflow-hidden mt-3 p-5 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in shadow-none">
              
              {/* Left Column: Communications (Email and Script) */}
              <div className="space-y-4">
                <div className="bg-[#EBEAE7]/50 rounded-none p-4 fill-none border border-[#141414]/30">
                  <span className="text-[10px] font-mono font-bold text-[#141414]/75 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                    <Mail className="w-3.5 h-3.5 text-indigo-700" /> Target Outreach Email Template
                  </span>
                  <p className="text-xs font-bold font-sans text-slate-800 border-b border-[#141414]/15 pb-2 mb-2">
                    Subject: {campaignData.emailSubject}
                  </p>
                  <pre className="text-xs text-slate-700 font-sans whitespace-pre-wrap leading-relaxed max-h-[160px] overflow-y-auto pr-1">
                    {campaignData.emailBody}
                  </pre>
                </div>

                <div className="bg-[#EBEAE7]/85 rounded-none p-4 border border-[#141414]/30">
                  <span className="text-[10px] font-mono font-bold text-indigo-700 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                    <PhoneCall className="w-3.5 h-3.5 text-indigo-700" /> Outreach Representative Dialer Script
                  </span>
                  <p className="text-xs text-slate-700 font-sans italic leading-relaxed max-h-[120px] overflow-y-auto pr-1">
                    "{campaignData.outreachScript}"
                  </p>
                </div>
              </div>

              {/* Right Column: Directives and Offers */}
              <div className="space-y-4 flex flex-col justify-between">
                <div className="bg-amber-50/40 rounded-none p-4 border border-[#141414]/30">
                  <span className="text-[10px] font-mono font-bold text-amber-700 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                    <Gift className="w-3.5 h-3.5 text-amber-700" /> Recommended Incentive Offer
                  </span>
                  <p className="text-sm font-bold text-[#141414] font-serif italic">
                    {campaignData.offerDetails}
                  </p>
                </div>

                <div className="bg-emerald-50/20 rounded-none p-4 border border-[#141414]/30 flex-1">
                  <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-700" /> Operational Churn Mitigation Steps
                  </span>
                  <ul className="space-y-2.5">
                    {campaignData.playbookSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-normal">
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {campaignData.isFallback && (
                <p className="lg:col-span-2 text-[10px] text-zinc-500 font-mono text-center leading-none mt-1 uppercase">
                  Note: Offline sandbox safety mode engaged. Load cloud keys to unlock fully responsive campaign suggestions.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
