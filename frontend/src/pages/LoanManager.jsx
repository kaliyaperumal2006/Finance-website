import React, { useState, useEffect } from 'react';
import { request } from '../utils/api';
import { Plus, Trash2, Landmark, HelpCircle } from 'lucide-react';

export default function LoanManager() {
  const [loans, setLoans] = useState([]);
  const [loanType, setLoanType] = useState('Personal Loan');
  const [principalAmount, setPrincipalAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [tenureMonths, setTenureMonths] = useState('');
  const [loading, setLoading] = useState(false);

  const loanTypes = [
    'Personal Loan',
    'Home Loan',
    'Car Loan',
    'Gold Loan',
    'Education Loan'
  ];

  const defaultLoans = [
    { id: '1', loanType: 'Car Loan', principalAmount: 600000, interestRate: 8.5, tenureMonths: 60, emi: 12306, remainingBalance: 420000 }
  ];

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const data = await request('/loans');
      if (data) {
        setLoans(data);
      }
    } catch (err) {
      console.warn('Backend offline, using fallback loans', err);
      setLoans(defaultLoans);
    }
  };

  const handleAddLoan = async (e) => {
    e.preventDefault();
    if (!principalAmount || !interestRate || !tenureMonths || isNaN(principalAmount) || isNaN(interestRate) || isNaN(tenureMonths)) return;

    setLoading(true);
    const P = parseFloat(principalAmount);
    const R = parseFloat(interestRate);
    const n = parseInt(tenureMonths);

    // Client-side quick calculation for UI fallback
    const r = R / 12 / 100;
    const computedEmi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

    const payload = {
      loanType,
      principalAmount: P,
      interestRate: R,
      tenureMonths: n,
      emi: Math.round(computedEmi * 100) / 100,
      remainingBalance: P,
      startDate: new Date().toISOString()
    };

    try {
      const saved = await request('/loans', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (saved) {
        setLoans([saved, ...loans]);
      }
    } catch (err) {
      const mockSaved = {
        id: Math.random().toString(),
        ...payload
      };
      setLoans([mockSaved, ...loans]);
    } finally {
      setPrincipalAmount('');
      setInterestRate('');
      setTenureMonths('');
      setLoading(false);
    }
  };

  const handleDeleteLoan = async (id) => {
    try {
      await request(`/loans/${id}`, { method: 'DELETE' });
      setLoans(loans.filter((l) => l.id !== id));
    } catch (err) {
      setLoans(loans.filter((l) => l.id !== id));
    }
  };

  const totalOutstanding = loans.reduce((sum, item) => sum + item.remainingBalance, 0);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Loan Manager</h1>
        <p className="text-gray-400 text-sm mt-1">Manage active loans, compute EMIs, and monitor your outstanding balances.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Loan Form */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl h-fit">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit flex items-center gap-2">
            <Plus className="w-5 h-5 text-primaryCyan" />
            Add Loan Profile
          </h3>

          <form onSubmit={handleAddLoan} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Loan Type</label>
              <select
                value={loanType}
                onChange={(e) => setLoanType(e.target.value)}
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              >
                {loanTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Principal Amount (₹)</label>
              <input
                type="number"
                required
                value={principalAmount}
                onChange={(e) => setPrincipalAmount(e.target.value)}
                placeholder="e.g. 500000"
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  placeholder="8.5"
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Tenure (Months)</label>
                <input
                  type="number"
                  required
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(e.target.value)}
                  placeholder="60"
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primaryCyan to-accentViolet text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-primaryCyan/10 hover:brightness-110"
            >
              Add Loan
            </button>
          </form>
        </div>

        {/* Loan List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center bg-darkCard/30 p-4 rounded-xl border border-white/5">
            <span className="text-sm text-gray-400">Total Outstanding Liabilities:</span>
            <span className="text-xl font-bold text-rose-400 font-outfit">
              ₹{totalOutstanding.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="space-y-3">
            {loans.length === 0 ? (
              <div className="glass-panel p-8 text-center text-gray-500 rounded-2xl border border-white/5">
                No active loans found.
              </div>
            ) : (
              loans.map((loan) => (
                <div
                  key={loan.id}
                  className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                      <Landmark className="w-5.5 h-5.5" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-base font-outfit">{loan.loanType}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 mt-1">
                        <span>Principal: ₹{loan.principalAmount.toLocaleString('en-IN')}</span>
                        <span>Rate: {loan.interestRate}%</span>
                        <span>Tenure: {loan.tenureMonths} Mo</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-gray-400">Monthly EMI</p>
                      <p className="font-bold text-primaryCyan text-base font-outfit">₹{loan.emi.toLocaleString('en-IN')}/mo</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">Outstanding</p>
                      <p className="font-bold text-rose-400 text-sm font-outfit">₹{loan.remainingBalance.toLocaleString('en-IN')}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteLoan(loan.id)}
                      className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
