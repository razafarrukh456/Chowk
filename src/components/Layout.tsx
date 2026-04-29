import React from 'react';
import { Home, Calendar, MessageSquare, MapPin, LayoutGrid, Search, Bell, Briefcase, ShoppingBag, Calculator, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { useProfile } from '../lib/useProfile';

interface NavItemProps {
  to: string;
  icon: React.ElementType;
  label: string;
  badge?: string;
  active?: boolean;
}

const NavItem = ({ to, icon: Icon, label, badge, active }: NavItemProps) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
      active 
        ? "bg-blue-600 text-white" 
        : "text-slate-400 hover:text-white hover:bg-slate-800"
    )}
  >
    <Icon className="w-4 h-4" />
    <span>{label}</span>
    {badge && (
      <span className="ml-auto bg-blue-500 text-[10px] px-1.5 py-0.5 rounded text-white">
        {badge}
      </span>
    )}
  </Link>
);

export const Sidebar = () => {
  const { pathname } = useLocation();
  const { profile } = useProfile();
  
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 overflow-y-auto z-50">
      <div className="p-6">
        <div className="text-blue-400 font-bold text-xl tracking-tight flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white">C</div>
          ConstructHub
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        <NavItem to="/" icon={Home} label="Dashboard" active={pathname === '/'} />
        <NavItem to="/marketplace" icon={Search} label="Find Workers" active={pathname === '/marketplace'} />
        <NavItem to="/bookings" icon={Calendar} label="Bookings" badge="3" active={pathname === '/bookings'} />
        <NavItem to="/messages" icon={MessageSquare} label="Messages" active={pathname === '/messages'} />
        <NavItem to="/jobs" icon={Briefcase} label="Job Market" active={pathname === '/jobs'} />
        <div className="pt-4 pb-2 px-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight">Tools & Resources</p>
        </div>
        <NavItem to="/store" icon={ShoppingBag} label="Material Store" active={pathname === '/store'} />
        <NavItem to="/estimator" icon={Calculator} label="Cost Estimator" active={pathname === '/estimator'} />
        <NavItem to="/tracking" icon={MapPin} label="Live Tracking" active={pathname === '/tracking'} />
      </nav>
      
      <div className="p-6 border-t border-slate-800">
        <Link to={`/profile/${profile?.id || 'me'}`} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold group-hover:bg-slate-600 transition-colors uppercase overflow-hidden">
            {profile?.photoUrl ? <img src={profile.photoUrl} alt="" className="w-full h-full object-cover" /> : (profile?.name || 'JD').split(' ').map(n => n[0]).join('')}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm text-white font-medium truncate group-hover:text-blue-400">{profile?.name || 'Loading...'}</p>
            <p className="text-xs text-slate-500 capitalize">{profile?.role || 'Guest'}</p>
          </div>
        </Link>
      </div>
    </aside>
  );
};

export const Header = () => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
      <div className="relative w-96 max-w-full">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search for materials, workers, or projects..." 
          className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest leading-tight">Current Location</p>
          <p className="text-xs font-semibold text-slate-800">122 Madison Ave, New York</p>
        </div>
        <button className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center relative hover:bg-slate-200 transition-colors">
          <Bell className="w-5 h-5 text-slate-600" />
          <div className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></div>
        </button>
      </div>
    </header>
  );
};

export const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
