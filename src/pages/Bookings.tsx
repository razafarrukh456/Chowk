import React, { useState, useEffect } from 'react';
import { Calendar, Clock, DollarSign, MapPin, MoreHorizontal, Check, X, AlertCircle, Star, Wallet, ChevronRight, Loader2 } from 'lucide-react';
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { Booking } from '@/src/types';
import { cn } from '@/src/lib/utils';

const ReviewModal = ({ isOpen, onClose, name }: any) => {
  const [rating, setRating] = useState(4);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Star className="w-10 h-10 text-amber-500 fill-current" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">Rate {name}</h2>
        <p className="text-sm text-slate-500 mb-8 text-center px-4 font-medium leading-relaxed">How was your experience with this professional? Your feedback helps the community.</p>
        
        <div className="flex justify-center gap-3 mb-10">
          {[1, 2, 3, 4, 5].map((star) => (
            <button 
              key={star} 
              onClick={() => setRating(star)}
              className={cn("p-1 transition-all hover:scale-125 active:scale-95", rating >= star ? "text-amber-500" : "text-slate-100")}
            >
              <Star className={cn("w-9 h-9", rating >= star && "fill-current")} />
            </button>
          ))}
        </div>

        <textarea 
          placeholder="Detailed feedback (optional)..." 
          className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm mb-8 focus:ring-2 focus:ring-blue-600 outline-none h-28 font-medium placeholder:text-slate-300 transition-shadow"
        />

        <div className="flex flex-col gap-3">
          <button onClick={onClose} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200">Submit Review</button>
          <button onClick={onClose} className="w-full py-2 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-600 transition-colors">Maybe Later</button>
        </div>
      </div>
    </div>
  );
};

const PaymentModal = ({ isOpen, onClose, amount, bookingId }: any) => {
  if (!isOpen) return null;

  const handlePay = async () => {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, { status: 'accepted', updatedAt: Date.now() });
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="w-16 h-16 bg-green-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2 text-center tracking-tight">Complete Payment</h2>
        <p className="text-sm text-slate-500 mb-10 text-center font-medium">Securing your booking for <span className="text-slate-950 font-black text-lg">${amount}</span></p>
        
        <div className="space-y-4 mb-10">
          <button className="w-full p-6 border-2 border-slate-100 rounded-3xl flex items-center justify-between hover:border-blue-600 hover:bg-blue-50/10 transition-all group active:scale-95">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center font-black text-amber-600 italic text-xl shadow-inner shadow-amber-100/50">JC</div>
              <div>
                <span className="font-bold text-slate-900 block text-base">JazzCash</span>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Mobile Wallet</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-600 transition-colors" />
          </button>
          <button className="w-full p-6 border-2 border-slate-100 rounded-3xl flex items-center justify-between hover:border-green-600 hover:bg-green-50/10 transition-all group active:scale-95">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center font-black text-green-600 italic text-xl shadow-inner shadow-green-100/50">EP</div>
              <div>
                <span className="font-bold text-slate-900 block text-base">EasyPaisa</span>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Instant Pay</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-green-600 transition-colors" />
          </button>
        </div>

        <button onClick={handlePay} className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-bold hover:bg-blue-700 transition-all active:scale-95 shadow-xl shadow-blue-100 mb-6">
          Authorize Secure Payment
        </button>
        <button onClick={onClose} className="w-full py-2 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-600">Cancel Transaction</button>
      </div>
    </div>
  );
};

