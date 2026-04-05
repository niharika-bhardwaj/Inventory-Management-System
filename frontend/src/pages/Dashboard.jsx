import React, { useState, useEffect } from 'react';
import api from '../api';
import { Package, Tags, AlertTriangle, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="glass-dark p-6 relative overflow-hidden group">
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 transition-transform group-hover:scale-150 ${colorClass}`}></div>
    <div className="flex items-start justify-between relative z-10">
      <div>
        <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">{title}</p>
        <h3 className="text-3xl font-bold text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${colorClass} bg-opacity-20`}>
        <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalValue: 0,
    lowStock: 0,
    categoriesCount: 0
  });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories')
        ]);
        
        const products = productsRes.data;
        const categories = categoriesRes.data;

        // Calculate Stats
        let totalVal = 0;
        let lowQtyCount = 0;
        const categoryMap = {};
        
        categories.forEach(c => {
          categoryMap[c._id] = { name: c.name, count: 0 };
        });

        products.forEach(p => {
          totalVal += (p.price * p.quantity);
          if (p.quantity <= p.lowStockThreshold) {
            lowQtyCount++;
          }
          if (p.category?._id && categoryMap[p.category._id]) {
            categoryMap[p.category._id].count++;
          }
        });

        setStats({
          totalProducts: products.length,
          totalValue: totalVal,
          lowStock: lowQtyCount,
          categoriesCount: categories.length
        });

        // Format for recharts
        const dataForChart = Object.values(categoryMap).filter(c => c.count > 0);
        setChartData(dataForChart);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center text-gray-400 py-10 animate-pulse">Loading Analytics...</div>;

  return (
    <div className="space-y-8 pb-10">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Inventory Value" value={`$${stats.totalValue.toLocaleString(undefined, {minimumFractionDigits: 2})}`} icon={DollarSign} colorClass="bg-emerald-500 text-emerald-500" />
        <StatCard title="Total Items" value={stats.totalProducts} icon={Package} colorClass="bg-primary text-primary" />
        <StatCard title="Categories" value={stats.categoriesCount} icon={Tags} colorClass="bg-accent text-accent" />
        <StatCard title="Low Stock Alerts" value={stats.lowStock} icon={AlertTriangle} colorClass="bg-rose-500 text-rose-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 glass-dark p-6">
          <h3 className="text-lg font-semibold mb-6 text-white/90 tracking-tight">Products Distribution by Category</h3>
          <div className="h-80 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    cursor={{ fill: '#334155', opacity: 0.2 }}
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={40}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#8b5cf6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-gray-500">No category data available</div>
            )}
          </div>
        </div>

        {/* Info panel */}
        <div className="glass-dark p-6 flex flex-col justify-center items-center text-center space-y-4 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-3xl rounded-full"></div>
           <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 blur-3xl rounded-full"></div>
           
           <div className="w-20 h-20 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.3)] mb-2 group">
             <AlertTriangle size={36} className={`text-rose-400 ${stats.lowStock > 0 ? 'animate-pulse' : ''}`} />
           </div>
           
           <h3 className="text-xl font-bold text-white tracking-tight">Stock Health</h3>
           {stats.lowStock > 0 ? (
              <p className="text-rose-400 font-medium">{stats.lowStock} item(s) are currently running low on stock and need immediate attention.</p>
           ) : (
              <p className="text-emerald-400 font-medium">Inventory is healthy. No immediate restocks required!</p>
           )}
           <button className="mt-4 px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-sm font-medium transition-colors text-white">
             Generate Full Report
           </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
