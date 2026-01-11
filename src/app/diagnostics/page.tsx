"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';

interface DiagnosticResult {
  test: string;
  status: 'success' | 'error' | 'warning' | 'pending';
  message: string;
  details?: any;
}

export default function DiagnosticsPage() {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [testing, setTesting] = useState(false);

  const runDiagnostics = async () => {
    setTesting(true);
    const diagnostics: DiagnosticResult[] = [];

    // Test 1: Environment Variables
    diagnostics.push({
      test: 'Environment Variables',
      status: process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'success' : 'error',
      message: process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY 
        ? 'Supabase credentials configured' 
        : 'Missing Supabase credentials',
      details: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL ? '✓ Configured' : '✗ Missing',
        key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✓ Configured' : '✗ Missing',
        urlValue: process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not set'
      }
    });

    // Test 2: Network Connectivity to Supabase
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
        method: 'HEAD',
        signal: controller.signal,
        headers: {
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
        }
      });
      
      clearTimeout(timeoutId);
      
      diagnostics.push({
        test: 'Network Connectivity',
        status: response.ok ? 'success' : 'warning',
        message: response.ok 
          ? `Connected to Supabase (${response.status})` 
          : `Supabase responded with status ${response.status}`,
        details: {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        }
      });
    } catch (error: any) {
      diagnostics.push({
        test: 'Network Connectivity',
        status: 'error',
        message: `Cannot reach Supabase: ${error.message}`,
        details: {
          error: error.name,
          message: error.message,
          stack: error.stack
        }
      });
    }

    // Test 3: Supabase Client Initialization
    try {
      const { data, error } = await supabase.from('messes').select('count').limit(1);
      
      if (error) {
        diagnostics.push({
          test: 'Database Query',
          status: error.code === 'PGRST116' ? 'success' : 'error',
          message: error.code === 'PGRST116' 
            ? 'Database accessible (no records found)' 
            : `Database error: ${error.message}`,
          details: {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint
          }
        });
      } else {
        diagnostics.push({
          test: 'Database Query',
          status: 'success',
          message: 'Database query successful',
          details: data
        });
      }
    } catch (error: any) {
      diagnostics.push({
        test: 'Database Query',
        status: 'error',
        message: `Database query failed: ${error.message}`,
        details: error
      });
    }

    // Test 4: Auth Service
    try {
      const { data, error } = await supabase.auth.getSession();
      
      diagnostics.push({
        test: 'Auth Service',
        status: error ? 'error' : 'success',
        message: error 
          ? `Auth service error: ${error.message}` 
          : data.session ? 'User logged in' : 'No active session',
        details: {
          hasSession: !!data.session,
          sessionData: data.session ? {
            userId: data.session.user.id,
            email: data.session.user.email,
            expiresAt: new Date(data.session.expires_at || 0).toLocaleString()
          } : null
        }
      });
    } catch (error: any) {
      diagnostics.push({
        test: 'Auth Service',
        status: 'error',
        message: `Auth service failed: ${error.message}`,
        details: error
      });
    }

    // Test 5: CORS Check
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
        method: 'OPTIONS',
        headers: {
          'Origin': window.location.origin,
          'Access-Control-Request-Method': 'GET'
        }
      });
      
      diagnostics.push({
        test: 'CORS Configuration',
        status: response.ok ? 'success' : 'warning',
        message: response.ok ? 'CORS properly configured' : 'CORS may have issues',
        details: {
          status: response.status,
          allowOrigin: response.headers.get('Access-Control-Allow-Origin'),
          allowMethods: response.headers.get('Access-Control-Allow-Methods')
        }
      });
    } catch (error: any) {
      diagnostics.push({
        test: 'CORS Configuration',
        status: 'error',
        message: `CORS check failed: ${error.message}`,
        details: error
      });
    }

    setResults(diagnostics);
    setTesting(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default:
        return <RefreshCw className="h-5 w-5 text-gray-400 animate-spin" />;
    }
  };

  const getStatusColor = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="border-orange-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl text-orange-900">System Diagnostics</CardTitle>
              <Button 
                onClick={runDiagnostics} 
                disabled={testing}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${testing ? 'animate-spin' : ''}`} />
                Rerun Tests
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {results.length === 0 && testing && (
              <div className="text-center py-8 text-gray-500">
                Running diagnostics...
              </div>
            )}
            
            {results.map((result, index) => (
              <div key={index} className={`border rounded-lg p-4 ${getStatusColor(result.status)}`}>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {getStatusIcon(result.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900">{result.test}</h3>
                    <p className="text-sm text-gray-700 mt-1">{result.message}</p>
                    {result.details && (
                      <details className="mt-2">
                        <summary className="text-xs text-gray-600 cursor-pointer hover:text-gray-800">
                          View Details
                        </summary>
                        <pre className="mt-2 text-xs bg-white p-3 rounded border overflow-x-auto">
                          {JSON.stringify(result.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Quick Fixes Section */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">Common Issues & Solutions:</h3>
              <ul className="text-sm text-blue-800 space-y-2 list-disc list-inside">
                <li><strong>Failed to fetch:</strong> Check if Supabase project is paused (free tier). Visit your Supabase dashboard to unpause it.</li>
                <li><strong>Network error:</strong> Verify internet connection and check if firewall/antivirus is blocking Supabase URLs.</li>
                <li><strong>CORS error:</strong> Ensure your domain is whitelisted in Supabase dashboard → Authentication → URL Configuration.</li>
                <li><strong>Auth timeout:</strong> Try clearing browser cache and cookies, or use incognito mode.</li>
              </ul>
            </div>

            <div className="mt-4 text-center">
              <a 
                href="https://supabase.com/dashboard/project/kolxlgrgokgzphdwgdib" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-orange-600 hover:text-orange-700 underline"
              >
                Open Supabase Dashboard →
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
