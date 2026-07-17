import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

export default function FinancialCalculators() {
  const [activeTab, setActiveTab] = useState('EMI');

  // EMI Calculator State
  const [emiPrincipal, setEmiPrincipal] = useState('500000');
  const [emiRate, setEmiRate] = useState('8.5');
  const [emiTenure, setEmiTenure] = useState('60');

  // SIP Calculator State
  const [sipMonthly, setSipMonthly] = useState('5000');
  const [sipRate, setSipRate] = useState('12');
  const [sipYears, setSipYears] = useState('10');

  // FD Calculator State
  const [fdPrincipal, setFdPrincipal] = useState('100000');
  const [fdRate, setFdRate] = useState('7');
  const [fdYears, setFdYears] = useState('5');

  // Calculate EMI
  const calculateEMI = () => {
    const P = parseFloat(emiPrincipal);
    const R = parseFloat(emiRate);
    const n = parseInt(emiTenure);
    if (!P || !R || !n) return { emi: 0, interest: 0, total: 0 };
    const r = R / 12 / 100;
    const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalAmount = emi * n;
    const totalInterest = totalAmount - P;
    return {
      emi: Math.round(emi),
      interest: Math.round(totalInterest),
      total: Math.round(totalAmount)
    };
  };

  // Calculate SIP
  const calculateSIP = () => {
    const P = parseFloat(sipMonthly);
    const i = parseFloat(sipRate) / 12 / 100;
    const n = parseInt(sipYears) * 12;
    if (!P || !i || !n) return { invested: 0, returns: 0, total: 0 };
    const total = P * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
    const invested = P * n;
    const returns = total - invested;
    return {
      invested: Math.round(invested),
      returns: Math.round(returns),
      total: Math.round(total)
    };
  };

  // Calculate FD
  const calculateFD = () => {
    const P = parseFloat(fdPrincipal);
    const r = parseFloat(fdRate) / 100;
    const t = parseFloat(fdYears);
    if (!P || !r || !t) return { maturity: 0, interest: 0 };
    // Compounded quarterly (n = 4)
    const maturity = P * Math.pow(1 + r / 4, 4 * t);
    const interest = maturity - P;
    return {
      maturity: Math.round(maturity),
      interest: Math.round(interest)
    };
  };

  const emiResult = calculateEMI();
  const sipResult = calculateSIP();
  const fdResult = calculateFD();

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Financial Calculators</h1>
        <p className="text-gray-400 text-sm mt-1">Compute monthly loan EMIs, simulate SIP investment compounding, or calculate FD yields.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/5 pb-1">
        {['EMI', 'SIP', 'FD'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 font-semibold text-sm transition-all duration-200 ${
              activeTab === tab
                ? 'text-primaryCyan border-b-2 border-primaryCyan'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab} Calculator
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5">
          {activeTab === 'EMI' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4 font-outfit flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primaryCyan" />
                EMI Parameters
              </h3>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Principal Loan Amount (₹)</label>
                <input
                  type="number"
                  value={emiPrincipal}
                  onChange={(e) => setEmiPrincipal(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Annual Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={emiRate}
                  onChange={(e) => setEmiRate(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Tenure (Months)</label>
                <input
                  type="number"
                  value={emiTenure}
                  onChange={(e) => setEmiTenure(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
            </div>
          )}

          {activeTab === 'SIP' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4 font-outfit flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primaryCyan" />
                SIP Parameters
              </h3>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Monthly Investment (₹)</label>
                <input
                  type="number"
                  value={sipMonthly}
                  onChange={(e) => setSipMonthly(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Expected Return Rate (%)</label>
                <input
                  type="number"
                  value={sipRate}
                  onChange={(e) => setSipRate(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Time Period (Years)</label>
                <input
                  type="number"
                  value={sipYears}
                  onChange={(e) => setSipYears(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
            </div>
          )}

          {activeTab === 'FD' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4 font-outfit flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primaryCyan" />
                FD Parameters
              </h3>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Principal Investment (₹)</label>
                <input
                  type="number"
                  value={fdPrincipal}
                  onChange={(e) => setFdPrincipal(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Annual Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={fdRate}
                  onChange={(e) => setFdRate(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Time Period (Years)</label>
                <input
                  type="number"
                  value={fdYears}
                  onChange={(e) => setFdYears(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-center space-y-6">
          <h3 className="text-lg font-bold text-white font-outfit border-b border-white/5 pb-4">Estimated Outputs</h3>

          {activeTab === 'EMI' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                <span className="text-sm text-gray-400">Monthly EMI</span>
                <span className="text-xl font-bold text-primaryCyan font-outfit">₹{emiResult.emi.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center p-2 text-sm text-gray-400">
                <span>Total Interest Payable</span>
                <span className="text-white font-semibold">₹{emiResult.interest.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center p-2 text-sm text-gray-400">
                <span>Total Principal + Interest</span>
                <span className="text-white font-semibold">₹{emiResult.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}

          {activeTab === 'SIP' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                <span className="text-sm text-gray-400">Future Portfolio Value</span>
                <span className="text-xl font-bold text-emerald-400 font-outfit">₹{sipResult.total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center p-2 text-sm text-gray-400">
                <span>Total Invested Capital</span>
                <span className="text-white font-semibold">₹{sipResult.invested.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center p-2 text-sm text-gray-400">
                <span>Compounded Wealth Gain</span>
                <span className="text-white font-semibold text-emerald-400">₹{sipResult.returns.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}

          {activeTab === 'FD' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                <span className="text-sm text-gray-400">Maturity Amount</span>
                <span className="text-xl font-bold text-primaryCyan font-outfit">₹{fdResult.maturity.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center p-2 text-sm text-gray-400">
                <span>Total FD Interest Earned</span>
                <span className="text-white font-semibold text-emerald-400">+₹{fdResult.interest.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
