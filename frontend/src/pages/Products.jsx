import React, { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, X, AlertTriangle } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-darkBg/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="glass-dark w-full max-w-lg relative z-10 animate-slide-up overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-1.5 rounded-lg"><X size={20}/></button>
        </div>
        <div className="p-6 bg-darkCard/95">
          {children}
        </div>
      </div>
    </div>
  );
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    lowStockThreshold: ''
  });

  useEffect(() => {
    fetchData();
  }, [search]); // re-fetch on search change

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(`/products?search=${search}`),
        api.get('/categories')
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditId(product._id);
      setFormData({
        name: product.name,
        category: product.category?._id || '',
        price: product.price,
        quantity: product.quantity,
        lowStockThreshold: product.lowStockThreshold
      });
    } else {
      setEditId(null);
      setFormData({ name: '', category: categories[0]?._id || '', price: '', quantity: '0', lowStockThreshold: '10' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/products/${editId}`, formData);
        toast.success('Product updated successfully');
      } else {
        await api.post('/products', formData);
        toast.success('Product created successfully');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.msg || 'An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        toast.success('Product deleted');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-darkCard/50 p-4 rounded-2xl border border-white/5">
        <div className="relative w-full sm:w-96">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search products by exact phrase..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-darkBg/80 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all font-medium shadow-inner"
          />
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-accent hover:from-primaryHover hover:to-primary text-white font-medium py-3 px-5 rounded-xl shadow-lg shadow-primary/25 transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
        >
          <Plus size={20} />
          New Product
        </button>
      </div>

      <div className="glass-dark overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5 uppercase text-xs font-semibold tracking-wider text-gray-400">
                <th className="p-5">Name</th>
                <th className="p-5">Category</th>
                <th className="p-5">Price</th>
                <th className="p-5">Stock Qty</th>
                <th className="p-5">Status</th>
                <th className="p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-400">Loading records...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-400">No products found.</td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-5 font-medium text-white">{product.name}</td>
                    <td className="p-5 text-gray-300">
                      <span className="px-3 py-1 rounded-full bg-white/5 text-xs border border-white/5">
                        {product.category?.name || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="p-5 text-emerald-400 font-medium">${product.price?.toFixed(2)}</td>
                    <td className="p-5 font-medium">{product.quantity}</td>
                    <td className="p-5">
                      {product.quantity <= product.lowStockThreshold ? (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 w-max">
                          <AlertTriangle size={12} /> Low Stock
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 w-max inline-block">
                          Healthy
                        </span>
                      )}
                    </td>
                    <td className="p-5 text-right space-x-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenModal(product)} className="p-2 text-primary hover:bg-primary/20 rounded-lg transition-colors inline-block">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(product._id)} className="p-2 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors inline-block">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editId ? 'Edit Product' : 'Add New Product'}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Product Name</label>
            <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none" />
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Category</label>
            <select required value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none appearance-none font-sans">
              <option value="" disabled>Select a category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Price ($)</label>
              <input type="number" step="0.01" required value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Stock Quantity</label>
              <input type="number" required value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Low Stock Alert Threshold</label>
            <input type="number" required value={formData.lowStockThreshold} onChange={(e) => setFormData({...formData, lowStockThreshold: e.target.value})} className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:outline-none" />
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-medium transition-colors">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-3 bg-primary hover:bg-primaryHover text-white rounded-xl font-medium shadow-lg shadow-primary/25 transition-all">
              {editId ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Products;
