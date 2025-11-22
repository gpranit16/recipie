'use client';

import { supabase } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function SupabaseConnectionTest() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [recipeCount, setRecipeCount] = useState<number | null>(null);

  useEffect(() => {
    async function testConnection() {
      try {
        // Test connection by fetching recipes count
        const { count, error } = await supabase
          .from('recipes')
          .select('*', { count: 'exact', head: true });

        if (error) {
          setStatus('error');
          setMessage(`Connection Error: ${error.message}`);
          return;
        }

        setRecipeCount(count ?? 0);
        setStatus('success');
        setMessage('Successfully connected to Supabase!');
      } catch (err) {
        setStatus('error');
        setMessage(`Connection failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }

    testConnection();
  }, []);

  if (status === 'loading') {
    return null; // Don't show anything while loading
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <div
        className={`rounded-lg border p-4 ${
          status === 'success'
            ? 'border-green-200 bg-green-50'
            : 'border-red-200 bg-red-50'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`h-2 w-2 rounded-full ${
              status === 'success' ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <div className="flex-1">
            <p
              className={`text-sm font-medium ${
                status === 'success' ? 'text-green-800' : 'text-red-800'
              }`}
            >
              {message}
            </p>
            {status === 'success' && recipeCount !== null && (
              <p className="mt-1 text-xs text-green-700">
                Database has {recipeCount} recipe{recipeCount !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

