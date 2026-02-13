
import React, { useState, useMemo } from 'react';
import { analyzeClientLog } from './geminiService';
import { AnalysisResponse, ClientType } from './types';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';
import { 
  AlertCircle, CheckCircle2, ChevronRight, FileText, 
  Layout, MessageSquare, ShieldAlert, Target, TrendingUp, Zap, HelpCircle, 
  ArrowRight, ListChecks, Activity, ShieldCheck, Info
} from 'lucide-react';

const App: React.FC = () => {
  // Input state
  const [logInput, setLogInput] = useState('');

  // App states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!logInput.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      // Internal IDs for logging, hidden from user
      const internalCaseId = `CASE-${Math.floor(Date.now() / 1000)}`;
      const result = await analyzeClientLog({
        logText: logInput,
        caseId: internalCaseId,
        sessionId: `SESS-${Math.random().toString(36).substr(2, 9)}`
      });
      setAnalysis(result);
      // Smooth scroll to results
      setTimeout(() => {
        const resultEl = document.getElementById('analysis-results');
        if (resultEl) resultEl.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : '解析中にエラーが発生しました。');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const mixChartData = useMemo(() => {
    if (!analysis) return [];
    const { type_mix_percent } = analysis.mix;
    return [
      { name: '感覚探索', value: type_mix_percent.sensory_exploration },
      { name: '参加欲求', value: type_mix_percent.participation_need },
      { name: '完璧幻想', value: type_mix_percent.perfection_illusion },
      { name: 'コントロール', value: type_mix_percent.control_type },
    ];
  }, [analysis]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:px-8">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
          フィードバック<span className="text-indigo-600">整理室</span>
        </h1>
        <p className="text-slate-500 mt-2 font-medium italic">クライアントの迷いを構造化し、最短の合意へ</p>
      </header>

      {/* Input Section - Focused and Larger */}
      <section className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm mb-12">
        <div className="mb-6">
          <label className="block text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
            <MessageSquare className="text-indigo-600" size={20} />
            やり取りログを入力（逐語）
          </label>
          <textarea
            className="w-full min-h-[400px] bg-slate-50 border border-slate-200 rounded-2xl p-6 text-base focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-800 placeholder-slate-400 resize-y font-sans leading-relaxed"
            placeholder="メール、チャット、修正指示などのテキストをここに貼り付けてください。&#10;・「全然違う」などの感情的な指摘&#10;・細かい言葉尻の修正指示&#10;・「とりあえず見せて」といった要望など"
            value={logInput}
            onChange={(e) => setLogInput(e.target.value)}
          />
          {!logInput.trim() && (
            <p className="mt-3 text-xs text-slate-400 italic">※ 解析には逐語ログが必要です</p>
          )}
        </div>

        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || !logInput.trim()}
          className={`w-full py-5 rounded-2xl font-black text-base flex items-center justify-center gap-3 transition-all tracking-widest uppercase shadow-lg ${
            isAnalyzing ? 'bg-slate-200 cursor-not-allowed text-slate-400' : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-500/30 active:scale-[0.98]'
          }`}
        >
          {isAnalyzing ? (
            <>
              <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
              解析中...
            </>
          ) : (
            <>
              <Zap size={20} />
              診断して対策を出す
            </>
          )}
        </button>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Result Section */}
      {isAnalyzing && (
        <div className="space-y-8 animate-pulse mb-12">
           <div className="h-32 bg-white border border-slate-100 rounded-2xl"></div>
           <div className="h-64 bg-white border border-slate-100 rounded-2xl"></div>
           <div className="h-96 bg-white border border-slate-100 rounded-2xl"></div>
        </div>
      )}

      {analysis && (
        <div id="analysis-results" className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
          
          {/* Summary Section: General Evaluation */}
          <section className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-sm border-l-8 border-l-indigo-600">
             <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
              <div className="bg-indigo-100 text-indigo-600 p-2 rounded-xl"><Info size={22} /></div>
              診断総評
            </h3>
            <div className="text-base text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
              {analysis.summary}
            </div>
          </section>

          {/* Section A: Immediate Actions */}
          <section className="bg-indigo-50 border border-indigo-100 rounded-3xl p-8 md:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <ArrowRight size={120} className="text-indigo-600" />
            </div>
            <h3 className="text-xl font-black text-indigo-900 mb-8 flex items-center gap-3">
              <div className="bg-indigo-600 text-white p-2 rounded-xl"><ListChecks size={22} /></div>
              A. まずやること
            </h3>
            <div className="space-y-4">
              {analysis.immediate_actions.map((action, i) => (
                <div key={i} className="flex items-start gap-5 p-5 bg-white/80 backdrop-blur rounded-2xl border border-indigo-200/50 shadow-sm group hover:shadow-md transition-all">
                  <span className="flex-shrink-0 w-8 h-8 rounded-xl bg-indigo-600 text-white text-xs flex items-center justify-center font-black">
                    {i + 1}
                  </span>
                  <p className="text-base font-bold text-slate-800 leading-relaxed">{action}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section B: Client Tendency */}
          <section className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-sm">
             <h3 className="text-xl font-black text-slate-900 mb-10 flex items-center gap-3">
              <div className="bg-purple-600 text-white p-2 rounded-xl"><Activity size={22} /></div>
              B. クライアント傾向
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={mixChartData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 13, fontWeight: 'bold' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="傾向"
                      dataKey="value"
                      stroke="#4f46e5"
                      fill="#4f46e5"
                      fillOpacity={0.15}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {mixChartData.map((d) => (
                  <div key={d.name} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                    <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-2">{d.name}</div>
                    <div className="text-3xl font-black text-slate-800">{d.value.toFixed(1)}<span className="text-sm ml-1 text-slate-400 font-medium">%</span></div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section C: Countermeasures */}
          <section className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-sm">
             <h3 className="text-xl font-black text-slate-900 mb-10 flex items-center gap-3">
              <div className="bg-emerald-600 text-white p-2 rounded-xl"><ShieldCheck size={22} /></div>
              C. 対策ロードマップ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <StrategyBlock title="事前合意" items={analysis.countermeasures.pre_agreement} color="indigo" />
               <StrategyBlock title="運用フロー" items={analysis.countermeasures.operation} color="emerald" />
               <StrategyBlock title="成果物設計" items={analysis.countermeasures.deliverable_design} color="purple" />
               <StrategyBlock title="リスク制御" items={analysis.countermeasures.risk_control} color="amber" />
            </div>
          </section>

          {/* Section D: Next Questions */}
          <section className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-sm">
             <h3 className="text-xl font-black text-slate-900 mb-10 flex items-center gap-3">
              <div className="bg-amber-600 text-white p-2 rounded-xl"><MessageSquare size={22} /></div>
              D. 次回の確認質問（Yes/No中心）
            </h3>
            <div className="grid grid-cols-1 gap-5">
              {analysis.questions.map((q) => (
                <div key={q.id} className="p-6 bg-slate-50 border border-slate-100 rounded-2xl hover:border-indigo-300 hover:bg-white transition-all flex items-start gap-5 shadow-sm">
                  <div className="mt-1 p-2 bg-white rounded-xl shadow-sm">
                    {q.intent === 'fix_criteria' && <CheckCircle2 size={20} className="text-emerald-500" />}
                    {q.intent === 'delegate_control' && <TrendingUp size={20} className="text-indigo-500" />}
                    {q.intent === 'bound_change' && <Layout size={20} className="text-amber-500" />}
                    {q.intent === 'reduce_negativity' && <ShieldAlert size={20} className="text-red-500" />}
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-widest">{q.intent}</div>
                    <p className="text-base font-bold text-slate-800">{q.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section E: Missing Info if HOLD */}
          {analysis.scoring.diagnosis_status === 'hold' && (
            <section className="bg-amber-50 border border-amber-200 rounded-3xl p-8 md:p-10">
               <h3 className="text-xl font-black text-amber-800 mb-8 flex items-center gap-3">
                <div className="bg-amber-600 text-white p-2 rounded-xl"><HelpCircle size={22} /></div>
                E. 診断精度向上のための追加確認
              </h3>
              <div className="space-y-4">
                {analysis.scoring.hold_questions.map((hq, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-white/60 rounded-xl border border-amber-200/40 text-base text-amber-900 font-bold">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    {hq}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* References Section */}
          <details className="text-slate-400 group pt-12">
            <summary className="cursor-pointer list-none flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.2em] opacity-40 hover:opacity-100 transition-opacity">
              <FileText size={16} /> 解析根拠・エビデンスを表示
            </summary>
            <div className="mt-8 p-8 border border-slate-200 bg-white rounded-3xl space-y-6">
              <h4 className="text-[11px] font-black uppercase text-slate-500 tracking-widest">Scoring Proof</h4>
              {analysis.scoring.scoring_evidence.map((se, i) => (
                <div key={i} className="text-xs text-slate-600 flex gap-5 border-b border-slate-50 pb-4 last:border-0">
                  <span className="font-mono text-indigo-600 font-bold shrink-0">{se.evidence_id}</span>
                  <div>
                    <div className="font-bold text-slate-800 mb-1">{se.matched_rule}</div>
                    <p className="italic text-slate-500 leading-relaxed">"{se.quote.length > 80 ? se.quote.substring(0, 80) + '...' : se.quote}"</p>
                  </div>
                </div>
              ))}
            </div>
          </details>

        </div>
      )}

      <footer className="mt-12 text-center pb-12">
        <p className="text-[10px] text-slate-400 font-bold tracking-[0.4em] uppercase">
          フィードバック整理室 &copy; 2025
        </p>
      </footer>
    </div>
  );
};

const StrategyBlock: React.FC<{ title: string, items: any[], color: string }> = ({ title, items, color }) => {
  const colorMap: Record<string, string> = {
    indigo: 'border-indigo-100 text-indigo-600 bg-indigo-50/30',
    emerald: 'border-emerald-100 text-emerald-600 bg-emerald-50/30',
    purple: 'border-purple-100 text-purple-600 bg-purple-50/30',
    amber: 'border-amber-100 text-amber-600 bg-amber-50/30'
  };

  const textColors: Record<string, string> = {
    indigo: 'text-indigo-900',
    emerald: 'text-emerald-900',
    purple: 'text-purple-900',
    amber: 'text-amber-900'
  };

  return (
    <div className={`p-8 border rounded-3xl ${colorMap[color] || 'border-slate-200 text-slate-500'}`}>
      <h4 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full bg-current`} />
        {title}
      </h4>
      <div className="space-y-5">
        {items.map((it, i) => (
          <div key={i} className="flex gap-4 group">
             <ChevronRight size={14} className="mt-1 shrink-0 opacity-40 group-hover:translate-x-1 transition-transform" />
             <div>
               <p className={`text-sm font-bold leading-relaxed ${textColors[color] || 'text-slate-800'}`}>{it.text}</p>
               <div className="mt-2 flex items-center gap-2">
                 <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">{it.target_type}</span>
               </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
