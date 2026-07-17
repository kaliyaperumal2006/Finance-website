import React, { useState, useEffect } from 'react';
import { request } from '../utils/api';
import { Sparkles, AlertTriangle, ShieldCheck, Save } from 'lucide-react';

export default function BudgetPlanner() {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState('Food');
  const [limitAmount, setLimitAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = [
    'Food',
    'Travel',
    'Fuel',
    'Shopping',
    'Rent',
    'Bills',
    'Medical',
    'Education',
    'Entertainment'
  ];

  const defaultBudgets = [
    { category: 'Food', limitAmount: 8000 },
    { category: 'Travel', limitAmount: 3000 },
    { category: 'Shopping', limitAmount: 5000 }
  ];

  const defaultExpenses = [
    { category: 'Food', amount: 6900 }, // 86% of Food budget
    { category: 'Shopping', amount: 1200 }
  ];

  useEffect(() => {
    fetchBudgetsAndExpenses();
  }, []);

  const fetchBudgetsAndExpenses = async () => {
    try {
      const budgetData = await request('/budgets');
      const expenseData = await request('/expenses');
      if (budgetData) setBudgets(budgetData);
      if (expenseData) setExpenses(expenseData);
    } catch (err) {
      console.warn('Backend offline, using fallback data');
      setBudgets(defaultBudgets);
      setExpenses(defaultExpenses);
    }
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!limitAmount || isNaN(limitAmount)) return;

    setLoading(true);
    const payload = {
      category,
      limitAmount: parseFloat(limitAmount)
    };

    try {
      const saved = await request('/budgets', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (saved) {
        // Update local budget list
        const index = budgets.findIndex((b) => b.category === category);
        if (index > -1) {
          const updated = [...budgets];
          updated[index] = saved;
          setBudgets(updated);
        } else {
          setBudgets([...budgets, saved]);
        }
      }
    } catch (err) {
      // Offline fallback
      const index = budgets.findIndex((b) => b.category === category);
      if (index > -1) {
        const updated = [...budgets];
        updated[index] = payload;
        setBudgets(updated);
      } else {
        setBudgets([...budgets, payload]);
      }
    } finally {
      setLimitAmount('');
      setLoading(false);
    }
  };

  // Compute expenses by category
  const getExpensesByCategory = (cat) => {
    return expenses
      .filter((exp) => exp.category.toLowerCase() === cat.toLowerCase())
      .reduce((sum, item) => sum + item.amount, 0);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Budget Planner</h1>
        <p className="text-gray-400 text-sm mt-1">Set monthly limits by category. FinPilot AI tracks your usage and warns you proactively.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Set Budget Form */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl h-fit">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit flex items-center gap-2">
            <Save className="w-5 h-5 text-primaryCyan" />
            Configure Limits
          </h3>

          <form onSubmit={handleSaveBudget} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Monthly Budget (₹)</label>
              <input
                type="number"
                required
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                placeholder="e.g. 5000"
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primaryCyan to-accentViolet text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-primaryCyan/10 hover:brightness-110"
            >
              Set Budget
            </button>
          </form>
        </div>

        {/* Budget Status Lists & AI Advice warnings */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-white font-outfit">Active Budgets</h3>

          <div className="space-y-4">
            {budgets.length === 0 ? (
              <div className="glass-panel p-8 text-center text-gray-500 rounded-2xl border border-white/5">
                No monthly category budgets defined yet.
              </div>
            ) : (
              budgets.map((b) => {
                const spent = getExpensesByCategory(b.category);
                const percentage = b.limitAmount > 0 ? (spent / b.limitAmount) * 100 : 0;
                const exceeded85 = percentage >= 85;

                return (
                  <div key={b.category} className="glass-panel p-6 rounded-2xl border border-white/5 shadow-md space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-base font-bold text-white font-outfit">{b.category}</span>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Spent ₹{spent.toLocaleString('en-IN')} of ₹{b.limitAmount.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <span className={`text-sm font-semibold ${exceeded85 ? 'text-red-400' : 'text-primaryCyan'}`}>
                        {Math.round(percentage)}% Used
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          percentage >= 100
                            ? 'bg-red-500'
                            : exceeded85
                            ? 'bg-yellow-500'
                            : 'bg-primaryCyan'
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>

                    {/* AI warnings */}
                    {exceeded85 && (
                      <div className="flex items-start gap-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 p-3.5 rounded-xl text-xs advisor-glow">
                        <AlertTriangle className="w-4.5 h-4.5 flex-shrink-0" />
                        <div>
                          <span className="font-semibold">AI Warning:</span> You've spent {Math.round(percentage)}% of your {b.category} budget. Try reducing discretionary purchases to stay within limits.
                        </div>
                      </div>
                    )}
                    {!exceeded85 && percentage > 0 && (
                      <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3.5 py-2.5 rounded-xl text-xs">
                        <ShieldCheck className="w-4 h-4" />
                        <span>All clear: You are well within your {b.category} budget limit.</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
