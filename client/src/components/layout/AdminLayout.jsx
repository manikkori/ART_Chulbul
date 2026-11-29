import React, { useState } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Palette,
  FolderTree,
  Users,
  MessageSquare,
  Star,
  UserCheck,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import ScribbleWordmark from '../common/ScribbleWordmark';
import Button from '../common/Button';
import ConfirmDialog from '../common/ConfirmDialog';

export const AdminLayout = () => {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { siteName } = useSettings();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#f2f1f6] flex items-center justify-center p-4">
        <div className="bg-white rounded-[28px] p-8 sm:p-10 max-w-md w-full border border-[#eae9ee] text-center space-y-5 shadow-[0_16px_48px_rgba(0,0,0,0.06)]">
          <div className="flex justify-center">
            <ScribbleWordmark text="chulbul's art" variant="white" size="md" />
          </div>
          <div className="space-y-1.5">
            <span className="eyebrow">Restricted Studio Area</span>
            <h2 className="editorial-serif text-4xl text-[#111827] font-normal">
              Admin Access Required
            </h2>
            <p className="text-[13px] text-[#6e6e73] leading-relaxed">
              Sign in with an administrator account to manage {siteName || "chulbul's art"} commissions, showcase gallery, and studio settings.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-2">
            <Button variant="pink" onClick={() => navigate('/login')}>
              Sign In as Admin
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              Back to Storefront
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Custom Orders', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Artworks Showcase', path: '/admin/artworks', icon: Palette },
    { label: 'Mediums & Styles', path: '/admin/categories', icon: FolderTree },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Queries Inbox', path: '/admin/queries', icon: MessageSquare },
    { label: 'Customer Reviews', path: '/admin/reviews', icon: Star },
    { label: 'About Manager', path: '/admin/about', icon: UserCheck },
    { label: 'Site Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f2f1f6] flex flex-col md:flex-row text-[#111827] selection:bg-[#ff0457] selection:text-white">
      {/* Mobile Frosted Header Pills */}
      <header className="md:hidden sticky top-0 z-30 px-3 pt-3 pb-2 bg-[#f2f1f6]/80 backdrop-blur-md flex items-center justify-between">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 h-[44px] px-4 rounded-full bg-white border border-[#eae9ee] shadow-xs"
        >
          <ScribbleWordmark text="chulbul's art" variant="white" size="xs" />
          <span className="px-2 py-0.5 rounded-full bg-[#ffe5ee] text-[#ff0155] text-[10px] font-bold uppercase">
            Studio
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label="Toggle studio menu"
          className="w-[44px] h-[44px] rounded-full bg-white border border-[#eae9ee] shadow-xs flex items-center justify-center text-[#111827]"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/35 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sleek Studio Sidebar */}
      <aside
        className={`
          fixed md:sticky top-0 left-0 z-40 h-screen w-[264px] shrink-0 bg-white border-r border-[#eae9ee] flex flex-col justify-between
          transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] md:translate-x-0
          ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between px-2 pt-1">
            <Link to="/" className="flex flex-col gap-1">
              <ScribbleWordmark text="chulbul's art" variant="white" size="sm" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff0155]">
                Studio Admin
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden w-8 h-8 rounded-full bg-[#f2f1f6] flex items-center justify-center text-[#111827]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.exact}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] font-semibold transition-all ${
                      isActive
                        ? 'bg-[#111827] text-white shadow-[0_6px_18px_rgba(17,24,39,0.16)]'
                        : 'text-[#3c3c43] hover:bg-[#f2f1f6] hover:text-[#111827]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#ff0457]' : 'text-[#8e8e93]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#f0eff4] bg-[#f8f7fb] space-y-1.5">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between px-4 py-2.5 rounded-full text-[12px] font-semibold text-[#3c3c43] hover:text-[#ff0457] hover:bg-white transition-colors"
          >
            <span>Open Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-full text-[12px] font-semibold text-[#ef4444] hover:bg-[#fff1f2] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Studio Workspace */}
      <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 xl:p-10 overflow-x-clip">
        <div className="max-w-[1200px] mx-auto">
          <Outlet />
        </div>
      </main>

      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Admin Sign Out"
        message="Are you sure you want to exit the Admin Studio?"
        confirmText="Sign Out"
        cancelText="Stay"
        confirmVariant="danger"
      />
    </div>
  );
};

export default AdminLayout;
