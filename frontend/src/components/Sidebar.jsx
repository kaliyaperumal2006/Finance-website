import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clearAuthToken } from '../utils/api';
import {
  LayoutDashboard,
  TrendingDown,
  TrendingUp,
  Wallet,
  LineChart,
  Landmark,
  Target,
  Calculator,
  Bot,
  FileSpreadsheet,
  LogOut,
  Shield
} from 'lucide-react';

export default function Sidebar({ onLogout }) {
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Expense Tracker', path: '/expenses', icon: TrendingDown },
    { name: 'Income Tracker', path: '/income', icon: TrendingUp },
    { name: 'Budget Planner', path: '/budgets', icon: Wallet },
    { name: 'Investment Tracker', path: '/investments', icon: LineChart },
    { name: 'Loan Manager', path: '/loans', icon: Landmark },
    { name: 'Savings Goals', path: '/goals', icon: Target },
    { name: 'AI Advisor', path: '/advisor', icon: Bot },
    { name: 'Calculators', path: '/calculators', icon: Calculator },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet },
  ];

  const handleLogout = () => {
    clearAuthToken();
    onLogout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-darkCard border-r border-white/5 flex flex-col min-h-screen">
      <div className="p-6 flex items-center gap-3 border-b border-white/5">
        <div className="w-9 h-9 bg-gradient-to-tr from-primaryCyan to-accentViolet rounded-lg flex items-center justify-center shadow-lg shadow-primaryCyan/20">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white font-outfit">
          Fin<span className="text-primaryCyan">Pilot</span> AI
        </span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-primaryCyan/20 to-accentViolet/10 text-primaryCyan border-l-4 border-primaryCyan shadow-sm'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3.5 w-full px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
