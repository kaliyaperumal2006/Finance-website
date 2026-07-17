import React, { useState, useEffect } from 'react';
import { request } from '../utils/api';
import { Plus, Trash2, Calendar, Tag, ArrowDownCircle } from 'lucide-react';

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [filter, setFilter] = useState('All');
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

  const defaultExpenses = [
    { id: '1', category: 'Food', amount: 450, date: new Date().toISOString(), description: 'Lunch with colleagues' },
    { id: '2', category: 'Shopping', amount: 3200, date: new Date().toISOString(), description: 'New running shoes' },
    { id: '3', category: 'Rent', amount: 15000, date: new Date().toISOString(), description: 'July rent payment' }
  ];

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const data = await request('/expenses');
      if (data) {
        setExpenses(data);
      }
    } catch (err) {
      console.warn('Backend offline, using fallback expenses', err);
      setExpenses(defaultExpenses);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount)) return;

    setLoading(true);
    const payload = {
      category,
      amount: parseFloat(amount),
      date: date ? new Date(date).toISOString() : new Date().toISOString(),
      description
    };

    try {
      const saved = await request('/expenses', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (saved) {
        setExpenses([saved, ...expenses]);
      }
    } catch (err) {
      // Fallback local state if backend is offline
      const mockSaved = {
        id: Math.random().toString(),
        ...payload
      };
      setExpenses([mockSaved, ...expenses]);
    } finally {
      setAmount('');
      setDescription('');
      setDate('');
      setLoading(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await request(`/expenses/${id}`, { method: 'DELETE' });
      setExpenses(expenses.filter((e) => e.id !== id));
    } catch (err) {
      // Local state delete for offline mode
      setExpenses(expenses.filter((e) => e.id !== id));
    }
  };

  const filteredExpenses = expenses.filter((exp) => {
    if (filter === 'All') return true;
    const expDate = new Date(exp.date);
    const now = new Date();
    if (filter === 'Daily') {
      return expDate.toDateString() === now.toDateString();
    } else if (filter === 'Weekly') {
      const diffTime = Math.abs(now - expDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7;
    } else if (filter === 'Monthly') {
      return expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
    } else if (filter === 'Yearly') {
      return expDate.getFullYear() === now.getFullYear();
    }
    return true;
  });

  const totalExpense = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Expense Tracker</h1>
        <p className="text-gray-400 text-sm mt-1">Add, review, and organize your monthly expenditures.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Expense Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl h-fit">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit flex items-center gap-2">
            <Plus className="w-5 h-5 text-primaryCyan" />
            Add New Expense
          </h3>

          <form onSubmit={handleAddExpense} className="space-y-4">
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
                placeholder="e.g. Grocery shopping"
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primaryCyan to-accentViolet text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-primaryCyan/10 hover:brightness-110"
            >
              Add Transaction
            </button>
          </form>
        </div>

        {/* Expenses List & Filter */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-darkCard/30 p-4 rounded-xl border border-white/5">
            {/* Filters */}
            <div className="flex gap-2">
              {['All', 'Daily', 'Weekly', 'Monthly', 'Yearly'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    filter === f
                      ? 'bg-primaryCyan/20 text-primaryCyan border border-primaryCyan/30'
                      : 'text-gray-400 hover:text-white bg-white/5 border border-transparent'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Total widget */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Total:</span>
              <span className="text-xl font-bold text-red-400 font-outfit">
                ₹{totalExpense.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* List */}
          <div className="space-y-3">
            {filteredExpenses.length === 0 ? (
              <div className="glass-panel p-8 text-center text-gray-500 rounded-2xl border border-white/5">
                No expense entries found for this period.
              </div>
            ) : (
              filteredExpenses.map((exp) => (
                <div
                  key={exp.id}
                  className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center justify-between shadow-md hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
                      <ArrowDownCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{exp.description || exp.category}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-primaryCyan" />
                          {exp.category}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(exp.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-bold text-red-400 text-base font-outfit">
                      -₹{exp.amount.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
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
