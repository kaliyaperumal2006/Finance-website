import React, { useState, useEffect } from 'react';
import { request } from '../utils/api';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { TrendingUp, TrendingDown, DollarSign, Activity, CreditCard, Sparkles } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const [summary, setSummary] = useState({
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
    savings: 0,
    investmentValue: 0,
    loanBalance: 0
  });
  const [loading, setLoading] = useState(true);

  // Mock data for fallback or initialization
  const fallbackSummary = {
    totalBalance: 42000,
    monthlyIncome: 65000,
    monthlyExpense: 23000,
    savings: 42000,
    investmentValue: 78000,
    loanBalance: 120000
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const data = await request('/dashboard/summary');
      if (data) {
        setSummary(data);
      }
    } catch (err) {
      console.warn('Backend offline, loading premium mock view', err);
      setSummary(fallbackSummary);
    } finally {
      setLoading(false);
    }
  };

  // Chart configs
  const barData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Income',
        data: [50000, 55000, 52000, 58000, 60000, 62000, summary.monthlyIncome || fallbackSummary.monthlyIncome],
        backgroundColor: '#06b6d4',
        borderRadius: 6
      },
      {
        label: 'Expenses',
        data: [20000, 22000, 18000, 25000, 21000, 24000, summary.monthlyExpense || fallbackSummary.monthlyExpense],
        backgroundColor: '#8b5cf6',
        borderRadius: 6
      }
    ]
  };

  const pieData = {
    labels: ['Food', 'Rent', 'Shopping', 'Fuel', 'Entertainment', 'Others'],
    datasets: [
      {
        data: [25, 35, 15, 10, 10, 5],
        backgroundColor: [
          '#ef4444',
          '#3b82f6',
          '#ec4899',
          '#f59e0b',
          '#8b5cf6',
          '#10b981'
        ],
        borderWidth: 0
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: '#9ca3af',
          font: { family: 'Plus Jakarta Sans' }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af' }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af' }
      }
    }
  };

  const stats = [
    { name: 'Total Balance', value: summary.totalBalance, icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { name: 'Monthly Income', value: summary.monthlyIncome, icon: TrendingUp, color: 'text-primaryCyan', bg: 'bg-primaryCyan/10' },
    { name: 'Monthly Expense', value: summary.monthlyExpense, icon: TrendingDown, color: 'text-red-400', bg: 'bg-red-500/10' },
    { name: 'Savings', value: summary.savings, icon: Activity, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { name: 'Investments', value: summary.investmentValue, icon: Sparkles, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { name: 'Loan Balance', value: summary.loanBalance, icon: CreditCard, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Financial Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Real-time overview of your accounts, investments, and loan positions.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="glass-panel p-6 rounded-2xl flex items-center justify-between border border-white/5 shadow-lg">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{stat.name}</p>
              <h3 className="text-2xl font-bold text-white mt-2 font-outfit">
                ₹{stat.value.toLocaleString('en-IN')}
              </h3>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit">Monthly Cash Flow Comparison</h3>
          <div className="h-80 flex items-center justify-center">
            <Bar data={barData} options={chartOptions} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit">Expense Distribution</h3>
          <div className="h-80 flex items-center justify-center">
            <Pie data={pieData} options={{
              ...chartOptions,
              scales: {}, // override for circular charts
              maintainAspectRatio: false
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}
