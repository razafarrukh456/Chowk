import React, { useState } from 'react';
import { ShoppingBag, Search, Filter, Star, Truck, ShieldCheck, ArrowRight, Tag } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const MaterialCard = ({ name, brand, price, unit, imageLetter, rating, color }: any) => (
  <div className="bg-white border border-slate-100 rounded-[2rem] p-6 hover:shadow-xl transition-all group cursor-pointer hover:-translate-y-1">
    <div className={cn("w-full aspect-square rounded-2xl flex items-center justify-center text-4xl font-bold mb-6 group-hover:scale-105 transition-transform", color)}>
      {imageLetter}
    </div>
    <div>
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-bold text-slate-900">{name}</h3>
          <p className="text-xs text-slate-500 font-medium">{brand}</p>
        </div>
        <div className="flex items-center text-amber-500 gap-0.5">
          <Star className="w-3 h-3 fill-current" />
          <span className="text-xs font-bold">{rating}</span>
        </div>
      </div>
      <div className="flex items-center justify-between mt-4">
        <div>
          <p className="text-lg font-bold text-slate-900">${price}</p>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Per {unit}</p>
        </div>
        <button className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-blue-600 transition-colors shadow-lg active:scale-95">
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
);

export const StorePage = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Cement', 'Bricks', 'Steel', 'Sand', 'Paint', 'Tools'];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10 pb-20">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Material Marketplace</h1>
          <p className="text-slate-500 mt-1">Get authentic construction materials at wholesale prices.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative w-72">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search materials..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 outline-none shadow-sm"
            />
          </div>
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
            <Filter className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "px-6 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all ring-1",
              activeCategory === cat 
                ? "bg-slate-900 text-white ring-slate-900 shadow-lg" 
                : "bg-white text-slate-500 ring-slate-100 hover:ring-slate-200"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured Promotional Banner */}
      <div className="bg-amber-100 rounded-[3rem] p-10 flex flex-col lg:flex-row items-center gap-10 overflow-hidden relative">
        <div className="relative z-10 flex-1 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg">
            <Tag className="w-3 h-3" /> Flash Deal
          </div>
          <h2 className="text-4xl font-bold text-amber-900 leading-tight">Lucky Cement (OPC) <br/> <span className="text-amber-600">Save 15% Today</span></h2>
          <p className="text-amber-800/70 max-w-sm">Premium quality OPC cement for foundations and heavy-duty structural work. Verified by BuildLink Pro.</p>
          <button className="px-8 py-4 bg-amber-900 text-white rounded-2xl font-bold hover:bg-amber-950 transition-colors flex items-center gap-2">
            Add to Cart - $7.25/Bag <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="w-64 h-64 bg-amber-200 rounded-[3rem] rotate-12 flex items-center justify-center text-8xl font-black text-amber-300 select-none">
          LC
        </div>
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <MaterialCard 
          name="OPC Cement" 
          brand="Lucky Cement" 
          price="8.50" 
          unit="Bag" 
          imageLetter="C" 
          rating="4.9" 
          color="bg-blue-50 text-blue-400"
        />
        <MaterialCard 
          name="Red Bricks" 
          brand="Shandaar Bricks" 
          price="0.38" 
          unit="Unit" 
          imageLetter="B" 
          rating="4.7" 
          color="bg-red-50 text-red-400"
        />
        <MaterialCard 
          name="TMT Steel" 
          brand="Mughal Steel" 
          price="940" 
          unit="Ton" 
          imageLetter="S" 
          rating="4.8" 
          color="bg-slate-100 text-slate-400"
        />
        <MaterialCard 
          name="Wall Paint" 
          brand="Berger Paints" 
          price="45" 
          unit="Gallon" 
          imageLetter="P" 
          rating="5.0" 
          color="bg-green-50 text-green-400"
        />
      </div>

      {/* Trust Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-900">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Instant Delivery</h4>
            <p className="text-xs text-slate-500">Same-day delivery to your site.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-900">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Quality Assured</h4>
            <p className="text-xs text-slate-500">100% genuine parts & materials.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-900">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Best Price</h4>
            <p className="text-xs text-slate-500">Wholesale rates for everyone.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
