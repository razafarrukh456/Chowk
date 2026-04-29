import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { UserProfile } from '@/src/types';
import { Settings, LogOut, MapPin, Star, Briefcase, Mail, Phone, Edit2, Check, X, Award } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useProfile } from '../lib/useProfile';

export const ProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { profile: currentProfile } = useProfile();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<UserProfile>>({});

  const isOwnProfile = userId === 'me' || userId === currentProfile?.id;
  const targetId = userId === 'me' ? currentProfile?.id : userId;

  useEffect(() => {
    async function fetchProfile() {
      if (!targetId) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'users', targetId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          setProfile({ ...data, id: docSnap.id });
          setForm(data);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${targetId}`);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [targetId]);

  const handleUpdate = async () => {
    if (!targetId) return;
    try {
      await updateDoc(doc(db, 'users', targetId), {
        ...form,
        updatedAt: Date.now()
      });
      setProfile(prev => prev ? { ...prev, ...form } : null);
      setEditing(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${targetId}`);
    }
  };

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      navigate('/auth');
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)] bg-slate-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold text-slate-900">Profile Not Found</h2>
        <p className="text-slate-500 mt-2">The user you are looking for does not exist.</p>
        {isOwnProfile && (
          <button onClick={() => navigate('/auth')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold">
            Sign In / Create Profile
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8 pb-20">
      {/* Header Profile Card */}
      <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="w-32 h-32 bg-slate-100 rounded-3xl flex items-center justify-center text-4xl font-bold text-slate-400 border-4 border-white shadow-xl shadow-slate-100 uppercase overflow-hidden">
            {profile.photoUrl ? (
              <img src={profile.photoUrl} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              profile.name.split(' ').map(n => n[0]).join('')
            )}
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">{profile.name}</h1>
              <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-100 italic transition-all">
                {profile.role}
              </span>
            </div>
            
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-medium text-slate-500">
              <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-500 fill-amber-500" /> {profile.rating} ({profile.reviewCount} reviews)</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {profile.location?.address || 'Location not set'}</span>
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-blue-500" /> {profile.experienceYears || 0} yrs exp.</span>
            </div>
          </div>

          {isOwnProfile && (
            <div className="flex gap-2">
              {!editing ? (
                <button 
                  onClick={() => setEditing(true)}
                  className="p-3 bg-slate-50 text-slate-600 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-100"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={handleUpdate} className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-colors">
                    <Check className="w-5 h-5" />
                  </button>
                  <button onClick={() => setEditing(false)} className="p-3 bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-50"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Bio Section */}
          <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-4">Professional Bio</h3>
            {editing ? (
              <textarea 
                value={form.bio || ''} 
                onChange={e => setForm({...form, bio: e.target.value})}
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none h-32"
                placeholder="Tell others about your expertise..."
              />
            ) : (
              <p className="text-slate-600 leading-relaxed font-normal">
                {profile.bio || "This user hasn't added a bio yet."}
              </p>
            )}
          </div>

          {/* Skills Section */}
          <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-4">Expertise & Skills</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills?.length ? profile.skills.map((skill, i) => (
                <span key={i} className="px-4 py-2 bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-100">
                  {skill}
                </span>
              )) : (
                <p className="text-xs text-slate-400">No skills listed.</p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           {/* Quick Stats */}
           <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl">
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Hourly Rate</p>
                  <h4 className="text-3xl font-black">${profile.hourlyRate || 0}<span className="text-sm font-medium text-slate-500">/hr</span></h4>
                </div>
                
                <div className="pt-4 border-t border-slate-800 space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-blue-400" />
                    <span className="truncate">{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-blue-400" />
                    <span>{profile.paymentInfo?.accountNumber || '(---) --- ----'}</span>
                  </div>
                </div>

                {isOwnProfile && (
                  <button 
                    onClick={handleSignOut}
                    className="w-full mt-4 flex items-center justify-center gap-2 py-3 bg-red-500/10 text-red-500 rounded-2xl font-bold text-sm hover:bg-red-500 hover:text-white transition-all outline-none border-none"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                )}
              </div>
           </div>

           {/* Achievements Placeholder */}
           <div className="bg-blue-600/5 border border-blue-600/10 p-8 rounded-[2.5rem]">
              <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-4">Verification Level</h4>
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                    <Check className="w-6 h-6 stroke-[3]" />
                 </div>
                 <div>
                    <p className="font-bold text-slate-900 text-sm">Identity Verified</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Background Checked</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
