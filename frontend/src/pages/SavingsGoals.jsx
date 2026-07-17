import React, { useState, useEffect } from 'react';
import { request } from '../utils/api';
import { Plus, Trash2, Target, Calendar } from 'lucide-react';

export default function SavingsGoals() {
  const [goals, setGoals] = useState([]);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);

  const defaultGoals = [
    { id: '1', name: 'Buy Laptop', targetAmount: 80000, currentAmount: 35000, deadline: '2026-12-31T00:00:00.000Z' }
  ];

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const data = await request('/goals');
      if (data) {
        setGoals(data);
      }
    } catch (err) {
      console.warn('Backend offline, using fallback goals', err);
      setGoals(defaultGoals);
    }
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!targetAmount || !currentAmount || isNaN(targetAmount) || isNaN(currentAmount)) return;

    setLoading(true);
    const payload = {
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount),
      deadline: deadline ? new Date(deadline).toISOString() : new Date(Date.now() + 31536000000).toISOString() // default +1yr
    };

    try {
      const saved = await request('/goals', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (saved) {
        setGoals([saved, ...goals]);
      }
    } catch (err) {
      const mockSaved = {
        id: Math.random().toString(),
        ...payload
      };
      setGoals([mockSaved, ...goals]);
    } finally {
      setName('');
      setTargetAmount('');
      setCurrentAmount('');
      setDeadline('');
      setLoading(false);
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await request(`/goals/${id}`, { method: 'DELETE' });
      setGoals(goals.filter((g) => g.id !== id));
    } catch (err) {
      setGoals(goals.filter((g) => g.id !== id));
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Savings Goals</h1>
        <p className="text-gray-400 text-sm mt-1">Set and monitor targets for your major life purchase milestones.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Goal Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl h-fit">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit flex items-center gap-2">
            <Plus className="w-5 h-5 text-primaryCyan" />
            Create Goal
          </h3>

          <form onSubmit={handleAddGoal} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Goal Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Buy Laptop"
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Target (₹)</label>
                <input
                  type="number"
                  required
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  placeholder="80000"
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Current Saved (₹)</label>
                <input
                  type="number"
                  required
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  placeholder="35000"
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Target Date (Deadline)</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primaryCyan to-accentViolet text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-primaryCyan/10 hover:brightness-110"
            >
              Add Savings Goal
            </button>
          </form>
        </div>

        {/* Goals List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            {goals.length === 0 ? (
              <div className="glass-panel p-8 text-center text-gray-500 rounded-2xl border border-white/5">
                No active savings goals set.
              </div>
            ) : (
              goals.map((g) => {
                const percent = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
                const roundedPercent = Math.min(Math.round(percent), 100);

                return (
                  <div key={g.id} className="glass-panel p-6 rounded-2xl border border-white/5 shadow-md space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primaryCyan/10 text-primaryCyan flex items-center justify-center">
                          <Target className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-base font-outfit">{g.name}</h4>
                          <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
                            <Calendar className="w-3.5 h-3.5 text-primaryCyan" />
                            <span>Deadline: {new Date(g.deadline).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteGoal(g.id)}
                        className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-semibold text-gray-400">
                        <span>Saved: ₹{g.currentAmount.toLocaleString('en-IN')}</span>
                        <span>Target: ₹{g.targetAmount.toLocaleString('en-IN')}</span>
                      </div>

                      {/* Progress Bar & Numeric Indicator */}
                      <div className="flex items-center gap-4">
                        <div className="flex-1 bg-white/5 h-2.5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-primaryCyan to-accentViolet h-full rounded-full transition-all duration-500"
                            style={{ width: `${roundedPercent}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-white font-outfit w-10 text-right">{roundedPercent}%</span>
                      </div>
                    </div>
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
