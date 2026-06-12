import React, { useState, useMemo } from "react";
import { Customer, MLFeatures } from "../types";
import { evaluateMLModel } from "../utils/mlClassifier";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Cpu, RotateCcw, AlertTriangle, ShieldCheck, TrendingUp, HelpCircle, Activity, Sparkles } from "lucide-react";

interface PredictionModelProps {
  customers: Customer[];
  riskThreshold: number; // passed from Business Requirement Doc
}

export default function PredictionModel({ customers, riskThreshold }: PredictionModelProps) {
  // Configurable sliders for weights mapping directly to Scikit-learn feature weight tuning
  const [ticketWeight, setTicketWeight] = useState<number>(1.8);
  const [m2mWeight, setM2mM2mWeight] = useState<number>(2.2);
  const [priceWeight, setPriceWeight] = useState<number>(1.2);
  const [inactiveWeight, setInactiveWeight] = useState<number>(1.5);
  const [frequencyWeight, setFrequencyWeight] = useState<number>(1.0);

  // Trigger recalculation on state adjustments
  const mlFeatures: MLFeatures = useMemo(() => {
    return {
      supportTicketsWeight: ticketWeight,
      monthToMonthWeight: m2mWeight,
      priceHikeWeight: priceWeight,
      inactiveDaysWeight: inactiveWeight,
      lowFrequencyWeight: frequencyWeight,
      targetAccuracy: 85
    };
  }, [ticketWeight, m2mWeight, priceWeight, inactiveWeight, frequencyWeight]);

  // Model Evaluation logic
  const { scoredCustomers, metrics } = useMemo(() => {
    // Sync decimal threshold from riskThreshold (e.g. 55% -> 0.55)
    return evaluateMLModel(customers, mlFeatures, riskThreshold / 100);
  }, [customers, mlFeatures, riskThreshold]);

  // Handle weight reset
  const handleResetWeights = () => {
    setTicketWeight(1.8);
    setM2mM2mWeight(2.2);
    setPriceWeight(1.2);
    setInactiveWeight(1.5);
    setFrequencyWeight(1.0);
  };

  // High risk customers queue
  const highRiskQueue = useMemo(() => {
    return [...scoredCustomers]
      .filter(c => (c.churnProb || 0) >= (riskThreshold / 100))
      .sort((a, b) => (b.churnProb || 0) - (a.churnProb || 0))
      .slice(0, 7);
  }, [scoredCustomers, riskThreshold]);

  return (
    <div id="ml-prediction-module" className="bg-white rounded-none border border-[#141414] p-6 shadow-none">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#141414] pb-4 mb-6">
        <div>
          <span className="text-[10px] font-bold text-white bg-[#141414] px-2.5 py-1 rounded-none uppercase tracking-widest font-mono">
            Phase 5: Predictive Modelling & Risk Pipeline
          </span>
          <h2 className="text-2xl font-serif italic text-slate-900 mt-3 flex items-center gap-2">
            <Cpu className="w-5.25 h-5.25 text-[#141414]" /> Scikit-learn Classifier Playground
          </h2>
        </div>
        <button
          id="weights-reset-btn"
          onClick={handleResetWeights}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-none border border-[#141414] text-xs font-bold text-[#141414] hover:bg-[#141414]/10 transition-colors cursor-pointer mt-2 sm:mt-0 font-mono uppercase"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Backtest weights
        </button>
      </div>

      <p className="text-sm text-slate-700 mb-6 leading-relaxed">
        Our predictive churn engine runs a linear logistic probability classifier client-side. Tune feature weight coefficients to model how strongly operational attributes (support ticket volume, inactive days) trigger risk predictions.
      </p>

      {/* Grid: 3-column split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: ML Features weight sliders */}
        <div className="bg-[#EBEAE7] border border-[#141414] rounded-none p-5 space-y-4">
          <h3 className="text-[10px] font-bold text-[#141414] uppercase tracking-widest mb-2.5 flex items-center gap-1.5 font-mono">
            <Activity className="w-4 h-4 text-[#141414]" /> Classifier Hyperparameters
          </h3>

          {/* Slider 1 */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-bold text-slate-800">Support Tickets burden</span>
              <span className="font-mono font-bold text-[#FF4444]">{ticketWeight.toFixed(1)}</span>
            </div>
            <input
              id="slider-ticket"
              type="range"
              min="0"
              max="5.0"
              step="0.1"
              value={ticketWeight}
              onChange={e => setTicketWeight(Number(e.target.value))}
              className="w-full h-1 bg-[#141414]/15 rounded-none appearance-none cursor-pointer accent-[#141414]"
            />
          </div>

          {/* Slider 2 */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-bold text-slate-800">Month-to-Month Contracts</span>
              <span className="font-mono font-bold text-[#FF4444]">{m2mWeight.toFixed(1)}</span>
            </div>
            <input
              id="slider-m2m"
              type="range"
              min="0"
              max="5.0"
              step="0.1"
              value={m2mWeight}
              onChange={e => setM2mM2mWeight(Number(e.target.value))}
              className="w-full h-1 bg-[#141414]/15 rounded-none appearance-none cursor-pointer accent-[#141414]"
            />
          </div>

          {/* Slider 3 */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-bold text-slate-800">High Monthly Charges</span>
              <span className="font-mono font-bold text-[#FF4444]">{priceWeight.toFixed(1)}</span>
            </div>
            <input
              id="slider-charges"
              type="range"
              min="0"
              max="5.0"
              step="0.1"
              value={priceWeight}
              onChange={e => setPriceWeight(Number(e.target.value))}
              className="w-full h-1 bg-[#141414]/15 rounded-none appearance-none cursor-pointer accent-[#141414]"
            />
          </div>

          {/* Slider 4 */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-bold text-slate-800">User Inactivity (Recency)</span>
              <span className="font-mono font-bold text-[#FF4444]">{inactiveWeight.toFixed(1)}</span>
            </div>
            <input
              id="slider-recency"
              type="range"
              min="0"
              max="5.0"
              step="0.1"
              value={inactiveWeight}
              onChange={e => setInactiveWeight(Number(e.target.value))}
              className="w-full h-1 bg-[#141414]/15 rounded-none appearance-none cursor-pointer accent-[#141414]"
            />
          </div>

          {/* Slider 5 */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-bold text-slate-800">Low Platform Interactions</span>
              <span className="font-mono font-bold text-[#FF4444]">{frequencyWeight.toFixed(1)}</span>
            </div>
            <input
              id="slider-frequency"
              type="range"
              min="0"
              max="5.0"
              step="0.1"
              value={frequencyWeight}
              onChange={e => setFrequencyWeight(Number(e.target.value))}
              className="w-full h-1 bg-[#141414]/15 rounded-none appearance-none cursor-pointer accent-[#141414]"
            />
          </div>

          <div className="text-[10px] text-slate-500 font-mono leading-normal pt-3.5 border-t border-[#141414]/10">
            * Adjusting weights changes customer churn probability P(churn). Model updates ROC metrics instantly based on designated {riskThreshold}% risk alert criteria.
          </div>
        </div>

        {/* Center column: Mathematical validation metrics, confusion matrix, importance bar chart */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-[#141414] rounded-none p-3 text-center">
              <p className="text-[10px] text-slate-500 font-mono leading-none mb-1">Accuracy</p>
              <p className="text-sm font-bold font-mono text-[#141414]">{(metrics.accuracy * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-white border border-[#141414] rounded-none p-3 text-center">
              <p className="text-[10px] text-slate-500 font-mono leading-none mb-1">F1-Score</p>
              <p className="text-sm font-bold font-mono text-[#141414]">{metrics.f1Score.toFixed(3)}</p>
            </div>
            <div className="bg-white border border-[#141414] rounded-none p-3 text-center">
              <p className="text-[10px] text-slate-500 font-mono leading-none mb-1">ROC-AUC</p>
              <p className="text-sm font-bold font-mono text-[#FF4444]">{metrics.auc.toFixed(2)}</p>
            </div>
          </div>

          {/* Feature Importance visualization */}
          <div className="border border-[#141414] rounded-none p-4 bg-white shadow-none h-[180px]">
            <p className="text-[10px] font-bold text-slate-800 uppercase tracking-widest mb-2.5 font-mono">
              Feature Importance Ratio (%)
            </p>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={metrics.featureImportance} layout="vertical" margin={{ left: -15, right: 10, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#141414" strokeOpacity={0.1} horizontal={false} />
                <XAxis type="number" stroke="#141414" fontSize={9} />
                <YAxis dataKey="name" type="category" stroke="#141414" fontSize={9} width={110} />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      return (
                        <div className="bg-[#141414] text-white px-2.5 py-1.5 rounded-none text-[10px] font-mono border border-white pointer-events-none">
                          Weight: {payload[0].value}%
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="value" fill="#141414" radius={[0, 0, 0, 0]}>
                  {metrics.featureImportance.map((entry, idx) => (
                    <Cell key={idx} fill={idx === 0 ? "#FF4444" : "#141414"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 2x2 Confusion Matrix */}
          <div className="border border-[#141414] rounded-none p-4 bg-white">
            <span className="text-[10px] font-bold text-[#141414] uppercase tracking-widest block mb-2.5 font-mono">
              Confusion Matrix Evaluation: Alert Threshold = {riskThreshold}%
            </span>
            <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
              
              {/* True Negative */}
              <div className="bg-emerald-50/40 border border-emerald-700/30 rounded-none p-2 flex flex-col justify-between">
                <p className="text-[9px] text-emerald-800 uppercase font-bold tracking-wider leading-none">True Negative</p>
                <p className="text-lg font-bold text-emerald-950 mt-1">{metrics.confusionMatrix.trueNegative}</p>
                <p className="text-[9px] text-emerald-600 leading-none mt-1">Predicted Safe, Staid Active</p>
              </div>

              {/* False Positive */}
              <div className="bg-rose-50/40 border border-rose-700/30 rounded-none p-2 flex flex-col justify-between">
                <p className="text-[9px] text-rose-800 uppercase font-bold tracking-wider leading-none">False Positive</p>
                <p className="text-lg font-bold text-rose-950 mt-1">{metrics.confusionMatrix.falsePositive}</p>
                <p className="text-[9px] text-rose-600 leading-none mt-1">Predicted Churn, Staid Active</p>
              </div>

              {/* False Negative */}
              <div className="bg-amber-50/40 border border-amber-700/30 rounded-none p-2 flex flex-col justify-between">
                <p className="text-[9px] text-amber-800 uppercase font-bold tracking-wider leading-none">False Negative</p>
                <p className="text-lg font-bold text-amber-950 mt-1">{metrics.confusionMatrix.falseNegative}</p>
                <p className="text-[9px] text-amber-600 leading-none mt-1">Predicted Safe, Actually Churned</p>
              </div>

              {/* True Positive */}
              <div className="bg-indigo-50/20 border border-indigo-700/30 rounded-none p-2 flex flex-col justify-between">
                <p className="text-[9px] text-indigo-800 uppercase font-bold tracking-wider leading-none">True Positive</p>
                <p className="text-lg font-bold text-indigo-950 mt-1">{metrics.confusionMatrix.truePositive}</p>
                <p className="text-[9px] text-indigo-600 leading-none mt-1">Predicted Churn, Actually Churned</p>
              </div>

            </div>
          </div>
        </div>

        {/* Right column: Target Customer Pipeline (Unresolved Churn Queue) */}
        <div className="border border-[#141414] rounded-none p-5 space-y-4 bg-white">
          <div className="flex justify-between items-center border-b border-[#141414]/20 pb-2.5">
            <h4 className="text-[10px] font-mono font-bold text-[#141414] uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#141414]" /> High-Risk Priority Pipeline
            </h4>
            <span className="text-[10px] font-mono bg-[#141414] text-white px-1.5 py-0.5 rounded-none font-bold">
              P &gt;= {riskThreshold / 100}
            </span>
          </div>

          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {highRiskQueue.map((cust) => (
              <div
                key={cust.id}
                className="p-3 bg-white border border-[#141414]/20 rounded-none hover:border-[#141414] transition-all"
              >
                <div className="flex justify-between items-start mb-1.5">
                  <div>
                    <p className="font-serif italic font-bold text-slate-900 text-xs">
                      {cust.name}
                    </p>
                    <p className="text-[10px] font-mono text-slate-500">{cust.id} | tenure {cust.tenure} mo</p>
                  </div>
                  <span className="text-[10px] font-mono bg-[#FF4444] text-white px-1.5 py-0.5 rounded-none font-bold leading-none">
                    Risk: {Math.round((cust.churnProb || 0) * 100)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-600 mt-2 border-t border-[#141414]/10 pt-1.5">
                  <span>Spend: <strong className="text-slate-900 font-bold">${cust.monthlyCharges}/mo</strong></span>
                  <span className="flex items-center gap-1">Unresolved tickets: <strong className="text-slate-900 font-bold">{cust.supportTickets}</strong></span>
                </div>
              </div>
            ))}

            {highRiskQueue.length === 0 && (
              <div className="text-center py-10 font-mono text-slate-500 italic text-xs leading-normal">
                <ShieldCheck className="w-8 h-8 text-green-700 mx-auto mb-2" />
                All subscribers classified safe. Change hyperparameters or lower risk threshold parameters.
              </div>
            )}
          </div>
        </div>

      </div>

      <div className="mt-4 text-[11px] text-slate-600 flex items-center gap-1.5 font-mono">
        <HelpCircle className="w-4 h-4 shrink-0 text-slate-400" />
        ROC-AUC represents model discriminant capacity. 0.50 marks random classification choice, while 1.00 reflects full absolute predictive perfect scoring. Use sliders to backtest and maximize accuracy metrics.
      </div>
    </div>
  );
}
