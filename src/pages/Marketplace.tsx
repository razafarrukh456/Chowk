import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, MessageSquare, Plus, Minus, Target, Loader2 } from 'lucide-react';
import { collection, query, where, getDocs, addDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { UserProfile } from '@/src/types';
import { cn } from '@/src/lib/utils';

const ContractorCard = ({ worker, active, onClick }: { worker: UserProfile, active?: boolean, onClick: () => void, key?: string }) => {
  const navigate = useNavigate();

  const handleChat = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!auth.currentUser) {
      navigate('/auth');
      return;
    }

    try {
      const chatsRef = collection(db, 'chats');
      const q = query(chatsRef, where('participants', 'array-contains', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      
      let chat = querySnapshot.docs.find(doc => doc.data().participants.includes(worker.id));
      
      if (!chat) {
        const newChat = await addDoc(chatsRef, {
          participants: [auth.currentUser.uid, worker.id],
          lastMessage: '',
          unreadCount: { [worker.id]: 0, [auth.currentUser.uid]: 0 },
          updatedAt: Date.now()
        });
        navigate(`/messages?chatId=${newChat.id}`);
      } else {
        navigate(`/messages?chatId=${chat.id}`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'chats');
    }
  };

  const name = worker.name;
  const role = worker.skills?.[0] || 'Professional Contractor';
  const exp = 8; // Mock data if not in profile
  const rate = worker.hourlyRate || 45;
  const rating = worker.rating || 5.0;
  const reviews = worker.reviewCount || 0;

  return (
    <div 
      onClick={onClick}
      className={cn(
        "p-6 border-2 rounded-[2rem] cursor-pointer transition-all duration-300",
        active 
          ? "border-blue-600 bg-white shadow-xl shadow-blue-100/50 -translate-y-1" 
          : "border-slate-100 bg-white/50 hover:border-blue-200 hover:bg-white"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-200 rounded-2xl overflow-hidden flex items-center justify-center font-bold text-slate-500 shadow-inner group-hover:scale-105 transition-transform">
            {worker.photoUrl ? <img src={worker.photoUrl} alt="" className="w-full h-full object-cover" /> : name.split(' ').map((n: string) => n[0]).join('')}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">{name}</h3>
            <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">{role} • {exp} yrs exp.</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className={cn("text-lg font-black font-mono", active ? "text-blue-600" : "text-slate-900")}>
            ${rate}/h
          </span>
          <div className={cn("w-1.5 h-1.5 rounded-full mt-1", worker.isOnline ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-slate-300")}></div>
        </div>
      </div>
      
      <div className="mt-5 flex items-center gap-6 text-[11px]">
        <span className="flex items-center text-amber-500 font-bold">
          <Star className="w-3.5 h-3.5 fill-current mr-1.5 transition-transform group-hover:rotate-12" />
          {rating} <span className="text-slate-400 font-medium ml-1.5">({reviews} reviews)</span>
        </span>
        <span className="text-slate-400 flex items-center font-bold">
          <MapPin className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
          Nearby
        </span>
      </div>
      
      {active && (
        <div className="mt-6 flex gap-3 animate-in slide-in-from-top-2 duration-300">
          <button className="flex-1 py-3.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-blue-700 shadow-lg shadow-blue-100 active:scale-95 transition-all">BOOK NOW</button>
          <button 
            onClick={handleChat}
            className="flex-1 py-3.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-3 h-3" /> CHAT
          </button>
        </div>
      )}
    </div>
  );
};

const NegotiationWidget = ({ worker }: { worker: UserProfile | null }) => {
  if (!worker) return null;
  return (
    <div className="absolute top-8 left-8 bg-white/95 backdrop-blur-md p-6 rounded-[2.5rem] shadow-2xl w-80 border border-white/50 z-10 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Negotiation Ready</span>
      </div>
      <div className="flex justify-between items-center mb-2">
        <p className="text-sm font-bold text-slate-900">{worker.name}</p>
        <span className="text-[10px] font-black font-mono bg-blue-50 text-blue-600 px-2 py-1 rounded-lg border border-blue-100">${worker.hourlyRate || 45}/h</span>
      </div>
      <p className="text-[11px] text-slate-600 italic border-l-2 border-slate-200 pl-3 mb-6 leading-relaxed font-medium">
        "I'm available for structural work. Can we discuss long-term pricing for the foundation phase?"
      </p>
      <div className="flex gap-3">
        <button className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-100 active:scale-95 transition-all">OFFER $40</button>
        <button className="flex-1 py-3 bg-slate-100 text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all">MESSAGE</button>
      </div>
    </div>
  );
};

const MapControl = ({ icon: Icon, primary }: { icon: any, primary?: boolean }) => (
  <button className={cn(
    "w-12 h-12 shadow-xl rounded-2xl flex items-center justify-center font-bold transition-all active:scale-90",
    primary ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100" : "bg-white text-slate-900 hover:bg-slate-50 border border-slate-100"
  )}>
    <Icon className="w-5 h-5" />
  </button>
);

export const Marketplace = () => {
  const [workers, setWorkers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);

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

  const selectedWorker = workers.find(w => w.id === selectedWorkerId) || null;

  return (
    <div className="flex-1 grid grid-cols-12 h-[calc(100vh-64px)] overflow-hidden bg-slate-50">
      {/* Sidebar List */}
      <div className="col-span-12 lg:col-span-4 border-r border-slate-200 bg-white p-8 flex flex-col h-full overflow-hidden shrink-0">
        <div className="flex flex-col gap-6 mb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Marketplace</h2>
            <div className="flex gap-1.5 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">
              <span className="text-blue-600">{workers.length}</span> Active
            </div>
          </div>
          <div className="flex gap-2">
            <select className="flex-1 text-xs border border-slate-100 bg-slate-50 rounded-xl px-4 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none appearance-none transition-all">
              <option>Nearby Services</option>
              <option>Top Rated Only</option>
              <option>Price: Low-High</option>
            </select>
            <button className="px-4 py-3 bg-slate-900 text-white rounded-xl text-xs font-black active:scale-95 transition-all">FILTERS</button>
          </div>
        </div>
        
        <div className="space-y-4 overflow-y-auto pr-3 flex-1 scrollbar-hide pb-10">
          {loading ? (
             <div className="flex flex-col items-center justify-center h-48 gap-4">
               <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Locating pros...</p>
             </div>
          ) : (
            workers.map(worker => (
              <ContractorCard 
                key={worker.id}
                worker={worker}
                active={selectedWorkerId === worker.id}
                onClick={() => setSelectedWorkerId(worker.id)}
              />
            ))
          )}
        </div>
      </div>
      
      {/* Map View */}
      <div className="col-span-12 lg:col-span-8 map-bg relative h-full group overflow-hidden">
        <NegotiationWidget worker={selectedWorker} />
        
        {/* Worker Pips */}
        {workers.map((w, i) => (
          <div 
            key={w.id}
            onClick={() => setSelectedWorkerId(w.id)}
            className={cn(
              "absolute w-5 h-5 rounded-full border-4 border-white shadow-2xl cursor-pointer transition-all duration-500",
              selectedWorkerId === w.id ? "bg-blue-600 scale-150 z-20" : "bg-blue-400 scale-100 z-10 hover:scale-125"
            )}
            style={{ 
              top: `${20 + (i * 15) % 60}%`, 
              left: `${20 + (i * 20) % 60}%` 
            }}
          >
            {selectedWorkerId === w.id && (
              <div className="absolute inset-0 bg-blue-600 rounded-full animate-ping opacity-25"></div>
            )}
          </div>
        ))}
        
        {/* User House Marker */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
             <div className="w-10 h-10 bg-slate-950 rounded-2xl border-4 border-white shadow-2xl flex items-center justify-center text-xs text-white font-black rotate-45 transform transition-transform hover:rotate-0 duration-500">
               <div className="-rotate-45">P</div>
             </div>
             <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-4 py-1 rounded-full shadow-2xl border border-white/50 text-[10px] font-black uppercase tracking-widest whitespace-nowrap">
               Project Site
             </div>
          </div>
        </div>
        
        {/* Map Controls */}
        <div className="absolute bottom-10 right-10 flex flex-col gap-3">
          <MapControl icon={Plus} />
          <MapControl icon={Minus} />
          <MapControl icon={Target} primary />
        </div>
        
        {/* Footer Info */}
        <div className="absolute bottom-10 left-10 bg-white/80 backdrop-blur-md px-6 py-3 rounded-[1.5rem] shadow-2xl text-[10px] font-black text-slate-800 flex items-center gap-6 border border-white/30 uppercase tracking-widest animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div> Live Radar</span>
          <span className="flex items-center gap-2 opacity-40">Residential Zone</span>
          <span className="flex items-center gap-2">📍 Brooklyn, NY</span>
        </div>
      </div>
    </div>
  );
};
