import React, { useState } from 'react';
import { User as UserIcon, Briefcase, ChevronRight, ArrowLeft, Check, Chrome } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { cn } from '@/src/lib/utils';

type Step = 'role' | 'details' | 'success';
type Role = 'client' | 'worker';

export const AuthPage = () => {
  const [step, setStep] = useState<Step>('role');
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    skills: '',
    rate: ''
  });

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const result = await auth.signInWithPopup();
      const user = result.user;

      // Check if user profile already exists
      const path = `users/${user.uid}`;
      let userDoc: any;
      try {
        const unsubscribe = db.onSnapshot(db.doc('users', user.uid), (snippet: any) => {
          userDoc = snippet;
        });
        unsubscribe(); // Immediate check
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
      
      if (userDoc && !userDoc.exists()) {
        setForm({
          ...form,
          name: 'Construct Professional', // Mock display name
          email: user.email || ''
        });
        setStep('role');
      } else {
        // Already exists, App.tsx will redirect
      }
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const createProfile = async () => {
    if (!auth.currentUser) return;
    try {
      setLoading(true);
      const path = `users/${auth.currentUser.uid}`;
      await db.setDoc(db.doc('users', auth.currentUser.uid), {
        id: auth.currentUser.uid,
        name: form.name,
        email: form.email,
        role: role,
        bio: '',
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        hourlyRate: Number(form.rate) || 0,
        rating: 5,
        reviewCount: 0,
        isOnline: true,
        updatedAt: Date.now()
      });
      setStep('success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser?.uid}`);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step === 'role' && role) setStep('details');
    else if (step === 'details') createProfile();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-xl shadow-blue-200">CH</div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">ConstructHub</h1>
          <p className="text-slate-500 mt-2">Build your future, one connection at a time.</p>
        </div>

        {!auth.currentUser ? (
          <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm text-center">
            <h2 className="text-xl font-bold text-slate-900 mb-6 font-sans">Get Started</h2>
            <p className="text-slate-500 mb-8">Sign in with Google to create your account and start connecting.</p>
            <button 
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-4 border-2 border-slate-100 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              <Chrome className="w-5 h-5 text-blue-600" />
              Sign in with Google
            </button>
          </div>
        ) : (
          <>
            {/* Progress Bar */}
            <div className="flex gap-2 mb-8">
              {(['role', 'details', 'success'] as Step[]).map((s, i) => (
                <div 
                  key={s} 
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-all duration-500",
                    step === s || (step === 'details' && s === 'role') || step === 'success'
                      ? "bg-blue-600" 
                      : "bg-slate-200"
                  )}
                />
              ))}
            </div>

            <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm">
              {step === 'role' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 font-sans">How will you use the platform?</h2>
                  
                  <button 
                    onClick={() => setRole('client')}
                    className={cn(
                      "w-full p-5 rounded-2xl border-2 transition-all flex items-center gap-4 text-left group",
                      role === 'client' ? "border-blue-600 bg-blue-50/50" : "border-slate-100 hover:border-slate-200"
                    )}
                  >
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                      role === 'client' ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                    )}>
                      <UserIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">I'm a Client</h3>
                      <p className="text-sm text-slate-500">I want to hire professionals for my project.</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => setRole('worker')}
                    className={cn(
                      "w-full p-5 rounded-2xl border-2 transition-all flex items-center gap-4 text-left group",
                      role === 'worker' ? "border-blue-600 bg-blue-50/50" : "border-slate-100 hover:border-slate-200"
                    )}
                  >
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                      role === 'worker' ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                    )}>
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">I'm a Professional</h3>
                      <p className="text-sm text-slate-500">I want to provide my services and find jobs.</p>
                    </div>
                  </button>

                  <button 
                    disabled={!role || loading}
                    onClick={handleNext}
                    className="w-full mt-6 py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 transition-colors"
                  >
                    {loading ? "Processing..." : "Continue"} <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {step === 'details' && (
                <div className="space-y-5">
                  <button onClick={() => setStep('role')} className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-sm font-medium mb-4">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Almost there!</h2>
                  <p className="text-sm text-slate-500 mb-6">Tell us a bit about yourself.</p>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Full Name</label>
                    <input 
                      type="text" 
                      value={form.name}
                      onChange={e => setForm({...form, name: e.target.value})}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                      placeholder="e.g. Robert Smith"
                    />
                  </div>

                  {role === 'worker' && (
                    <>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Primary Skill</label>
                        <input 
                          type="text" 
                          value={form.skills}
                          onChange={e => setForm({...form, skills: e.target.value})}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                          placeholder="e.g. Masonry, Plumbing"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Desired Hourly Rate ($)</label>
                        <input 
                          type="number" 
                          value={form.rate}
                          onChange={e => setForm({...form, rate: e.target.value})}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                          placeholder="45"
                        />
                      </div>
                    </>
                  )}

                  <button 
                    onClick={handleNext}
                    disabled={loading}
                    className="w-full mt-6 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? "Creating..." : "Create Account"}
                  </button>
                </div>
              )}

              {step === 'success' && (
                <div className="text-center py-6">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome aboard!</h2>
                  <p className="text-slate-500 mb-8 px-4">Your account has been created successfully. You can now start exploring.</p>
                  
                  <button 
                    onClick={() => window.location.href = '/'}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-colors"
                  >
                    Go to Dashboard
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        <p className="text-center mt-10 text-sm text-slate-500">
          By signing in, you agree to our Terms of Service.
        </p>
      </div>
    </div>
  );
};
