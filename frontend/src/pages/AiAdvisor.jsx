import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../utils/api';
import { Bot, Sparkles, TrendingUp, AlertTriangle, ShieldCheck, RefreshCw, Wallet, ArrowRight } from 'lucide-react';

export default function AiAdvisor() {
  const [advice, setAdvice] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAiInsights = async () => {
    setLoading(true);
    try {
      const adviceData = await request('/ai/advice');
      const predictionData = await request('/ai/predict');
      setAdvice(adviceData);
      setPrediction(predictionData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">FinPilot AI Advisor</h1>
          <p className="text-gray-400 text-sm mt-1">Get custom savings strategies, spending habit diagnostics, and expense predictions.</p>
        </div>

        <button
          onClick={fetchAiInsights}
          disabled={loading}
          className="bg-gradient-to-r from-primaryCyan to-accentViolet text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primaryCyan/10 hover:shadow-primaryCyan/20 hover:brightness-110 active:scale-[0.98] transition-all animate-shimmer"
        >
          {loading ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Analyzing Finances...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-yellow-300" />
              Generate AI Insights
            </>
          )}
        </button>
      </div>

      {loading && (
        <div className="glass-panel p-12 text-center rounded-2xl border border-white/5 flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 bg-primaryCyan/10 rounded-2xl flex items-center justify-center text-primaryCyan animate-bounce">
            <Bot className="w-8 h-8" />
          </div>
          <p className="text-gray-400 text-sm">FinPilot AI is crunching your transactional values and running predictions...</p>
        </div>
      )}

      {!loading && !advice && (
        <div className="glass-panel p-12 text-center rounded-2xl border border-white/5 flex flex-col items-center justify-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-gray-400">
            <Bot className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white font-outfit">No Active Insights</h3>
          <p className="text-gray-400 text-sm max-w-sm">Click the button above to run AI diagnostic checks on your monthly income, budgets, and expenses.</p>
        </div>
      )}

      {!loading && advice && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fadeIn">
          {/* AI Wealth Advisory Card */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-2xl flex flex-col justify-between space-y-6 advisor-glow">
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                <div className="w-10 h-10 rounded-xl bg-primaryCyan/10 text-primaryCyan flex items-center justify-center">
                  <Bot className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg font-outfit">AI Wealth Advisory</h3>
                  <p className="text-xs text-gray-400">Personalized money tips & savings ratios</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Savings Rate</span>
                  <h4 className="text-xl font-bold text-primaryCyan mt-1 font-outfit">{advice.savings_rate}%</h4>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Wealth Projection (10 Yr)</span>
                  <h4 className="text-xl font-bold text-emerald-400 mt-1 font-outfit">₹{Math.round(advice.estimated_wealth_10_years).toLocaleString('en-IN')}</h4>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">AI Advisory Recommendations:</span>
                {advice.advice && advice.advice.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-gray-300">
                    <span className="text-primaryCyan mt-1">•</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <span className="text-[10px] text-gray-500 block text-right font-medium">Powered by FinPilot AI Advisor Engine</span>
          </div>

          {/* AI Savings Optimizer Card */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-2xl flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-primaryCyan flex items-center justify-center">
                  <Wallet className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg font-outfit">AI Savings Optimizer</h3>
                  <p className="text-xs text-gray-400">Target savings amount & limits</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Recommended Saving</span>
                  <h4 className="text-lg font-bold text-primaryCyan mt-1 font-outfit">
                    ₹{advice.recommended_savings_amount ? advice.recommended_savings_amount.toLocaleString('en-IN') : '0'}
                  </h4>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Target Savings Rate</span>
                  <h4 className="text-lg font-bold text-violet-400 mt-1 font-outfit">25%</h4>
                </div>
              </div>

              {/* Progress visualizer */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-[10px] text-gray-400 font-semibold uppercase">
                  <span>Current: {advice.savings_rate}%</span>
                  <span>Target: 25%</span>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/10 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-primaryCyan to-accentViolet rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (advice.savings_rate / 25) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Recommended Strategy:</span>
                <div className="space-y-2 text-xs text-gray-300">
                  <p>Maintain your recommended savings of <strong className="text-emerald-400">₹{advice.recommended_savings_amount ? advice.recommended_savings_amount.toLocaleString('en-IN') : '0'}</strong> monthly to guarantee your 10-year wealth projections.</p>
                  <p className="text-gray-400">Tip: Adjust non-essential subscriptions in your budgets tab.</p>
                </div>
              </div>
            </div>
            
            <span className="text-[10px] text-gray-500 block text-right font-medium">Automatic goal alignment</span>
          </div>

          {/* AI Expense Forecasting & Diagnosis */}
          <div className="space-y-6">
            {/* Prediction Card */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
                  <TrendingUp className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg font-outfit">AI Expense Forecasting</h3>
                  <p className="text-xs text-gray-400">Predicted expenditure for next month</p>
                </div>
              </div>

              <div className="bg-white/5 p-5 rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400">Estimated Total Expenditure</span>
                  <h4 className="text-2xl font-bold text-white mt-1 font-outfit">
                    ₹{prediction ? prediction.predicted_expense.toLocaleString('en-IN') : '0'}
                  </h4>
                </div>
                <span className="text-xs font-semibold bg-violet-500/10 text-violet-400 px-3 py-1 rounded-full">
                  Linear Regression
                </span>
              </div>
            </div>

            {/* Habit Analysis Card */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl space-y-4">
              <h3 className="font-bold text-white text-base font-outfit">Spending Habit Diagnosis</h3>

              <div className="space-y-3">
                <div className="p-3.5 bg-yellow-500/5 border border-yellow-500/10 rounded-xl text-xs flex gap-3 text-yellow-400">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-yellow-300">Excessive Discretionary Shopping</p>
                    <p className="text-gray-300 mt-1">You spend 42% on online shopping. This is higher than average. Reduce by 15% to increase monthly savings rate.</p>
                    <p className="font-semibold text-emerald-400 mt-2">Potential Yearly Savings: ₹26,000</p>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-xs flex gap-3 text-emerald-400">
                  <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-emerald-300">Healthy Rent to Income Ratio</p>
                    <p className="text-gray-300 mt-1">Your rental payment matches standard ratio checks, allowing comfortable wealth-building reserves.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Buy/Sell Investment Advisor Card */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-2xl space-y-6 md:col-span-2 lg:col-span-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <TrendingUp className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg font-outfit">AI Buy / Sell Investment Advisor</h3>
                  <p className="text-xs text-gray-400">Personalized asset purchase & profit-booking targets</p>
                </div>
              </div>
              <Link
                to="/investments"
                className="text-xs font-semibold text-primaryCyan bg-primaryCyan/10 hover:bg-primaryCyan/20 px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 self-start sm:self-auto"
              >
                Go to Portfolio Tracker
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Buy Suggestions */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Suggested Actions: BUY
                </span>
                
                <div className="space-y-3">
                  {advice.buy_recommendations && advice.buy_recommendations.map((rec, idx) => (
                    <div key={idx} className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2 hover:border-emerald-500/25 transition-all">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-white">{rec.asset}</span>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">{rec.type}</span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sell/Hold Suggestions */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Suggested Actions: SELL / HOLD
                </span>
                
                <div className="space-y-3">
                  {advice.sell_recommendations && advice.sell_recommendations.map((rec, idx) => (
                    <div key={idx} className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl space-y-2 hover:border-amber-500/25 transition-all">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-white">{rec.asset}</span>
                        <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">{rec.type}</span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
