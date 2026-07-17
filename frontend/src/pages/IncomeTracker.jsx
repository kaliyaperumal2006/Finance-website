import React, { useState, useEffect } from 'react';
import { request } from '../utils/api';
import { Plus, Trash2, Calendar, Tag, ArrowUpCircle } from 'lucide-react';

export default function IncomeTracker() {
  const [incomes, setIncomes] = useState([]);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('Salary');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);

  const sources = [
    'Salary',
    'Freelance',
    'Business',
    'Bonus',
    'Interest',
    'Rental Income'
  ];

  const defaultIncomes = [
    { id: '1', source: 'Salary', amount: 55000, date: new Date().toISOString(), description: 'Monthly fixed salary' },
    { id: '2', source: 'Freelance', amount: 10000, date: new Date().toISOString(), description: 'Mobile app design work' }
  ];

  useEffect(() => {
    fetchIncomes();
  }, []);

  const fetchIncomes = async () => {
    try {
      const data = await request('/incomes');
      if (data) {
        setIncomes(data);
      }
    } catch (err) {
      console.warn('Backend offline, using fallback incomes', err);
      setIncomes(defaultIncomes);
    }
  };

  const handleAddIncome = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount)) return;

    setLoading(true);
    const payload = {
      source,
      amount: parseFloat(amount),
      date: date ? new Date(date).toISOString() : new Date().toISOString(),
      description
    };

    try {
      const saved = await request('/incomes', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (saved) {
        setIncomes([saved, ...incomes]);
      }
    } catch (err) {
      const mockSaved = {
        id: Math.random().toString(),
        ...payload
      };
      setIncomes([mockSaved, ...incomes]);
    } finally {
      setAmount('');
      setDescription('');
      setDate('');
      setLoading(false);
    }
  };

  const handleDeleteIncome = async (id) => {
    try {
      await request(`/incomes/${id}`, { method: 'DELETE' });
      setIncomes(incomes.filter((inc) => inc.id !== id));
    } catch (err) {
      setIncomes(incomes.filter((inc) => inc.id !== id));
    }
  };

  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Income Tracker</h1>
        <p className="text-gray-400 text-sm mt-1">Manage and track your primary and side income streams.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Income Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl h-fit">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit flex items-center gap-2">
            <Plus className="w-5 h-5 text-primaryCyan" />
            Add New Income
          </h3>

          <form onSubmit={handleAddIncome} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              >
                {sources.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Amount (₹)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Salary transaction"
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primaryCyan to-accentViolet text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-primaryCyan/10 hover:brightness-110"
            >
              Add Income Stream
            </button>
          </form>
        </div>

        {/* Income List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center bg-darkCard/30 p-4 rounded-xl border border-white/5">
            <span className="text-sm text-gray-400">Total Income Added:</span>
            <span className="text-xl font-bold text-emerald-400 font-outfit">
              ₹{totalIncome.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="space-y-3">
            {incomes.length === 0 ? (
              <div className="glass-panel p-8 text-center text-gray-500 rounded-2xl border border-white/5">
                No income streams logged yet.
              </div>
            ) : (
              incomes.map((inc) => (
                <div
                  key={inc.id}
                  className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center justify-between shadow-md hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <ArrowUpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{inc.description || inc.source}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-primaryCyan" />
                          {inc.source}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(inc.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-bold text-emerald-400 text-base font-outfit">
                      +₹{inc.amount.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => handleDeleteIncome(inc.id)}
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
