import React, { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-darkBg/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="glass-dark w-full max-w-sm relative z-10 animate-slide-up overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10">
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-lg font-bold text-white tracking-tight">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-1 rounded-lg"><X size={18}/></button>
        </div>
        <div className="p-6 bg-darkCard/95">
          {children}
        </div>
      </div>
    </div>
  );
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [categoryName, setCategoryName] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (error) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cat = null) => {
    if (cat) {
      setEditId(cat._id);
      setCategoryName(cat.name);
    } else {
      setEditId(null);
      setCategoryName('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return toast.error('Name is required');
    try {
      if (editId) {
        await api.put(`/categories/${editId}`, { name: categoryName });
        toast.success('Category updated');
      } else {
        await api.post('/categories', { name: categoryName });
        toast.success('Category created');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.msg || 'An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete category? Ensure no products are actively using it.')) {
      try {
        await api.delete(`/categories/${id}`);
        toast.success('Category removed');
        fetchCategories();
      } catch (error) {
        toast.error('Failed or category in use.');
      }
    }
  };

  return (
    <div className="space-y-6 pb-10 max-w-4xl">
      <div className="flex justify-between items-center bg-darkCard/50 p-4 rounded-2xl border border-white/5">
        <h2 className="text-xl font-medium text-white/80 pl-2">System Taxonomy</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-white font-medium py-2.5 px-5 rounded-xl shadow-lg shadow-accent/20 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={18} />
          New Category
        </button>
      </div>

      <div className="glass-dark overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/5 uppercase text-xs font-semibold tracking-wider text-gray-400">
              <th className="p-5 w-2/3">Category Name</th>
              <th className="p-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan="2" className="p-8 text-center text-gray-400">Loading categories...</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan="2" className="p-8 text-center text-gray-400">No categories found.</td></tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat._id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-5 font-medium text-white/90">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-accent"></div>
                      {cat.name}
                    </div>
                  </td>
                  <td className="p-5 text-right space-x-2">
                    <button onClick={() => handleOpenModal(cat)} className="p-2 text-primary hover:bg-primary/20 rounded-lg transition-colors">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => handleDelete(cat._id)} className="p-2 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editId ? 'Edit Category' : 'New Category'}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Category Name</label>
            <input 
              type="text" 
              required 
              value={categoryName} 
              onChange={(e) => setCategoryName(e.target.value)} 
              className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-accent/50 focus:outline-none" 
              placeholder="e.g. Electronics"
            />
          </div>
          
          <div className="pt-2 flex gap-3">
             <button type="submit" className="flex-1 px-4 py-3 bg-accent hover:bg-accent/80 text-white rounded-xl font-medium shadow-lg shadow-accent/25 transition-all">
              Save Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Categories;
