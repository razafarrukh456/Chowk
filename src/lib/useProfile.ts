import { useState, useEffect } from 'react';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { UserProfile } from '../types';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user: any) => {
      if (user) {
        const path = `users/${user.uid}`;
        const unsubscribeProfile = db.onSnapshot(db.doc('users', user.uid), (docSnippet: any) => {
          if (docSnippet.exists()) {
            setProfile({ ...docSnippet.data() as UserProfile, id: docSnippet.id });
          } else {
            setProfile(null);
          }
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  return { profile, loading };
}
