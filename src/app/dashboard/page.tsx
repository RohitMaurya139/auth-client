'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      // Check for token in URL (from Google OAuth) first
      const urlParams = new URLSearchParams(window.location.search);
      const urlToken = urlParams.get('token');
      
      if (urlToken) {
        localStorage.setItem('token', urlToken);
        // Remove token from URL
        window.history.replaceState({}, '', '/dashboard');
      }

      const token = localStorage.getItem('token');

      if (!token) {
        router.push('/login');
        return;
      }

      try {
        const response = await fetch('/api/me', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('token');
            router.push('/login');
            return;
          }
          setError(data.error || 'Failed to fetch user data');
          setLoading(false);
          return;
        }

        setUser(data.user);
        setLoading(false);
      } catch (error) {
        setError('An error occurred. Please try again.');
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-white/40 border-t-white mx-auto"></div>
          <p className="mt-4 text-white/90">Loading your dashboard...</p>
        </div>
      </main>
    );
  }

  if (error && !user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 py-12 px-4">
        <div className="bg-white/95 backdrop-blur-xl p-8 rounded-2xl shadow-2xl max-w-lg w-full border border-white/20">
          <div className="flex items-start gap-3 text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-lg mb-6">
            <svg className="w-5 h-5 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 5h2v6H9V5zm0 8h2v2H9v-2z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
          <Link
            href="/login"
            className="block w-full text-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 font-semibold shadow-lg"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-4xl font-extrabold text-white drop-shadow-md">Welcome, {user?.name}</h1>
            <p className="text-white/80 mt-2">Here’s a quick overview of your account and activity.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-xl border border-white/20 hover:bg-white/20 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Home
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-rose-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:from-red-600 hover:to-rose-700 transition shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7" />
              </svg>
              Logout
            </button>
          </div>
        </div>

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile card */}
          <div className="lg:col-span-2 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
                <span className="text-xl font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Account Overview</h2>
                <p className="text-gray-500">Your profile details and account identifiers</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="text-gray-800 font-semibold mt-1">{user?.name}</p>
              </div>
              <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-500">Email Address</p>
                <p className="text-gray-800 font-semibold mt-1 break-all">{user?.email}</p>
              </div>
              <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 sm:col-span-2">
                <p className="text-sm text-gray-500">User ID</p>
                <p className="text-gray-800 font-mono text-sm mt-1 break-all">{user?.id}</p>
              </div>
            </div>
          </div>

          {/* Status card */}
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
                <span>✅</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Authenticated</h3>
                <p className="text-gray-500 text-sm">You are securely logged in</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span>JWT token stored for session</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span>Protected API access enabled</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                <span>Next.js App Router</span>
              </div>
            </div>
            <button
              onClick={() => router.push('/')}
              className="mt-6 w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2.5 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition shadow-lg"
            >
              Explore Homepage
            </button>
          </div>
        </div>

        {/* Helpful tips */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <div className="bg-white/10 border border-white/20 rounded-2xl p-4 text-white/90">
            <h4 className="font-semibold mb-1">Tip</h4>
            <p className="text-sm">Use the Logout button above to securely end your session.</p>
          </div>
          <div className="bg-white/10 border border-white/20 rounded-2xl p-4 text-white/90">
            <h4 className="font-semibold mb-1">Security</h4>
            <p className="text-sm">Your password is hashed and tokens expire after 7 days.</p>
          </div>
          <div className="bg-white/10 border border-white/20 rounded-2xl p-4 text-white/90">
            <h4 className="font-semibold mb-1">Next Steps</h4>
            <p className="text-sm">Consider enabling Google Sign-In for faster access.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

