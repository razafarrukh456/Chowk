import React from 'react';
import { ShoppingBag, Star, TrendingUp, Users, Clock, ArrowUpRight, Calculator, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/src/lib/utils';

const StatCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", color)}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <div className="flex items-center gap-2">
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        <span className="text-[10px] text-green-500 font-bold flex items-center">
          <ArrowUpRight className="w-3 h-3" /> +12%
        </span>
      </div>
    </div>
  </div>
);

const QuickAction = ({ title, desc, icon: Icon, to, color }: any) => (
  <Link to={to} className="group bg-white border border-slate-100 rounded-3xl p-6 hover:shadow-xl transition-all hover:-translate-y-1">
    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform", color)}>
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
    <p className="text-xs text-slate-500 mb-4">{desc}</p>
    <div className="flex items-center text-blue-600 text-xs font-bold gap-1 mt-auto">
      Get Started <ArrowUpRight className="w-3 h-3" />
    </div>
  </Link>
);

export const HomePage = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10 pb-20">
      {/* Hero Header */}
      <div className="relative bg-slate-900 rounded-[3rem] p-10 text-white overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-4xl font-bold mb-4 tracking-tight">Everything you need for your <span className="text-blue-400">Construction</span> project.</h1>
          <p className="text-slate-400 text-lg mb-8 leading-relaxed">
            Connect with top-rated professionals, estimate costs instantly, and buy high-quality materials—all in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/marketplace" className="px-8 py-4 bg-blue-600 rounded-2xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">
              Find Professionals
            </Link>
            <Link to="/estimator" className="px-8 py-4 bg-white/10 backdrop-blur-md rounded-2xl font-bold hover:bg-white/20 transition-colors border border-white/10">
              Cost Estimator
            </Link>
          </div>
        </div>
        
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 right-20 w-80 h-80 bg-slate-100/5 rotate-12 -translate-y-10 hidden lg:block border-[20px] border-white/5 rounded-3xl"></div>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Active Projects" value="3" icon={TrendingUp} color="bg-blue-100 text-blue-600" />
        <StatCard label="Hired Workers" value="12" icon={Users} color="bg-green-100 text-green-600" />
        <StatCard label="Total Spent" value="$12,450" icon={ShoppingBag} color="bg-amber-100 text-amber-600" />
        <StatCard label="Upcoming Bookings" value="2" icon={Clock} color="bg-purple-100 text-purple-600" />
      </div>

      {/* Quick Access */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <QuickAction 
            title="Post a Job" 
            desc="Broadcast your service needs to verified professionals." 
            icon={Plus} 
            to="/jobs" 
            color="bg-slate-100 text-slate-900" 
          />
          <QuickAction 
            title="Material Store" 
            desc="Buy cement, bricks, and steel at best market rates." 
            icon={ShoppingBag} 
            to="/store" 
            color="bg-amber-50 text-amber-600" 
          />
          <QuickAction 
            title="Cost Estimator" 
            desc="Get a detailed budget breakdown for your project." 
            icon={Calculator} 
            to="/estimator" 
            color="bg-blue-50 text-blue-600" 
          />
          <QuickAction 
            title="Hire Workers" 
            desc="Browse top-rated masons, electricians, and more." 
            icon={Users} 
            to="/marketplace" 
            color="bg-green-50 text-green-600" 
          />
        </div>
      </div>

      {/* Recent Activity / Featured Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-900">Market Trends</h2>
            <select className="text-xs bg-slate-50 border-none rounded-lg px-3 py-1 font-bold focus:ring-0">
              <option>Materials</option>
              <option>Labor Rates</option>
            </select>
          </div>
          <div className="space-y-6">
             {[
               { name: 'OPC Cement', price: '$8.50/Bag', change: '+2.4%', up: true },
               { name: 'Bricks (Class A)', price: '$0.40/Unit', change: '-1.2%', up: false },
               { name: 'TMT Steel Bar', price: '$940/Ton', change: '+0.8%', up: true },
             ].map((item, i) => (
               <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center font-bold text-xs">{item.name[0]}</div>
                   <div>
                     <p className="font-bold text-slate-900 text-sm">{item.name}</p>
                     <p className="text-xs text-slate-500">Last updated today</p>
                   </div>
                 </div>
                 <div className="text-right">
                   <p className="font-bold text-slate-900 text-sm">{item.price}</p>
                   <p className={cn("text-[10px] font-bold uppercase", item.up ? "text-green-500" : "text-red-500")}>
                     {item.up ? '↑' : '↓'} {item.change}
                   </p>
                 </div>
               </div>
             ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white h-full relative overflow-hidden flex flex-col justify-between">
              <div className="relative z-10">
                <Star className="w-10 h-10 text-white/50 mb-4" />
                <h3 className="text-2xl font-bold mb-2">BuildLink Pro</h3>
                <p className="text-blue-100 text-sm leading-relaxed mb-6">
                  Get exclusive access to premium contractors, zero booking fees, and extended site protection.
                </p>
              </div>
              <button className="relative z-10 w-full py-4 bg-white text-blue-600 rounded-2xl font-bold hover:bg-blue-50 transition-colors shadow-xl">
                Upgrade Now
              </button>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-10"></div>
           </div>
        </div>
      </div>
    </div>
  );
};
