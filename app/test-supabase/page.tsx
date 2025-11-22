'use client';

import { supabase } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function TestSupabase() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [recipeCount, setRecipeCount] = useState<number | null>(null);

  useEffect(() => {
    async function testConnection() {
      try {
        // Test 1: Check if we can connect to Supabase
        const { data: recipes, error } = await supabase
          .from('recipes')
          .select('id')
          .limit(1);

        if (error) {
          setStatus('error');
          setMessage(`Error: ${error.message}`);
          return;
        }

        // Test 2: Get total recipe count
        const { count } = await supabase
          .from('recipes')
          .select('*', { count: 'exact', head: true });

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Supabase Connection Test</h1>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full ${
                status === 'loading'
                  ? 'bg-yellow-400 animate-pulse'
                  : status === 'success'
                  ? 'bg-green-500'
                  : 'bg-red-500'
              }`}
            />
            <span className="text-sm font-medium text-gray-700">
              {status === 'loading' && 'Testing connection...'}
              {status === 'success' && 'Connected'}
              {status === 'error' && 'Connection failed'}
            </span>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">{message}</p>
          </div>

          {status === 'success' && recipeCount !== null && (
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700">
                <strong>Recipes in database:</strong> {recipeCount}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Project URL: https://bqtczzikboxtziunuagm.supabase.co
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

