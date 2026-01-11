"use client";

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserPlus, CheckCircle, XCircle, Clock, ArrowLeft, Mail, Phone, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface MembershipRequest {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  parent_mobile: string | null;
  joining_date: string | null;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
  processed_at: string | null;
  avatar_url: string | null;
}

export default function MembershipRequestsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState<MembershipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && user.user_metadata?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    console.log('🔄 Fetching membership requests with filter:', filter);
    try {
      const response = await fetch(`/api/get-membership-requests?status=${filter}`);
      console.log('Response status:', response.status);
      
      const data = await response.json();
      console.log('Response data:', data);
      
      if (response.ok) {
        console.log('✅ Requests loaded:', data.requests?.length || 0);
        setRequests(data.requests || []);
        
        if ((!data.requests || data.requests.length === 0) && filter === 'pending') {
          console.log('⚠️ No pending requests found. Check if:');
          console.log('1. Table exists in Supabase');
          console.log('2. Any signup requests were submitted');
          console.log('3. RLS policies allow read access');
        }
      } else {
        console.error('❌ Failed to fetch requests:', data);
        alert('Failed to load membership requests:\n\n' + 
              (data.error || 'Unknown error') + '\n\n' +
              (data.details ? 'Details: ' + data.details : '') + '\n\n' +
              (data.hint ? 'Hint: ' + data.hint : ''));
      }
    } catch (error: any) {
      console.error('❌ Error fetching requests:', error);
      alert('Error loading requests: ' + error.message + '\n\nCheck browser console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string, email: string) => {
    if (!confirm(`Are you sure you want to approve the membership request for ${email}?\n\nThis will create their account and send them a welcome email.`)) {
      return;
    }

    setProcessing(requestId);
    try {
      const response = await fetch('/api/approve-membership-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          action: 'approve'
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Membership approved successfully!\n\nThe member has been notified via email and can now login.');
        fetchRequests(); // Refresh the list
      } else {
        alert('❌ Error: ' + (data.error || 'Failed to approve membership'));
      }
    } catch (error: any) {
      console.error('Error approving request:', error);
      alert('❌ Error: ' + error.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (requestId: string, email: string) => {
    const reason = prompt(`Enter reason for rejecting ${email}'s membership request (optional):`);
    
    if (!confirm(`Are you sure you want to reject this membership request?`)) {
      return;
    }

    setProcessing(requestId);
    try {
      const response = await fetch('/api/approve-membership-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          action: 'reject',
          reason
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Membership request rejected.');
        fetchRequests(); // Refresh the list
      } else {
        alert('❌ Error: ' + (data.error || 'Failed to reject membership'));
      }
    } catch (error: any) {
      console.error('Error rejecting request:', error);
      alert('❌ Error: ' + error.message);
    } finally {
      setProcessing(null);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-orange-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center py-3 sm:py-4">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="px-2 sm:px-3 flex-shrink-0">
                  <ArrowLeft className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Back to Dashboard</span>
                </Button>
              </Link>
              <div className="relative h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0">
                <Image 
                  src="/images/BrandLogo.png" 
                  alt="Logo" 
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-orange-900 truncate">Membership Requests</h1>
                <p className="text-xs sm:text-sm text-orange-600 truncate">Review & Approve New Signups</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Tabs */}
        <div className="mb-6 flex space-x-2 bg-white p-2 rounded-lg shadow-sm border border-orange-200">
          {[
            { value: 'pending', label: 'Pending', icon: Clock, color: 'orange' },
            { value: 'approved', label: 'Approved', icon: CheckCircle, color: 'green' },
            { value: 'rejected', label: 'Rejected', icon: XCircle, color: 'red' },
            { value: 'all', label: 'All', icon: UserPlus, color: 'gray' }
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value as any)}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                filter === tab.value
                  ? `bg-${tab.color}-600 text-white shadow-md`
                  : 'bg-transparent text-gray-600 hover:bg-gray-100'
              }`}
            >
              <tab.icon className="h-4 w-4 inline mr-2" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p className="text-orange-600">Loading requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <UserPlus className="h-16 w-16 text-orange-300 mx-auto mb-4" />
              <p className="text-xl font-medium text-orange-900 mb-2">No {filter !== 'all' ? filter : ''} requests found</p>
              <p className="text-orange-600">When members sign up, they'll appear here for approval</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requests.map((request) => (
              <Card key={request.id} className="border-orange-200 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start space-x-3">
                    <div className="relative h-12 w-12 rounded-full overflow-hidden bg-orange-100 flex-shrink-0">
                      {request.avatar_url ? (
                        <Image 
                          src={request.avatar_url} 
                          alt={request.full_name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <UserPlus className="h-6 w-6 text-orange-600" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg text-orange-900 truncate">{request.full_name}</CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          request.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                          request.status === 'approved' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {request.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2 text-orange-700">
                      <Mail className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{request.email}</span>
                    </div>
                    {request.phone && (
                      <div className="flex items-center space-x-2 text-orange-700">
                        <Phone className="h-4 w-4 flex-shrink-0" />
                        <span>{request.phone}</span>
                      </div>
                    )}
                    {request.joining_date && (
                      <div className="flex items-center space-x-2 text-orange-700">
                        <Calendar className="h-4 w-4 flex-shrink-0" />
                        <span>{new Date(request.joining_date).toLocaleDateString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-gray-600 text-xs">
                      <Clock className="h-3 w-3" />
                      <span>Requested {new Date(request.requested_at).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>

                  {request.status === 'pending' && (
                    <div className="flex space-x-2 pt-2">
                      <Button
                        onClick={() => handleApprove(request.id, request.email)}
                        disabled={processing === request.id}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        size="sm"
                      >
                        {processing === request.id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => handleReject(request.id, request.email)}
                        disabled={processing === request.id}
                        variant="destructive"
                        className="flex-1"
                        size="sm"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}

                  {request.status !== 'pending' && request.processed_at && (
                    <div className="text-xs text-gray-500 pt-2 border-t border-gray-200">
                      {request.status === 'approved' ? 'Approved' : 'Rejected'} on {new Date(request.processed_at).toLocaleDateString('en-IN')}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
