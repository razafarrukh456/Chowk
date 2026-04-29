import React, { useState, useEffect } from 'react';
import { Search, MapPin, DollarSign, Briefcase, ChevronRight, Bell, Plus, X, Loader2, Clock } from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { JobRequest } from '@/src/types';
import { cn } from '@/src/lib/utils';

const JobCard = ({ job, active, onClick }: { job: JobRequest, active?: boolean, onClick?: () => void, key?: string }) => (
  <div 
    onClick={onClick}
    className={cn(
      "p-6 bg-white border-2 rounded-[2rem] hover:shadow-2xl transition-all cursor-pointer group animate-in zoom-in-95 duration-300",
      active ? "border-blue-600 ring-8 ring-blue-50/50 -translate-y-1" : "border-slate-100 hover:border-blue-200"
    )}
  >
    <div className="flex justify-between items-start mb-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-12">
          <Briefcase className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight">{job.title}</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{job.category}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-lg font-black text-slate-900 font-mono">${job.budget}</p>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Est. Budget</p>
      </div>
    </div>
    
    <div className="flex items-center gap-6 text-[11px] text-slate-500 mb-8 font-medium">
      <span className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-full"><MapPin className="w-3.5 h-3.5 text-blue-500" /> {job.location || 'Local Site'}</span>
      <span className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-slate-300" /> 2h ago</span>
    </div>
    
    <button className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-600 transition-all flex items-center justify-center gap-3 shadow-xl active:scale-95">
      Send Proposal <ChevronRight className="w-4 h-4" />
    </button>
  </div>
);

export const JobMarketPage = () => {
  const [showPostJob, setShowPostJob] = useState(false);
  const [jobs, setJobs] = useState<JobRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [newJob, setNewJob] = useState({ title: '', category: 'Masonry', budget: '', description: '' });

  useEffect(() => {
    const q = query(collection(db, 'jobRequests'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setJobs(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as JobRequest)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'jobRequests');
    });

    return () => unsubscribe();
  }, []);

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, 'jobRequests'), {
        ...newJob,
        clientId: auth.currentUser.uid,
        status: 'open',
        createdAt: serverTimestamp(),
        budget: Number(newJob.budget)
      });
      setShowPostJob(false);
      setNewJob({ title: '', category: 'Masonry', budget: '', description: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'jobRequests');
    }
  };

  const workerCategory = 'Electrician';

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12 pb-20">
      <div className="bg-slate-950 rounded-[3.5rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-blue-100">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-4 tracking-tight leading-tight">Construction <br/> <span className="text-blue-500">Job Market</span></h1>
          <p className="text-slate-400 max-w-sm font-medium leading-relaxed mb-10">
            The largest marketplace for construction leads and service requests. Find verified local talent or broadcast your project.
          </p>
          <div className="flex flex-wrap items-center gap-4">
             <button onClick={() => setShowPostJob(true)} className="px-10 py-5 bg-blue-600 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-700 transition-all active:scale-95 shadow-xl shadow-blue-500/20 flex items-center gap-3">
               <Plus className="w-5 h-5" /> Post Project
             </button>
             <div className="px-6 py-4 bg-white/5 backdrop-blur-xl rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 flex items-center gap-3 text-slate-300">
               Trending: <span className="text-blue-400 font-black">{workerCategory}</span>
             </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-12 hidden lg:block">
           <div className="w-32 h-32 bg-blue-600/10 rounded-[3rem] items-center justify-center flex border-2 border-white/5 rotate-12 shadow-2xl">
             <Briefcase className="w-16 h-16 text-blue-500/50" />
           </div>
        </div>
        
        {/* Background Decor */}
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl translate-y-1/2 translate-x-1/2"></div>
      </div>

      {showPostJob && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3.5rem] p-10 max-w-xl w-full shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Post Project</h2>
              <button onClick={() => setShowPostJob(false)} className="p-3 hover:bg-slate-50 rounded-2xl transition-colors"><X className="w-6 h-6 text-slate-300" /></button>
            </div>
            
            <form onSubmit={handlePostJob} className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block italic">Job Title</label>
                <input 
                  type="text" 
                  required
                  value={newJob.title}
                  onChange={e => setNewJob({...newJob, title: e.target.value})}
                  placeholder="e.g. Need Mason for Garden Wall..." 
                  className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium placeholder:text-slate-300" 
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block italic">Category</label>
                  <select 
                    value={newJob.category}
                    onChange={e => setNewJob({...newJob, category: e.target.value})}
                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-bold text-sm"
                  >
                    <option>Masonry</option>
                    <option>Electrical</option>
                    <option>Plumbing</option>
                    <option>Carpentry</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block italic">Budget ($)</label>
                  <input 
                    type="number" 
                    required
                    value={newJob.budget}
                    onChange={e => setNewJob({...newJob, budget: e.target.value})}
                    placeholder="Est. budget" 
                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-bold text-sm" 
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block italic">Description</label>
                <textarea 
                  required
                  value={newJob.description}
                  onChange={e => setNewJob({...newJob, description: e.target.value})}
                  placeholder="Tell professionals what you need..." 
                  className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none h-40 font-medium leading-relaxed" 
                />
              </div>
              <button className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-blue-600 transition-all shadow-2xl shadow-slate-200 active:scale-95">
                Broadcast Project to Pros
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-slate-100">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-blue-600 transition-colors" />
          <input 
            type="text" 
            placeholder="Search matching projects..." 
            className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
          />
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-4 bg-white border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all shadow-sm">Distance</button>
          <button className="px-6 py-4 bg-white border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all shadow-sm">Budget</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {loading ? (
           <div className="col-span-full flex flex-col items-center justify-center h-48 gap-4">
             <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
             <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scanning Leads...</p>
           </div>
        ) : jobs.length === 0 ? (
           <div className="col-span-full text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No project leads found yet</p>
           </div>
        ) : (
          jobs.map(job => (
            <JobCard 
              key={job.id} 
              job={job}
            />
          ))
        )}
      </div>
      
      {/* Privacy Notice */}
      <div className="mt-16 bg-white border-2 border-slate-50 p-10 rounded-[2.5rem] flex flex-col sm:flex-row items-center gap-8 shadow-xl shadow-slate-100/50">
        <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-[2rem] flex items-center justify-center flex-shrink-0 shadow-inner">
          <Bell className="w-10 h-10" />
        </div>
        <div>
          <h4 className="text-xl font-bold text-slate-900 mb-2">Smart Lead Filtering</h4>
          <p className="text-sm text-slate-500 leading-relaxed font-medium">
            Project requests are automatically matched with your skill profile. We filter out noise so you can focus on high-intent clients. Keep your profile updated for better visibility.
          </p>
        </div>
      </div>
    </div>
  );
};
