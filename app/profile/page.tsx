"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '../components/ProtectedRoute';
import Navigation from '../components/Navigation';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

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
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100">
        <Navigation />
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="mb-10">
            <h1 className="text-4xl font-semibold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-rose-600 to-red-600">Your Profile</h1>
            <p className="mt-2 text-sm text-gray-600">Edit your display name and username.</p>
          </div>
          <Card className="backdrop-blur-md bg-white/60 border-white/40 shadow-xl">
            <CardHeader className="pb-0">
              <CardTitle className="text-lg font-medium text-gray-800">Account Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-8">
                {error && <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}
                {success && <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">{success}</div>}
                <div className="space-y-2">
                  <label htmlFor="user_name" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Username *</label>
                  <Input id="user_name" name="user_name" value={formData.user_name} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="full_name" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Full Name</label>
                  <Input id="full_name" name="full_name" value={formData.full_name} onChange={handleChange} />
                </div>
                <CardFooter className="flex justify-end gap-4 pt-6 border-t border-white/40">
                  <Button type="button" variant="outline" onClick={() => router.push('/dashboard')} className="bg-white/60 backdrop-blur hover:bg-white/80">Cancel</Button>
                  <Button type="submit" disabled={loading} className="bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 disabled:opacity-50">
                    {loading ? 'Saving...' : 'Save changes'}
                  </Button>
                </CardFooter>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </ProtectedRoute>
  );
}
