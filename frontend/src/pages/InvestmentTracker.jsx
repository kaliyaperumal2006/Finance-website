import React, { useState, useEffect } from 'react';
import { request } from '../utils/api';
import { Plus, Trash2, ArrowUpRight, ArrowDownRight, Tag } from 'lucide-react';

const realMarketAssets = {
  Stocks: [
    { name: 'Reliance Industries (RELIANCE)', currentPrice: 2450 },
    { name: 'Tata Consultancy Services (TCS)', currentPrice: 3420 },
    { name: 'HDFC Bank (HDFCBANK)', currentPrice: 1610 },
    { name: 'Infosys Ltd (INFY)', currentPrice: 1480 },
    { name: 'Tata Motors (TATAMOTORS)', currentPrice: 935 },
    { name: 'State Bank of India (SBIN)', currentPrice: 780 },
    { name: 'Apple Inc. (AAPL)', currentPrice: 15300 },
    { name: 'Tesla Inc. (TSLA)', currentPrice: 14800 },
    { name: 'Nvidia Corp (NVDA)', currentPrice: 92000 }
  ],
  'Mutual Funds': [
    { name: 'Parag Parikh Flexi Cap Fund', currentPrice: 62.5 },
    { name: 'SBI Bluechip Fund', currentPrice: 85.2 },
    { name: 'HDFC Mid-Cap Opportunities Fund', currentPrice: 145.8 },
    { name: 'Mirae Asset Large Cap Fund', currentPrice: 98.4 },
    { name: 'Axis Small Cap Fund', currentPrice: 76.1 }
  ],
  SIP: [
    { name: 'Nifty 50 Index Fund SIP', currentPrice: 220.5 },
    { name: 'Nifty Next 50 Index Fund SIP', currentPrice: 180.2 },
    { name: 'Nasdaq 100 ETF SIP', currentPrice: 1450 }
  ],
  Gold: [
    { name: 'Digital Gold (24K - 1gm)', currentPrice: 7250 },
    { name: 'Gold BeES ETF', currentPrice: 62.1 },
    { name: 'Sovereign Gold Bond (SGB)', currentPrice: 6500 }
  ],
  Silver: [
    { name: 'Digital Silver (1gm)', currentPrice: 88 },
    { name: 'Silver BeES ETF', currentPrice: 78.5 }
  ],
  Cryptocurrency: [
    { name: 'Bitcoin (BTC)', currentPrice: 5420000 },
    { name: 'Ethereum (ETH)', currentPrice: 285000 },
    { name: 'Solana (SOL)', currentPrice: 12500 }
  ],
  'Fixed Deposit': [
    { name: 'SBI Term Deposit (7.1% p.a.)', currentPrice: 100000 },
    { name: 'HDFC FD (7.25% p.a.)', currentPrice: 100000 }
  ],
  'Real Estate': [
    { name: 'REIT - Embassy Office Parks', currentPrice: 380 },
    { name: 'REIT - Mindspace Business Parks', currentPrice: 340 }
  ]
};

