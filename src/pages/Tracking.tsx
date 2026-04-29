import React, { useEffect, useState } from 'react';
import { MapPin, Navigation, Clock, Shield, Search, Loader2 } from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { UserProfile } from '@/src/types';
import { cn } from '@/src/lib/utils';

const TrackingProfile = ({ name, role, photoUrl, status, lastUpdate, active, onClick }: any) => (
  <div 
    onClick={onClick}
    className={cn(
      "p-4 border-b border-slate-100 flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors",
      active && "bg-blue-50/50 border-blue-100"
    )}
  >
    <div className="relative">
      <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500 overflow-hidden">
        {photoUrl ? <img src={photoUrl} alt="" className="w-full h-full object-cover" /> : name.split(' ').map((n: string) => n[0]).join('')}
      </div>
      <div className={cn("absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white", status === 'online' ? "bg-green-500" : "bg-slate-300")}></div>
    </div>
    <div className="flex-1 overflow-hidden">
      <h3 className="text-sm font-bold text-slate-900 truncate">{name}</h3>
      <p className="text-xs text-slate-500 truncate">{role}</p>
      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400">
        <Clock className="w-3 h-3" />
        {lastUpdate ? `Updated ${new Date(lastUpdate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'No location yet'}
      </div>
    </div>
    {active && <Navigation className="w-4 h-4 text-blue-600" />}
  </div>
);

export const TrackingPage = () => {
  const [workers, setWorkers] = useState<UserProfile[]>([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'worker'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as UserProfile));
      setWorkers(data);
      if (data.length > 0 && !selectedWorkerId) {
        setSelectedWorkerId(data[0].id);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return () => unsubscribe();
  }, [selectedWorkerId]);

  const selectedWorker = workers.find(w => w.id === selectedWorkerId);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-slate-50">
      {/* Sidebar - Tracking List */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-lg font-bold text-slate-900 mb-4 tracking-tight">Active Tracking</h1>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search providers..." 
              className="w-full pl-9 pr-4 py-2.5 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-600 outline-none transition-all"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Finding workers...</p>
            </div>
          ) : workers.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-400 font-medium">No workers currently tracked.</p>
            </div>
          ) : (
            workers.map(worker => (
              <TrackingProfile 
                key={worker.id}
                name={worker.name}
                role={worker.skills?.[0] || 'General Contractor'}
                photoUrl={worker.photoUrl}
                status={worker.isOnline ? 'online' : 'offline'}
                lastUpdate={worker.location?.updatedAt}
                active={selectedWorkerId === worker.id}
                onClick={() => setSelectedWorkerId(worker.id)}
              />
            ))
          )}
        </div>
        
        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <div className="bg-white p-5 rounded-[1.5rem] border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Privacy & Safety</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed mb-4 font-medium">
              Location tracking is only active during scheduled booking hours and can be disabled anytime by the provider.
            </p>
            <button className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-slate-200">
              Manage Permissions
            </button>
          </div>
        </div>
      </div>
      
      {/* Main Map Area */}
      <div className="flex-1 map-bg relative h-full">
        {selectedWorker ? (
          <>
            <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md p-6 rounded-[2rem] shadow-2xl border border-white/50 w-72 animate-in slide-in-from-left-5 duration-500">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100 transition-transform hover:scale-110">
                  <Navigation className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Worker Status</h3>
                  <p className="text-[10px] text-blue-600 uppercase font-black tracking-widest">
                    {selectedWorker.isOnline ? "Live Tracking Active" : "Currently Offline"}
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={cn("h-full bg-blue-600 rounded-full", selectedWorker.isOnline ? "w-[85%] animate-pulse" : "w-0")}></div>
                </div>
                <p className="text-[10px] text-slate-500 font-bold truncate">
                  {selectedWorker.location?.address || 'Searching for coordinates...'}
                </p>
              </div>
            </div>
            
            {/* Map Pips */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
               <div className="w-6 h-6 bg-blue-600 rounded-full worker-pip border-4 border-white shadow-2xl animate-bounce"></div>
               <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap">
                  {selectedWorker.name}
               </div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-200/20 backdrop-blur-sm">
            <div className="p-8 bg-white/90 backdrop-blur-md rounded-[2.5rem] shadow-2xl border border-white/50 text-center max-w-xs scale-100 hover:scale-105 transition-transform duration-500">
              <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-4 animate-bounce" />
              <h3 className="text-lg font-bold text-slate-900 mb-2">Select a Professional</h3>
              <p className="text-xs text-slate-500 font-medium">Pick a worker from the list to see their last known location and arrival status.</p>
            </div>
          </div>
        )}
        
        <div className="absolute bottom-8 right-8 flex flex-col gap-3">
          <button className="p-4 bg-white shadow-2xl rounded-2xl border border-slate-100 hover:bg-slate-50 transition-all text-slate-600 active:scale-95 shadow-slate-200">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-4 bg-blue-600 shadow-2xl rounded-2xl border border-blue-500 hover:bg-blue-700 transition-all text-white active:scale-95 shadow-blue-200">
            <Navigation className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
