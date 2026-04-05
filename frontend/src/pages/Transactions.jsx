import React, { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Archive, Plus, X, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-darkBg/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="glass-dark w-full max-w-lg relative z-10 animate-slide-up overflow-hidden border border-white/10">
        <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between">
          <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"><X size={20}/></button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    product: '',
    type: 'IN',
    quantity: '',
    note: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [txRes, prodRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/products')
      ]);
      setTransactions(txRes.data);
      setProducts(prodRes.data);
    } catch (error) {
      toast.error('Failed to load transaction data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions', formData);
      toast.success('Transaction logged!');
      setIsModalOpen(false);
      setFormData({ product: '', type: 'IN', quantity: '', note: '' });
      fetchData();
    } catch (error) {
       toast.error(error.response?.data?.msg || 'Transaction Failed (Stock Limit Reached?)');
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center bg-darkCard/50 p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg border border-primary/20 text-primary">
            <Archive size={20} />
          </div>
          <p className="text-sm text-gray-400">Total Records: <strong className="text-white ml-1">{transactions.length}</strong></p>
        </div>
        <button 
          onClick={() => {
            setFormData({ ...formData, product: products[0]?._id || ''});
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-accent hover:from-primaryHover hover:to-primary text-white font-medium py-3 px-5 rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={20} /> Record Process
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="text-center text-gray-400 py-10 animate-pulse">Loading transaction logs...</div>
        ) : transactions.length === 0 ? (
          <div className="text-center text-gray-500 py-14 glass-dark">No transaction history found.</div>
        ) : (
          transactions.map(tx => (
            <div key={tx._id} className="glass-dark p-5 flex flex-col sm:flex-row items-center gap-6 hover:bg-white/[0.02] transition-colors border border-white/[0.05]">
              <div className="flex items-center justify-center p-4 rounded-full flex-shrink-0 relative overflow-hidden">
                <div className={`absolute inset-0 opacity-20 ${tx.type === 'IN' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                {tx.type === 'IN' 
                  ? <ArrowDownRight size={28} className="text-emerald-500 relative z-10" /> 
                  : <ArrowUpRight size={28} className="text-rose-500 relative z-10" />
                }
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-lg font-semibold text-white/95 mb-1">{tx.product?.name || 'Unknown Product'}</h4>
                <p className="text-sm text-gray-400">
                  <span className={`font-medium ${tx.type === 'IN' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {tx.type === 'IN' ? 'Stock Added' : 'Stock Issued'}
                  </span>
                  <span className="mx-2 opacity-50">•</span>
                  Qty: <strong className="text-white">{tx.quantity}</strong>
                </p>
                {tx.note && <p className="text-sm text-gray-500 mt-2 bg-darkBg/50 p-2 rounded-lg inline-block border border-white/5">Note: {tx.note}</p>}
              </div>

              <div className="text-right flex-shrink-0">
                 <p className="text-sm font-medium text-white/80">{new Date(tx.timestamp).toLocaleDateString()}</p>
                 <p className="text-xs text-gray-500">{new Date(tx.timestamp).toLocaleTimeString()}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Stock Movement">
        <form onSubmit={handleSubmit} className="space-y-5">
           <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Type</label>
            <div className="flex bg-darkBg/50 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${formData.type === 'IN' ? 'bg-emerald-500 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                onClick={() => setFormData({...formData, type: 'IN'})}
              >
                Stock IN
              </button>
              <button
                type="button"
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${formData.type === 'OUT' ? 'bg-rose-500 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                onClick={() => setFormData({...formData, type: 'OUT'})}
              >
                Stock OUT
              </button>
            </div>
          </div>

          <div className="space-y-1 mt-4">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Target Product</label>
            <select required value={formData.product} onChange={(e) => setFormData({...formData, product: e.target.value})} className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none appearance-none">
              <option value="" disabled>Select a product to update</option>
              {products.map(p => <option key={p._id} value={p._id}>{p.name} (Current Stock: {p.quantity})</option>)}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Adjustment Quantity</label>
            <input type="number" min="1" required value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none" />
          </div>

          <div className="space-y-1">
             <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Log Note (Optional)</label>
             <textarea 
               value={formData.note}
               onChange={(e) => setFormData({...formData, note: e.target.value})}
               className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none resize-none h-24"
               placeholder="Reason for stock modification"
             ></textarea>
          </div>

          <div className="pt-2">
            <button type="submit" className="w-full px-4 py-3 border border-primary bg-primary/20 hover:bg-primary text-white rounded-xl font-semibold shadow-lg transition-all backdrop-blur-md">
              Confirm Transaction
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Transactions;
