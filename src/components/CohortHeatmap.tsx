import React, { useState, useMemo } from "react";
import { Customer } from "../types";
import { Users, Percent, DollarSign, ListFilter, HelpCircle } from "lucide-react";

interface CohortHeatmapProps {
  customers: Customer[];
}

const MONTHS_HEADER = Array.from({ length: 13 }, (_, i) => `M${i}`);
const COHORTS_LIST = [
  "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06",
  "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"
];

type CohortMetric = "retention" | "active" | "revenue";

export default function CohortHeatmap({ customers }: CohortHeatmapProps) {
  const [metric, setMetric] = useState<CohortMetric>("retention");
  const [contractFilter, setContractFilter] = useState<string>("All");
  const [payFilter, setPayFilter] = useState<string>("All");
  const [segmentFilter, setSegmentFilter] = useState<string>("All");

  // Filtered dataset
  const filteredCustomers = useMemo(() => {
    return customers.filter(cust => {
      const contractMatch = contractFilter === "All" || cust.contract === contractFilter;
      const payMatch = payFilter === "All" || cust.paymentMethod === payFilter;
      const segmentMatch = segmentFilter === "All" || cust.segment === segmentFilter;
      return contractMatch && payMatch && segmentMatch;
    });
  }, [customers, contractFilter, payFilter, segmentFilter]);

  // Cohort math calculation
  const cohortMatrix = useMemo(() => {
    const matrix: Record<string, {
      baseCount: number;
      months: { activeCount: number; retentionPct: number; revenue: number }[];
    }> = {};

    COHORTS_LIST.forEach(cohort => {
      // Find all baseline customers in this starting cohort
      const cohortBaseCustomers = filteredCustomers.filter(c => c.cohort === cohort);
      const baseCount = cohortBaseCustomers.length;

      const monthsData = Array.from({ length: 13 }, (_, mIdx) => {
        if (baseCount === 0) {
          return { activeCount: 0, retentionPct: 0, revenue: 0 };
        }

        // Active customers: tenure >= mIdx (Since tenure months represents active months)
        // If contract is Two year or One year, we simulate higher long-term cohort locked-in states
        const activeMembers = cohortBaseCustomers.filter(c => c.tenure >= mIdx);
        const activeCount = activeMembers.length;
        const retentionPct = Math.round((activeCount / baseCount) * 100);

        const revenue = activeMembers.reduce((sum, c) => sum + c.monthlyCharges, 0);

        return {
          activeCount,
          retentionPct,
          revenue: Math.round(revenue)
        };
      });

      matrix[cohort] = {
        baseCount,
        months: monthsData
      };
    });

    return matrix;
  }, [filteredCustomers]);

  // Color generator based on retention percentage matching High Density theme guidelines
  const getCellColor = (pct: number, count: number) => {
    if (count === 0) return "bg-slate-100 text-slate-400 font-mono";
    if (pct >= 90) return "bg-[#141414] text-white border-r border-b border-[#141414]";
    if (pct >= 80) return "bg-[#141414]/90 text-white border-r border-b border-[#141414]/20";
    if (pct >= 70) return "bg-[#141414]/75 text-white border-r border-b border-[#141414]/20";
    if (pct >= 55) return "bg-[#141414]/55 text-white border-r border-b border-[#141414]/20";
    if (pct >= 40) return "bg-[#141414]/30 text-[#141414] border-r border-b border-[#141414]/20";
    if (pct >= 25) return "bg-[#FF4444]/30 text-[#141414] border-r border-b border-[#141414]/20";
    if (pct >= 10) return "bg-[#FF4444]/65 text-white border-r border-b border-[#141414]/20";
    return "bg-[#FF4444] text-white border-r border-b border-[#141414]/25 font-bold";
  };

  return (
    <div id="cohort-heatmap-module" className="bg-white rounded-none border border-[#141414] p-6 shadow-none">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center border-b border-[#141414] pb-4 mb-6">
        <div>
          <span className="text-[10px] font-bold text-white bg-[#141414] px-2.5 py-1 rounded-none uppercase tracking-widest font-mono">
            Phase 3: Cohort & Dropout Analysis
          </span>
          <h2 className="text-2xl font-serif italic text-slate-900 mt-3 flex items-center gap-2">
            <Percent className="w-5.25 h-5.25 text-[#141414]" /> Retention Heatmap Matrix
          </h2>
        </div>

        {/* Metric selection controls */}
        <div className="flex items-center gap-1 bg-[#EBEAE7] border border-[#141414] p-1 rounded-none mt-3 xl:mt-0">
          <button
            id="toggle-metric-ret"
            onClick={() => setMetric("retention")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              metric === "retention" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <Percent className="w-3.5 h-3.5" /> Retention %
          </button>
          <button
            id="toggle-metric-act"
            onClick={() => setMetric("active")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              metric === "active" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Active Volume
          </button>
          <button
            id="toggle-metric-rev"
            onClick={() => setMetric("revenue")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              metric === "revenue" ? "bg-[#141414] text-white shadow-none" : "text-[#141414] hover:bg-[#141414]/10"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" /> MRR ($)
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-[#EBEAE7] border border-[#141414] rounded-none p-4 mb-6 flex flex-wrap gap-4 items-center">
        <span className="text-[10px] font-bold text-white bg-[#141414] px-2.5 py-1 rounded-none uppercase tracking-widest font-mono">
          <ListFilter className="w-3.5 h-3.5" /> Segment Filters
        </span>

        {/* Contract type filter */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-700 font-mono">Contract:</label>
          <select
            id="cohort-contract-filter"
            value={contractFilter}
            onChange={(e) => setContractFilter(e.target.value)}
            className="text-xs bg-white text-[#141414] border border-[#141414] rounded-none px-2.5 py-1.5 focus:outline-none focus:ring-0 font-mono"
          >
            <option value="All">All Plans</option>
            <option value="Month-to-month">Month-to-month</option>
            <option value="One year">One year</option>
            <option value="Two year">Two year</option>
          </select>
        </div>

        {/* Payment type filter */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-700 font-mono">Billing:</label>
          <select
            id="cohort-pay-filter"
            value={payFilter}
            onChange={(e) => setPayFilter(e.target.value)}
            className="text-xs bg-white text-[#141414] border border-[#141414] rounded-none px-2.5 py-1.5 focus:outline-none focus:ring-0 font-mono"
          >
            <option value="All">All Invoicing</option>
            <option value="Credit card">Credit card</option>
            <option value="Bank transfer">Bank transfer</option>
            <option value="Electronic check">Electronic check</option>
            <option value="Mailed check">Mailed check</option>
          </select>
        </div>

        {/* Tag Segment Filter */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-700 font-mono">RFM Cluster:</label>
          <select
            id="cohort-cluster-filter"
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value)}
            className="text-xs bg-white text-[#141414] border border-[#141414] rounded-none px-2.5 py-1.5 focus:outline-none focus:ring-0 font-mono"
          >
            <option value="All">All Clusters</option>
            <option value="Champions">Champions</option>
            <option value="Loyal Customers">Loyal Customers</option>
            <option value="At-Risk Premium">At-Risk Premium</option>
            <option value="Hibernating">Hibernating</option>
            <option value="New Onboarders">New Onboarders</option>
          </select>
        </div>
      </div>

      {/* Cohort Matrix Heatmap Table */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px] border border-[#141414] rounded-none overflow-hidden text-[#141414]">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="bg-[#E4E3E0] border-b border-[#141414] text-xs font-mono text-[#141414] font-bold">
                <th className="px-4 py-3 text-left w-[120px]">Acquired Cohort</th>
                <th className="px-4 py-3 w-[80px]">New Users</th>
                {MONTHS_HEADER.map(m => (
                  <th key={m} className="px-2 py-3 w-[50px]">{m}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COHORTS_LIST.map(cohort => {
                const data = cohortMatrix[cohort];
                const baseCount = data?.baseCount || 0;

                return (
                  <tr key={cohort} className="border-b border-[#141414]/20 font-mono text-xs hover:bg-[#141414]/5 transition-colors">
                    <td className="px-4 py-2.5 text-left font-sans font-bold text-[#141414]">
                      {cohort}
                    </td>
                    <td className="px-4 py-2.5 font-bold text-[#141414] bg-[#EBEAE7]/40 border-r border-[#141414]/25">
                      {baseCount}
                    </td>
                    {data?.months.map((mValue, idx) => {
                      // Handle rendering text based on active metric toggler
                      let displayVal = "";
                      if (baseCount === 0) {
                        displayVal = "-";
                      } else if (metric === "retention") {
                        displayVal = `${mValue.retentionPct}%`;
                      } else if (metric === "active") {
                        displayVal = String(mValue.activeCount);
                      } else {
                        displayVal = `$${mValue.revenue.toLocaleString()}`;
                      }

                      return (
                        <td
                          key={idx}
                          className={`px-1 py-2.5 text-[11px] font-medium heatmap-cell cursor-default ${getCellColor(
                            mValue.retentionPct,
                            baseCount
                          )}`}
                          title={`Cohort: ${cohort} | Month ${idx}\nActive count: ${mValue.activeCount}\nRetention: ${mValue.retentionPct}%\nEstimated MRR: $${mValue.revenue}`}
                        >
                          {displayVal}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mt-4 text-[11px] text-slate-700 font-mono">
        <span className="flex items-center gap-1.5 leading-normal max-w-xl">
          <HelpCircle className="w-4 h-4 shrink-0 text-slate-400" />
          Heatmap cell colors scale with retention percentage. <strong>M0</strong> reflects initial activation month. Month levels show gradual degradation, flagging major attrition checkpoints.
        </span>
        <div className="flex items-center gap-2">
          <span>Dropoff scale:</span>
          <div className="flex items-center gap-1 font-mono text-[10px]">
            <span className="px-1.5 py-0.5 rounded-none bg-[#141414] text-white">90%+</span>
            <span className="px-1.5 py-0.5 rounded-none bg-[#141414]/70 text-white">70%</span>
            <span className="px-1.5 py-0.5 rounded-none bg-[#141414]/30 text-[#141414]">40%</span>
            <span className="px-1.5 py-0.5 rounded-none bg-[#FF4444]/30 text-[#141414]">25%</span>
            <span className="px-1.5 py-0.5 rounded-none bg-[#FF4444] text-white">&lt;10%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