const BookingCard = ({ booking }: { booking: Booking, key?: string }) => {
  const [showReview, setShowReview] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [worker, setWorker] = useState<any>(null);

  useEffect(() => {
    const path = `users/${booking.workerId}`;
    getDoc(doc(db, 'users', booking.workerId)).then(snap => {
      if (snap.exists()) setWorker(snap.data());
    }).catch(error => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }, [booking.workerId]);

  const handleStatusUpdate = async (newStatus: string) => {
    const path = `bookings/${booking.id}`;
    try {
      const bookingRef = doc(db, 'bookings', booking.id);
      await updateDoc(bookingRef, { status: newStatus, updatedAt: Date.now() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const statusColors: any = {
    pending: "bg-amber-100 text-amber-700",
    accepted: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    cancelled: "bg-slate-100 text-slate-700",
    negotiating: "bg-purple-100 text-purple-700",
    rejected: "bg-red-100 text-red-700"
  };

  return (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-8 hover:shadow-2xl transition-all relative overflow-hidden group">
      {booking.status === 'completed' && (
        <div className="absolute top-0 right-0 p-3">
          <div className="bg-blue-600 text-white p-1.5 rounded-full shadow-lg">
            <Check className="w-4 h-4" />
          </div>
        </div>
      )}

      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center font-bold text-slate-500 overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
             {worker?.photoUrl ? (
               <img src={worker.photoUrl} alt="" className="w-full h-full object-cover" />
             ) : (
               (worker?.name || 'A B').split(' ').map((n: string) => n[0]).join('')
             )}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg tracking-tight">{worker?.name || 'Loading...'}</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{worker?.skills?.[0] || 'Professional Construction'}</p>
          </div>
        </div>
        <div className={cn("px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border", statusColors[booking.status])}>
          {booking.status}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-y-6 mb-8 bg-slate-50 p-6 rounded-3xl">
        <div className="flex items-center gap-3 text-slate-500">
          <Calendar className="w-4 h-4 text-blue-600" />
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Date</p>
            <span className="text-xs font-bold text-slate-900">Today</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-slate-500 pl-4 border-l border-slate-200">
          <DollarSign className="w-4 h-4 text-green-600" />
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Rate</p>
            <span className="text-xs font-bold text-slate-900">${booking.rate}/hr</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-slate-500 col-span-2">
          <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span className="text-xs font-medium text-slate-900 truncate">122 Madison Ave, New York</span>
        </div>
      </div>
      
      <div className="flex flex-col gap-3">
        {booking.status === 'pending' || booking.status === 'negotiating' ? (
          <div className="flex gap-3">
            <button 
              onClick={() => handleStatusUpdate('accepted')}
              className="flex-1 py-3.5 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
            >
              Accept Rate
            </button>
            <button 
              onClick={() => handleStatusUpdate('negotiating')}
              className="flex-1 py-3.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95"
            >
              Counter
            </button>
          </div>
        ) : booking.status === 'accepted' ? (
          <div className="flex gap-3">
             <button onClick={() => setShowPayment(true)} className="flex-1 py-3.5 bg-green-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-green-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-100 active:scale-95">
               <Wallet className="w-4 h-4" /> Pay Now
             </button>
             <button 
               onClick={() => handleStatusUpdate('completed')}
               className="flex-1 py-3.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95"
             >
               Mark Complete
             </button>
          </div>
        ) : booking.status === 'completed' ? (
          <button 
            onClick={() => setShowReview(true)}
            className="w-full py-4 bg-amber-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-amber-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-100 active:scale-95"
          >
            <Star className="w-4 h-4 fill-current" /> Rate Professional
          </button>
        ) : (
          <button className="w-full py-3.5 bg-white border-2 border-slate-100 text-slate-700 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95">
            Booking Details
          </button>
        )}
      </div>

      <ReviewModal isOpen={showReview} onClose={() => setShowReview(false)} name={worker?.name} />
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} amount={booking.rate * 8} bookingId={booking.id} />
    </div>
  );
};

export const BookingsPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'bookings'),
      where('clientId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Booking)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Project Bookings</h1>
          <p className="text-slate-500 font-medium">Manage your service requests, payments, and work progress.</p>
        </div>
      </div>
      
      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Loading your projects...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center bg-white p-20 rounded-[3rem] border-2 border-dashed border-slate-200">
           <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
             <Calendar className="w-10 h-10 text-slate-200" />
           </div>
           <h3 className="text-2xl font-bold text-slate-900 mb-2 font-mono">No Active Bookings</h3>
           <p className="text-slate-500 max-w-sm mx-auto font-medium">You haven't booked any professionals yet. Start your journey by exploring the marketplace.</p>
           <button className="mt-8 px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 active:scale-95">Explore Marketplace</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {bookings.map(booking => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}
      
      {/* Negotiation History / Alert */}
      <div className="mt-12 bg-slate-900 rounded-[3.5rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-slate-300">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="max-w-xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 bg-blue-500 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-lg">Smart Tip</div>
              <span className="text-sm font-bold text-slate-400 italic">Project Efficiency</span>
            </div>
            <h2 className="text-4xl font-bold leading-tight tracking-tight">
              Professionals are 45% more likely to accept <span className="text-blue-400">long-term projects</span> even with lower hourly rates.
            </h2>
            <button className="px-10 py-5 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-all active:scale-95 shadow-xl">
              Optimization Guide
            </button>
          </div>
          <div className="w-48 h-48 bg-slate-800 rounded-[2.5rem] rotate-12 flex items-center justify-center text-7xl font-black text-slate-700 select-none shadow-2xl border border-slate-700/50">
            %
          </div>
        </div>
        
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-700/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl"></div>
      </div>
    </div>
  );
};
