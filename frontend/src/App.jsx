import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import Register from './pages/Register';

// Lazy load / Stub pages to fill out the routing architecture
import Dashboard from './pages/Dashboard';
import ExpenseTracker from './pages/ExpenseTracker';
import IncomeTracker from './pages/IncomeTracker';
import BudgetPlanner from './pages/BudgetPlanner';
import InvestmentTracker from './pages/InvestmentTracker';
import LoanManager from './pages/LoanManager';
import SavingsGoals from './pages/SavingsGoals';
import AiAdvisor from './pages/AiAdvisor';
import FinancialCalculators from './pages/FinancialCalculators';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

import { getAuthToken } from './utils/api';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!getAuthToken());

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
          <Route path="/register" element={<Register onLoginSuccess={handleLoginSuccess} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#030712] text-gray-200">
        {/* Navigation Sidebar */}
        <Sidebar onLogout={handleLogout} />

        {/* Main Work Panel */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Header */}
          <Header />

          {/* Page Routing */}
          <main className="flex-1 overflow-y-auto p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/expenses" element={<ExpenseTracker />} />
              <Route path="/income" element={<IncomeTracker />} />
              <Route path="/budgets" element={<BudgetPlanner />} />
              <Route path="/investments" element={<InvestmentTracker />} />
              <Route path="/loans" element={<LoanManager />} />
              <Route path="/goals" element={<SavingsGoals />} />
              <Route path="/advisor" element={<AiAdvisor />} />
              <Route path="/calculators" element={<FinancialCalculators />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
