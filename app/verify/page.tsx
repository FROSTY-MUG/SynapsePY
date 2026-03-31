'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export const dynamic = 'force-dynamic';

function VerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link.');
      return;
    }

    async function verify() {
      try {
        const invitationRef = doc(db, 'invitations', token!);
        const invitationSnap = await getDoc(invitationRef);

        if (!invitationSnap.exists()) {
          setStatus('error');
          setMessage('Invitation not found or already used.');
          return;
        }

        const invitationData = invitationSnap.data();
        if (invitationData.status === 'active') {
          setStatus('error');
          setMessage('Invitation already used.');
          return;
        }

        await updateDoc(invitationRef, { status: 'active' });
        setStatus('success');
        setMessage('Your email has been verified! Redirecting to login...');
        
        setTimeout(() => {
          router.push('/');
        }, 3000);
      } catch (error) {
        console.error('Verification error:', error);
        setStatus('error');
        setMessage('An error occurred during verification.');
      }
    }

    verify();
  }, [token, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-black text-white">
      <div className="p-8 bg-zinc-900 rounded-2xl border border-zinc-800 text-center">
        {status === 'verifying' && <p>Verifying your invitation...</p>}
        {status === 'success' && <p className="text-emerald-500">{message}</p>}
        {status === 'error' && <p className="text-rose-500">{message}</p>}
      </div>
    </div>
  );
}

export default function VerifyInvitation() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen bg-black text-white">Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
