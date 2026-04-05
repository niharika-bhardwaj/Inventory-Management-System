import React, { useContext, useMemo } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Package, Tags, ArrowRightLeft, LogOut, Bell } from 'lucide-react';

const SidebarLink = ({ to, icon: Icon, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${
        isActive 
          ? 'bg-gradient-to-r from-primary/20 to-primary/0 text-primary border-l-4 border-primary' 
          : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-4 border-transparent'
      }`
    }
  >
    <Icon size={20} className="transition-transform group-hover:scale-110" />
    <span className="font-medium tracking-wide">{children}</span>
  </NavLink>
);

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  
  const pageTitle = useMemo(() => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/products': return 'Products Inventory';
      case '/categories': return 'Taxonomy & Categories';
      case '/transactions': return 'Stock Transactions';
      default: return 'Sphere IMS';
    }
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-darkBg text-gray-100 selection:bg-primary/30 font-sans">
      <aside className="w-64 bg-darkSidebar border-r border-white/5 flex flex-col shadow-2xl relative z-20">
        <div className="h-20 flex items-center px-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <Package size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Sphere IMS</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <SidebarLink to="/" icon={LayoutDashboard}>Dashboard</SidebarLink>
          <SidebarLink to="/products" icon={Package}>Products</SidebarLink>
          <SidebarLink to="/categories" icon={Tags}>Categories</SidebarLink>
          <SidebarLink to="/transactions" icon={ArrowRightLeft}>Transactions</SidebarLink>
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 mb-4 border border-white/5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary/80 to-accent/80 flex items-center justify-center text-sm font-bold text-white shadow-inner uppercase">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all font-medium"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-3xl opacity-30 pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full mix-blend-screen filter blur-3xl opacity-30 pointer-events-none"></div>
        
        <header className="h-20 bg-darkBg/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 z-10 sticky top-0">
          <h1 className="text-2xl font-semibold tracking-tight text-white/90">
            {pageTitle}
          </h1>
          <div className="flex items-center gap-4">
            <button className="relative w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors border border-white/10 shadow-sm">
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 z-10 relative">
          <div className="max-w-7xl mx-auto animate-fade-in w-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