export default function InvestmentTracker() {
  const [investments, setInvestments] = useState([]);
  const [assetType, setAssetType] = useState('Stocks');
  const [name, setName] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [isCustomAsset, setIsCustomAsset] = useState(false);
  const [loading, setLoading] = useState(false);

  const assetTypes = [
    'Stocks',
    'Mutual Funds',
    'SIP',
    'Gold',
    'Silver',
    'Cryptocurrency',
    'Fixed Deposit',
    'Real Estate'
  ];

  const defaultInvestments = [
    { id: '1', assetType: 'Stocks', name: 'Tata Consultancy Services (TCS)', buyPrice: 3200, quantity: 10, currentPrice: 3420 },
    { id: '2', assetType: 'Mutual Funds', name: 'Parag Parikh Flexi Cap Fund', buyPrice: 50, quantity: 200, currentPrice: 62.5 },
    { id: '3', assetType: 'Gold', name: 'Digital Gold (24K - 1gm)', buyPrice: 6200, quantity: 5, currentPrice: 7250 }
  ];

  useEffect(() => {
    fetchInvestments();
  }, []);

  // Reset name and prices when assetType changes to prevent mixups
  useEffect(() => {
    setName('');
    setBuyPrice('');
    setQuantity('');
    setCurrentPrice('');
    setIsCustomAsset(false);
  }, [assetType]);

  const fetchInvestments = async () => {
    try {
      const data = await request('/investments');
      if (data && data.length > 0) {
        setInvestments(data);
      } else {
        setInvestments(defaultInvestments);
      }
    } catch (err) {
      console.warn('Backend offline, using fallback investments', err);
      setInvestments(defaultInvestments);
    }
  };

  const handleAddInvestment = async (e) => {
    e.preventDefault();
    if (!name || !buyPrice || !quantity || !currentPrice || isNaN(buyPrice) || isNaN(quantity) || isNaN(currentPrice)) return;

    setLoading(true);
    const payload = {
      assetType,
      name,
      buyPrice: parseFloat(buyPrice),
      quantity: parseFloat(quantity),
      currentPrice: parseFloat(currentPrice),
      date: new Date().toISOString()
    };

    try {
      const saved = await request('/investments', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (saved) {
        setInvestments([saved, ...investments]);
      }
    } catch (err) {
      const mockSaved = {
        id: Math.random().toString(),
        ...payload
      };
      setInvestments([mockSaved, ...investments]);
    } finally {
      setName('');
      setBuyPrice('');
      setQuantity('');
      setCurrentPrice('');
      setIsCustomAsset(false);
      setLoading(false);
    }
  };

  const handleDeleteInvestment = async (id) => {
    try {
      await request(`/investments/${id}`, { method: 'DELETE' });
      setInvestments(investments.filter((i) => i.id !== id));
    } catch (err) {
      setInvestments(investments.filter((i) => i.id !== id));
    }
  };

  // Math
  const totalInvested = investments.reduce((sum, item) => sum + (item.buyPrice * item.quantity), 0);
  const totalCurrentValue = investments.reduce((sum, item) => sum + (item.currentPrice * item.quantity), 0);
  const totalProfitLoss = totalCurrentValue - totalInvested;
  const plPercentage = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-outfit">Investment Tracker</h1>
        <p className="text-gray-400 text-sm mt-1">Track asset values, mutual funds, SIPs, gold, and real estate performance.</p>
      </div>

      {/* Aggregate Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-white/5">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Invested</span>
          <h3 className="text-2xl font-bold text-white mt-2 font-outfit">₹{totalInvested.toLocaleString('en-IN')}</h3>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-white/5">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Current Value</span>
          <h3 className="text-2xl font-bold text-white mt-2 font-outfit">₹{totalCurrentValue.toLocaleString('en-IN')}</h3>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Profit / Loss</span>
            <h3 className={`text-2xl font-bold mt-2 font-outfit ${totalProfitLoss >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {totalProfitLoss >= 0 ? '+' : ''}₹{totalProfitLoss.toLocaleString('en-IN')}
            </h3>
          </div>
          <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
            totalProfitLoss >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
          }`}>
            {totalProfitLoss >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {plPercentage.toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl h-fit">
          <h3 className="text-lg font-bold text-white mb-6 font-outfit flex items-center gap-2">
            <Plus className="w-5 h-5 text-primaryCyan" />
            Add Investment
          </h3>

          <form onSubmit={handleAddInvestment} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Asset Type</label>
              <select
                value={assetType}
                onChange={(e) => setAssetType(e.target.value)}
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              >
                {assetTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Asset Name</label>
              {!isCustomAsset ? (
                <select
                  value={name}
                  required
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'CUSTOM') {
                      setIsCustomAsset(true);
                      setName('');
                      setCurrentPrice('');
                      setBuyPrice('');
                    } else {
                      setName(val);
                      const selectedAsset = realMarketAssets[assetType]?.find(a => a.name === val);
                      if (selectedAsset) {
                        setCurrentPrice(selectedAsset.currentPrice.toString());
                        setBuyPrice(selectedAsset.currentPrice.toString());
                      }
                    }
                  }}
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                >
                  <option value="">-- Choose Market Asset --</option>
                  {realMarketAssets[assetType]?.map((asset) => (
                    <option key={asset.name} value={asset.name}>
                      {asset.name}
                    </option>
                  ))}
                  <option value="CUSTOM">➕ Type Custom Asset...</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Custom Investment Name"
                    className="flex-1 bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomAsset(false);
                      setName('');
                    }}
                    className="px-3 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl text-xs border border-white/10 font-semibold"
                  >
                    Market
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Buy Price (₹)</label>
                <input
                  type="number"
                  required
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  placeholder="0"
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Quantity</label>
                <input
                  type="number"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0"
                  className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Current Price (₹)</label>
              <input
                type="number"
                required
                value={currentPrice}
                onChange={(e) => setCurrentPrice(e.target.value)}
                placeholder="0"
                className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primaryCyan"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primaryCyan to-accentViolet text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-primaryCyan/10 hover:brightness-110"
            >
              Add Asset
            </button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2 space-y-3">
          {investments.length === 0 ? (
            <div className="glass-panel p-8 text-center text-gray-500 rounded-2xl border border-white/5">
              No portfolio assets registered.
            </div>
          ) : (
            investments.map((inv) => {
              const investedVal = inv.buyPrice * inv.quantity;
              const currentVal = inv.currentPrice * inv.quantity;
              const profLoss = currentVal - investedVal;
              const returnPercent = investedVal > 0 ? (profLoss / investedVal) * 100 : 0;

              return (
                <div
                  key={inv.id}
                  className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center justify-between shadow-md hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 text-gray-400 flex items-center justify-center">
                      <Tag className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{inv.name}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                        <span className="text-primaryCyan font-medium">{inv.assetType}</span>
                        <span>Qty: {inv.quantity}</span>
                        <span>Avg: ₹{inv.buyPrice}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="font-bold text-white text-sm">₹{currentVal.toLocaleString('en-IN')}</p>
                      <span className={`text-xs font-semibold flex items-center justify-end gap-0.5 ${
                        profLoss >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {profLoss >= 0 ? '+' : ''}{returnPercent.toFixed(1)}%
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteInvestment(inv.id)}
                      className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
