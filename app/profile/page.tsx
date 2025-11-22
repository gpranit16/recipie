"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '../components/ProtectedRoute';
import Navigation from '../components/Navigation';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';

export default function ProfilePage() {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({
    user_name: profile?.user_name ?? '',
    full_name: profile?.full_name ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    // sync when profile loads
    setFormData({
      user_name: profile?.user_name ?? '',
      full_name: profile?.full_name ?? '',
    });
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!user) {
      setError('You must be signed in to update your profile');
      return;
    }

    // Basic validation
    if (!formData.user_name.trim()) {
      setError('Username is required');
      return;
    }

    try {
      setLoading(true);

      // Upsert profile
      const { data, error: upsertError } = await (supabase.from('profiles') as any)
        .upsert(
          {
            id: user.id,
            user_name: formData.user_name.trim(),
            full_name: formData.full_name.trim() || null,
          },
          { onConflict: 'id' }
        )
        .select()
        .single();

      if (upsertError) {
        console.error('Profile upsert error:', upsertError);
        setError(upsertError.message || 'Failed to update profile');
        return;
      }

  setSuccess('Profile updated');
      // Refresh context profile
      await refreshProfile();

      // small delay then navigate to dashboard
      setTimeout(() => router.push('/dashboard'), 800);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <Navigation />

        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Your Profile</h1>
            <p className="mt-1 text-sm text-gray-600">Edit your display name and username.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}
              {success && <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">{success}</div>}

              <div>
                <label htmlFor="user_name" className="block text-sm font-medium text-gray-700 mb-2">Username *</label>
                <input id="user_name" name="user_name" value={formData.user_name} onChange={handleChange} className="w-full rounded-lg border border-gray-200 px-4 py-3" />
              </div>

              <div>
                <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-2">Full name</label>
                <input id="full_name" name="full_name" value={formData.full_name} onChange={handleChange} className="w-full rounded-lg border border-gray-200 px-4 py-3" />
              </div>

              {/* bio removed because DB does not include bio column */}

              <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => router.push('/dashboard')} className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700">Cancel</button>
                <button type="submit" disabled={loading} className="rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">{loading ? 'Saving...' : 'Save changes'}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
