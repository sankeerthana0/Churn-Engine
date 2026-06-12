import React, { useState, useEffect } from "react";
import { Customer, SQLResult } from "../types";
import { executeSQL, PRESET_QUERIES } from "../utils/sqlExecutor";
import { Database, Play, Clock, Sparkles, RefreshCw, FileCode, CheckCircle2 } from "lucide-react";

interface SQLPlaygroundProps {
  customers: Customer[];
}

export default function SQLPlayground({ customers }: SQLPlaygroundProps) {
  const [queryString, setQueryString] = useState<string>(PRESET_QUERIES[0].sql);
  const [sqlResult, setSqlResult] = useState<SQLResult | null>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  const handleExecute = () => {
    setIsExecuting(true);
    setTimeout(() => {
      const res = executeSQL(queryString, customers);
      setSqlResult(res);
      setIsExecuting(false);
    }, 120); // subtle delay for execution feel
  };

  // Run on mount
  useEffect(() => {
    handleExecute();
  }, [customers]);

  const selectPreset = (sql: string) => {
    setQueryString(sql);
    // Automatically trigger
    setIsExecuting(true);
    setTimeout(() => {
      const res = executeSQL(sql, customers);
      setSqlResult(res);
      setIsExecuting(false);
    }, 120);
  };

  return (
    <div id="sql-playground-module" className="bg-white rounded-none border border-[#141414] p-6 shadow-none">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#141414] pb-4 mb-6">
        <div>
          <span className="text-[10px] font-bold text-white bg-[#141414] px-2.5 py-1 rounded-none uppercase tracking-widest font-mono">
            Phase 2: SQL Analytics Environment
          </span>
          <h2 className="text-2xl font-serif italic text-slate-900 mt-3 flex items-center gap-2">
            <Database className="w-5.25 h-5.25 text-[#141414]" /> SQL-Driven Data Playground
          </h2>
        </div>
        <div className="flex items-center gap-2 mt-2 md:mt-0 bg-[#EBEAE7] border border-[#141414] px-3 py-1.5 rounded-none text-xs font-mono text-[#141414]">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" /> CONNECTED: replica_customer_db (120 records)
        </div>
      </div>

      <p className="text-sm text-slate-700 mb-6 leading-relaxed">
        Our transactional customer state holds critical metadata across channels. Query customer profiles natively using standard ANSI SQL. Type your query or select a pre-compiled structural template.
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Editor and database tables */}
        <div className="xl:col-span-2 space-y-4">
          <div className="border border-[#141414] rounded-none overflow-hidden shadow-none">
            {/* Window bar */}
            <div className="bg-[#141414] px-4 py-2 flex items-center justify-between border-b border-[#141414]">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-[#FF4444]" />
                <div className="w-2.5 h-2.5 bg-[#F59E0B]" />
                <div className="w-2.5 h-2.5 bg-[#10B981]" />
                <span className="text-xs font-mono text-slate-300 ml-2">Console: select_replica.sql</span>
              </div>
              <span className="text-[10px] font-mono text-white/75 uppercase tracking-widest font-bold">PostgreSQL Ready</span>
            </div>

            {/* Code Text Area */}
            <textarea
              id="sql-code-editor"
              value={queryString}
              onChange={e => setQueryString(e.target.value)}
              className="w-full bg-slate-950 font-mono text-sm text-[#E4E3E0] px-5 py-4 focus:outline-none focus:ring-0 resize-none leading-relaxed min-h-[140px] border-none block"
              placeholder="SELECT * FROM customers WHERE support_tickets > 2 ORDER BY monthly_charges DESC"
            />

            {/* Editor Action triggers */}
            <div className="bg-[#EBEAE7] px-4 py-3 flex justify-between items-center border-t border-[#141414] text-[#141414]">
              <span className="text-[11px] font-mono opacity-80 uppercase font-semibold">Press Run to trigger execution</span>
              <button
                id="execute-sql-btn"
                onClick={handleExecute}
                disabled={isExecuting}
                className="flex items-center gap-2 bg-[#141414] hover:bg-[#141414]/90 active:bg-black text-white px-4 py-1.5 rounded-none text-xs font-bold font-mono border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
              >
                {isExecuting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> EXECUTING...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current text-white" /> RUN QUERY
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Block */}
          {sqlResult && (
            <div className="border border-[#141414] rounded-none overflow-hidden">
              <div className="bg-[#EBEAE7] border-b border-[#141414] px-4 py-3 flex justify-between items-center text-xs text-[#141414]">
                <span className="font-bold font-mono uppercase tracking-widest flex items-center gap-1.5 text-[#141414]">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF4444]" /> Query Output Logs
                </span>
                <div className="flex items-center gap-4 font-mono text-[11px]">
                  <span>Count: <strong className="text-[#141414] font-bold">{sqlResult.count}</strong> rows</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-[#141414]/60" /> {sqlResult.executionTimeMs} ms</span>
                </div>
              </div>

              {/* Data Table Container */}
              <div className="overflow-x-auto max-h-[300px] bg-white">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#E4E3E0] border-b border-[#141414] text-[#141414]">
                      {sqlResult.headers.map((header, hIdx) => (
                        <th key={header + hIdx} className="px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider border-r border-[#141414]/20 last:border-r-0">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sqlResult.rows.length === 0 ? (
                      <tr>
                        <td colSpan={sqlResult.headers.length || 1} className="px-4 py-8 text-center text-xs text-[#141414]/60 font-mono italic">
                          Query returned zero matching results.
                        </td>
                      </tr>
                    ) : (
                      sqlResult.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-b border-[#141414]/10 hover:bg-[#141414]/5 transition-colors"
                        >
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-4 py-2 text-xs text-slate-800 font-mono truncate max-w-[200px] border-r border-[#141414]/10 last:border-r-0">
                              {cell === null ? (
                                <span className="text-[#FF4444]">NULL</span>
                              ) : typeof cell === "boolean" ? (
                                cell ? "true" : "false"
                              ) : typeof cell === "number" && (sqlResult.headers[cIdx].toLowerCase().includes("charges") || sqlResult.headers[cIdx].toLowerCase().includes("sum") || sqlResult.headers[cIdx].toLowerCase().includes("avg")) ? (
                                `$${cell.toLocaleString()}`
                              ) : (
                                String(cell)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Query Presets panel */}
        <div className="space-y-4">
          <div className="bg-[#EBEAE7] border border-[#141414] rounded-none p-5">
            <h3 className="text-[10px] font-bold text-[#141414] uppercase tracking-widest font-mono mb-4 flex items-center gap-1.5 pb-2 border-b border-[#141414]/15">
              <FileCode className="w-4 h-4 text-[#141414]/60" /> Analytical Template library
            </h3>
            <div className="space-y-3.5">
              {PRESET_QUERIES.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => selectPreset(preset.sql)}
                  className={`w-full text-left p-3 rounded-none border text-xs transition-all pointer-events-auto block outline-none cursor-pointer ${
                    queryString === preset.sql
                      ? "border-[#141414] bg-[#141414]/10 text-[#141414] ring-1 ring-[#141414]"
                      : "border-[#141414]/30 hover:border-[#141414] bg-white hover:bg-[#EBEAE7] text-slate-700"
                  }`}
                >
                  <p className="font-bold text-[#141414] font-serif italic mb-1 text-sm">{preset.name}</p>
                  <p className="text-[11px] text-slate-600 leading-normal mb-2">{preset.description}</p>
                  <pre className="text-[10px] bg-slate-950 text-[#10B981] px-2 py-1.5 rounded-none font-mono truncate max-w-full">
                    {preset.sql}
                  </pre>
                </button>
              ))}
            </div>
          </div>

          {/* Database Schema Reference */}
          <div className="bg-[#EBEAE7] border border-[#141414] rounded-none p-5">
            <h4 className="text-[10px] font-bold text-[#141414] uppercase tracking-widest font-mono mb-3 pb-1 border-b border-[#141414]/15">
              Schema Reference: 'customers'
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] font-mono text-[#141414]/75">
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">id</span> <span className="opacity-60">varchar</span>
              </div>
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">name</span> <span className="opacity-60">varchar</span>
              </div>
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">cohort</span> <span className="opacity-60">varchar</span>
              </div>
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">segment</span> <span className="opacity-60">varchar</span>
              </div>
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">contract</span> <span className="opacity-60">varchar</span>
              </div>
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">monthly_charges</span> <span className="opacity-60">numeric</span>
              </div>
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">support_tickets</span> <span className="opacity-60">integer</span>
              </div>
              <div className="flex justify-between border-b border-[#141414]/10 pb-1">
                <span className="text-[#141414] font-bold">loyalty_score</span> <span className="opacity-60">integer</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
