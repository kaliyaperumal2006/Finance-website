import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getUser } from '../utils/api';
import { Bell, User, Calendar, Settings } from 'lucide-react';

export default function Header() {
  const user = getUser();
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Demo notifications based on the requirements spec
  const [notifications] = useState([
    { id: 1, text: 'Budget limit exceeded: You have spent 85% of your Food budget.', type: 'warning' },
    { id: 2, text: 'Loan EMI reminder: Education Loan EMI due tomorrow.', type: 'info' },
    { id: 3, text: 'Goal achieved! You saved ₹80,000 for your Buy Laptop goal.', type: 'success' },
    { id: 4, text: 'Investment updated: SIP order of ₹5,000 processed.', type: 'success' }
  ]);

  const getNotificationStyles = (type) => {
    switch (type) {
      case 'warning': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'info': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'success': return 'bg-green-500/10 text-green-400 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="h-20 bg-darkCard/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 relative z-30">
      <div className="flex items-center gap-2 text-gray-400 text-sm">
        <Calendar className="w-4 h-4 text-primaryCyan" />
        <span>{formattedDate}</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Settings Button */}
        <Link
          to="/settings"
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-white/10 hover:text-white hover:border-white/20 transition-all"
          title="Profile Settings"
        >
          <Settings className="w-5 h-5" />
        </Link>

        {/* Notifications Icon and Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-white/10 hover:text-white transition-all relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primaryCyan rounded-full" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-white/10 rounded-2xl shadow-2xl p-4 z-50">
              <h4 className="text-sm font-semibold text-white mb-3 flex items-center justify-between">
                Notifications
                <span className="text-xs font-normal text-primaryCyan bg-primaryCyan/10 px-2 py-0.5 rounded-full">
                  {notifications.length} Active
                </span>
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 text-xs rounded-xl border ${getNotificationStyles(notif.type)}`}
                  >
                    {notif.text}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Badge */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primaryCyan to-accentViolet flex items-center justify-center text-white font-semibold text-sm">
            {user ? user.firstName.charAt(0) : 'U'}
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-white">
              {user ? `${user.firstName} ${user.lastName}` : 'FinPilot User'}
            </p>
            <p className="text-[10px] text-gray-400 capitalize">{user ? user.role.toLowerCase() : 'user'}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
