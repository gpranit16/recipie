"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';

interface AuthEventLog {
  ts: string;
  event: string;
  userId?: string | null;
  info?: string;
}

export default function AuthDebugPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<AuthEventLog[]>([]);
  const [sessionExp, setSessionExp] = useState<string | null>(null);

  useEffect(() => {
    const session = supabase.auth.getSession().then(({ data }) => {
      if (data.session?.expires_at) {
        setSessionExp(new Date(data.session.expires_at * 1000).toLocaleString());
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setEvents(prev => [{
        ts: new Date().toISOString(),
        event,
        userId: session?.user?.id,
        info: session ? `Expires @ ${session.expires_at ? new Date(session.expires_at * 1000).toLocaleTimeString() : 'n/a'}` : 'no session'
      }, ...prev.slice(0, 49)]);
      if (session?.expires_at) {
        setSessionExp(new Date(session.expires_at * 1000).toLocaleString());
      }
    });
    return () => { sub.subscription.unsubscribe(); };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 py-10 px-4">
      <div className="mx-auto max-w-3xl">
        <Card className="bg-white/70 backdrop-blur border border-orange-100 shadow">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-800">Auth Debug / Token Refresh Monitor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-sm text-gray-700">
              <p><strong>Current User:</strong> {user?.email || 'None'}</p>
              <p><strong>Session Expires:</strong> {sessionExp || 'Unknown / Not loaded'}</p>
              <p className="text-xs text-gray-500 mt-1">Leave this page open to observe refresh events. Expected events: SIGNED_IN, TOKEN_REFRESHED, SIGNED_OUT, USER_DELETED.</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Recent Events</h3>
              <ul className="max-h-80 overflow-auto space-y-2 text-xs">
                {events.map((e, i) => (
                  <li key={i} className="rounded-lg border border-gray-200 bg-white/60 px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-mono text-[10px] text-gray-500 mr-2">{e.ts}</span>
                    <span className="font-semibold text-gray-700">{e.event}</span>
                    <span className="text-gray-600">{e.userId ? e.userId.slice(0, 8) : 'no-user'}</span>
                    <span className="text-gray-500">{e.info}</span>
                  </li>
                ))}
                {events.length === 0 && <li className="text-gray-500">No events yet. Sign in or wait for automatic refresh.</li>}
              </ul>
            </div>
            <div className="text-[10px] text-gray-500 leading-relaxed">
              <p><strong>Manual Test Instructions:</strong></p>
              <ol className="list-decimal ml-4 space-y-1">
                <li>Open this page after signing in.</li>
                <li>Note the initial SIGNED_IN event and expiry timestamp.</li>
                <li>Wait until 1-2 minutes before expiry; you should see a TOKEN_REFRESHED event automatically (autoRefreshToken=true).</li>
                <li>If refresh succeeds, expiry timestamp will update without an invalid refresh token error.</li>
                <li>Sign out to observe SIGNED_OUT. Delete account to observe USER_DELETED.</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
