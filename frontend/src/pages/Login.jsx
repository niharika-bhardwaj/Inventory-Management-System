import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await login(email, password);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-darkBg flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-primary/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 pointer-events-none"></div>
      <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-accent/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 pointer-events-none"></div>
      
      <div className="glass-dark w-full max-w-md p-10 z-10 animate-slide-up relative">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl pointer-events-none"></div>
        
        <div className="text-center mb-8 relative">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg shadow-primary/25 mb-4 border border-white/10">
            <LogIn size={32} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Sphere <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">IMS</span></h2>
          <p className="text-gray-400 text-sm">Secure Inventory System Login</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all shadow-inner"
              placeholder="admin@example.com"
              required
              disabled={loading}
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-darkBg/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all shadow-inner"
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-accent hover:from-primaryHover hover:to-primary text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-primary/25 transform transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-darkBg focus:ring-primary"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Enter Workspace'
            )}
          </button>
        </form>
        
        <div className="mt-6 text-center relative z-10">
            <p className="text-sm text-gray-400">
              Don't have an account? <Link to="/register" className="text-primary hover:text-primaryHover font-medium transition-colors">Register here</Link>
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
