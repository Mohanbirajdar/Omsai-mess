"use client";

import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ChefHat, Users, CreditCard, Calendar, Bell, Settings, LogOut, User, Globe, ChevronDown, Camera, Upload, X, UserPlus, Menu, Lock, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { createPayment, createMembership } from '@/lib/supabase';
import Image from 'next/image';

export default function DashboardPage() {
  const { user, session, signOut, loading } = useAuth();
  const { language, setLanguage, t, availableLanguages } = useLanguage();
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  
  // Member subscription state
  const [memberSubscription, setMemberSubscription] = useState<any>(null);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [showSubscribeForm, setShowSubscribeForm] = useState(false);
  const [subscriptionMode, setSubscriptionMode] = useState<'payment' | 'request'>('payment'); // payment = pay ₹500+, request = ask admin
  
  // Dashboard statistics state
  const [dashboardStats, setDashboardStats] = useState(() => {
    // Try to load cached stats from localStorage on mount
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('dashboardStatsCache');
        if (cached) {
          const parsed = JSON.parse(cached);
          // Check if cache is less than 60 seconds old
          if (parsed.timestamp && (Date.now() - parsed.timestamp) < 60000) {
            console.log('📦 Restored stats from localStorage');
            return parsed.stats;
          }
        }
      } catch (e) {
        console.warn('Failed to load cached stats:', e);
      }
    }
    return {
      totalMembers: 0,
      activeMembers: 0,
      inactiveMembers: 0,
      partiallyActiveMembers: 0,
      totalPaymentsThisMonth: 0,
      totalPaymentsAllTime: 0,
      pendingRequests: 0,
      activeAdmins: 0,
      dueSoonMembers: 0
    };
  });

  const [loadingStats, setLoadingStats] = useState(false);
  const [statsCache, setStatsCache] = useState<any>(null);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const [processing, setProcessing] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  
  // User role detection
  const userRole = user?.user_metadata?.role || user?.app_metadata?.role || 'user';
  const isOwner = userRole === 'admin' && (user?.user_metadata?.sub_role === 'owner' || !user?.user_metadata?.sub_role);
  const isSubAdmin = userRole === 'admin' && user?.user_metadata?.sub_role === 'sub_admin';
  
  // Subscription form states
  const [subscriptionForm, setSubscriptionForm] = useState({
    plan: 'double_time' as 'double_time' | 'full_month' | 'single_time' | 'half_month',
    joiningDate: new Date().toISOString().split('T')[0],
    paymentType: 'full' as 'full' | 'advance',
    paymentAmount: 2600,
    specialNotes: ''
  });

  const [requestForm, setRequestForm] = useState({
    plan: 'double_time' as 'double_time' | 'full_month' | 'single_time' | 'half_month',
    joiningDate: new Date().toISOString().split('T')[0],
    requestMessage: ''
  });

  const [subscriptionRequest, setSubscriptionRequest] = useState({
    plan_type: 'double_time',
    duration: 'monthly',
    additional_notes: ''
  });

  // Payment history & status
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<any>(null);
  const [totalPaymentsAmount, setTotalPaymentsAmount] = useState<number>(0);
  const [notificationCount, setNotificationCount] = useState<number>(0);

  // Add Member modal states
  const [showAddMember, setShowAddMember] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [newMemberData, setNewMemberData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    plan: 'double_time' as 'double_time' | 'full_month' | 'single_time' | 'half_month',
    join_date: new Date().toISOString().split('T')[0]
  });

  // Camera states for member photo
  const [memberPhotoFile, setMemberPhotoFile] = useState<File | null>(null);
  const [memberPhotoPreview, setMemberPhotoPreview] = useState<string | null>(null);
  const [uploadedMemberAvatarUrl, setUploadedMemberAvatarUrl] = useState<string | null>(null);
  const [uploadingMemberPhoto, setUploadingMemberPhoto] = useState(false);
  const [isMemberCameraOn, setIsMemberCameraOn] = useState(false);
  const [memberCameraStream, setMemberCameraStream] = useState<MediaStream | null>(null);
  const memberVideoRef = useRef<HTMLVideoElement>(null);
  const memberCanvasRef = useRef<HTMLCanvasElement>(null);

  // Password dialog states
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [enteredPassword, setEnteredPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Plan Management states
  const [showPlanManagement, setShowPlanManagement] = useState(false);
  const [plans, setPlans] = useState<Array<{id: string; name: string; amount: number; description: string}>>([]);
  const [editingPlan, setEditingPlan] = useState<{id: string; name: string; amount: number; description: string} | null>(null);
  const [planForm, setPlanForm] = useState({ name: '', amount: '', description: '' });
  const [savingPlan, setSavingPlan] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(false);

  // Constants
  const planPrices = {
    double_time: 2600,
    full_month: 2600,
    single_time: 1500,
    half_month: 1800
  };

  const planLabels = {
    double_time: 'Double Time',
    full_month: 'Full Month',
    single_time: 'Single Time',
    half_month: '👧 Full Month (Only for Girls)'
  };

  const planBenefits = {
    double_time: ['Breakfast + Dinner', '2 meals daily', 'Full nutrition'],
    full_month: ['Lunch + Dinner', '2 meals daily', '30 days coverage'],
    single_time: ['1 meal daily', 'Flexible timing', 'Budget friendly'],
    half_month: ['Only for Girls', 'Full month plan', 'Special pricing']
  };

  const todaysMenu = {
    main: 'Dal Rice + Roti',
    note: 'Fresh & Healthy'
  };

  // Fetch plans function
  const fetchPlans = async () => {
    if (!session?.access_token) return;
    setLoadingPlans(true);
    try {
      const response = await fetch('/api/plans', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans || []);
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoadingPlans(false);
    }
  };

  // Load plans when modal opens
  useEffect(() => {
    if (showPlanManagement) {
      fetchPlans();
    }
  }, [showPlanManagement, session]);

  // Fetch dashboard stats (admin only)
  useEffect(() => {
    if (!user || loading || userRole !== 'admin') return;

    const fetchDashboardStats = async () => {
      const now = Date.now();
      
      // Skip fetch if we have fresh cache (< 60s old)
      if (statsCache && lastFetchTime && (now - lastFetchTime) < 60000) {
        console.log('⚡ Using cached stats');
        return;
      }

      setLoadingStats(true);
      
      try {
        const { supabase } = await import('@/lib/supabase');
        
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

        const [
          totalRes,
          activeRes,
          partialRes,
          dueSoonRes,
          paymentsMonthResult,
          requestsResult,
          adminsResult
        ] = await Promise.all([
          // Count total members
          supabase.from('mess_members').select('id', { count: 'exact', head: true }),
          
          // Count active (fully paid) members
          supabase.from('mess_members').select('id', { count: 'exact', head: true }).eq('payment_status', 'success').eq('is_active', true),
          
          // Count partially active (advance paid) members
          supabase.from('mess_members').select('id', { count: 'exact', head: true }).eq('payment_status', 'pending').eq('is_active', true),
          
          // Count members expiring within 7 days
          supabase.from('mess_members').select('id', { count: 'exact', head: true }).lte('expiry_date', sevenDaysFromNow.toISOString().split('T')[0]).eq('is_active', true),
          
          // This month payments sum
          supabase.from('payments').select('amount').eq('status', 'success').gte('created_at', startOfMonth.toISOString()),

          // Count pending requests
          supabase.from('subscription_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),

          // Count active admins
          supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'admin').eq('is_active', true)
        ]);

        // Log any errors from queries
        if (totalRes.error) console.error('Error fetching total members:', totalRes.error);
        if (activeRes.error) console.error('Error fetching active members:', activeRes.error);
        if (partialRes.error) console.error('Error fetching partial members:', partialRes.error);
        if (dueSoonRes.error) console.error('Error fetching due soon members:', dueSoonRes.error);
        if (paymentsMonthResult.error) console.error('Error fetching payments:', paymentsMonthResult.error);
        if (requestsResult.error) console.error('Error fetching requests:', requestsResult.error);
        if (adminsResult.error) console.error('Error fetching admins:', adminsResult.error);

        console.log('📊 Query results:', {
          totalMembers: totalRes.count,
          activeMembers: activeRes.count,
          partialMembers: partialRes.count,
          dueSoon: dueSoonRes.count,
          payments: paymentsMonthResult.data?.length,
          requests: requestsResult.count,
          admins: adminsResult.count
        });

        const totalMembers = totalRes.count || 0;
        const activeMembers = activeRes.count || 0;
        const partiallyActiveMembers = partialRes.count || 0;
        // inactive = total - active - partiallyActive (approximation)
        const inactiveMembers = Math.max(0, totalMembers - activeMembers - partiallyActiveMembers);
        const dueSoonMembers = dueSoonRes.count || 0;

        const totalPaymentsThisMonth = (paymentsMonthResult.data || []).reduce(
          (sum: number, p: any) => sum + (parseFloat(p.amount?.toString() || '0') || 0), 0
        );

        // Fetch all-time payments separately
        const paymentsAllResult = await supabase.from('payments').select('amount').eq('status', 'success');
        
        const totalPaymentsAllTime = (paymentsAllResult.data || []).reduce(
          (sum: number, p: any) => sum + (parseFloat(p.amount?.toString() || '0') || 0), 0
        );

        const stats = {
          totalMembers,
          activeMembers,
          inactiveMembers,
          partiallyActiveMembers,
          totalPaymentsThisMonth,
          totalPaymentsAllTime,
          pendingRequests: requestsResult.count || 0,
          activeAdmins: adminsResult.count || 0,
          dueSoonMembers
        };

        setDashboardStats(stats);
        setStatsCache(stats);
        setLastFetchTime(now);

        // Persist to localStorage for instant load on next visit
        try {
          localStorage.setItem('dashboardStatsCache', JSON.stringify({
            stats,
            timestamp: now
          }));
        } catch (e) {
          console.warn('Failed to cache stats to localStorage:', e);
        }

        console.log('✅ Dashboard stats loaded:', stats);

      } catch (err) {
        console.error('❌ Error fetching dashboard stats:', err);
        // Keep previous data if available
        if (statsCache) {
          setDashboardStats(statsCache);
        }
      } finally {
        setLoadingStats(false);
      }
    };

    fetchDashboardStats();
  }, [user, userRole, statsCache, lastFetchTime, loading]);

  // Fetch member subscription data for regular users
  useEffect(() => {
    const fetchMemberSubscription = async () => {
      if (userRole !== 'user' || !user?.id) {
        setLoadingSubscription(false);
        return;
      }

      try {
        const { supabase } = await import('@/lib/supabase');

        const { data, error } = await supabase
          .from('mess_members')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          // Check if error is empty object (common for no results or RLS)
          const errorKeys = Object.keys(error);
          if (errorKeys.length === 0) {
            console.log('ℹ️ No subscription found for user (empty error - likely no data or RLS)');
            setShowSubscribeForm(true);
          } else {
            console.error('❌ Error fetching subscription:', {
              error,
              message: error.message,
              code: error.code,
              details: error.details
            });
          }
        } else {
          if (data) {
            console.log('✅ Subscription found:', data);
            setMemberSubscription(data);
          } else {
            console.log('ℹ️ No subscription exists, showing subscribe form');
            setShowSubscribeForm(true);
          }
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoadingSubscription(false);
      }
    };

    fetchMemberSubscription();
  }, [user, userRole]);

  // Fetch payment history and notifications for users
  useEffect(() => {
    const fetchUserPaymentData = async () => {
      if (userRole !== 'user' || !user?.id) return;

      try {
        const { supabase } = await import('@/lib/supabase');

        // Fetch payment history for last 3 months
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

        const { data: payments, error } = await supabase
          .from('payments')
          .select('amount, status, created_at')
          .eq('user_id', user.id)
          .gte('created_at', threeMonthsAgo.toISOString())
          .order('created_at', { ascending: false });

        if (!error && payments) {
          setPaymentHistory(payments);
          const total = payments
            .filter(p => p.status === 'success')
            .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
          setTotalPaymentsAmount(total);
        }

        // Fetch pending subscription requests or notifications count
        const { data: requests, error: reqError } = await supabase
          .from('subscription_requests')
          .select('id')
          .eq('user_id', user.id)
          .eq('status', 'pending');

        if (!reqError && requests) {
          setNotificationCount(requests.length);
        }
      } catch (err) {
        console.error('Error fetching user payment data:', err);
      }
    };

    fetchUserPaymentData();
  }, [user, userRole]);

  // Helper functions will be defined after handleFirstTimeSubscription
  const handleRenewPayment = async () => {
    alert('Renewal payment feature coming soon!');
  };
  const handleManageMembersClick = () => {
    router.push('/members?manage=true');
  };
  const contactAdmin = () => {
    window.open('https://wa.me/917875319932', '_blank');
  };
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // Member form handlers
  const resetMemberForm = () => {
    setShowAddMember(false);
    setNewMemberData({
      full_name: '',
      email: '',
      phone: '',
      password: '',
      plan: 'double_time',
      join_date: new Date().toISOString().split('T')[0]
    });
    setMemberPhotoFile(null);
    setMemberPhotoPreview(null);
    setUploadedMemberAvatarUrl(null);
    setUploadingMemberPhoto(false);
  };

  const handleAddMember = async () => {
    // Validate required fields
    if (!newMemberData.full_name || !newMemberData.email || !newMemberData.password) {
      alert('Please fill in all required fields (Name, Email, Password)');
      return;
    }

    setAddingMember(true);
    try {
      console.log('Step 1: Creating member account...');

      // Step 1: Create user account first
      const response = await fetch('/api/admin/add-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: newMemberData.full_name,
          email: newMemberData.email,
          phone: newMemberData.phone,
          password: newMemberData.password,
          plan: newMemberData.plan,
          join_date: newMemberData.join_date,
          admin_id: user?.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add member');
      }

      const userId = data.user_id;
      console.log('✓ Member account created:', userId);

      // Step 2: Upload photo if available (automatically)
      if (memberPhotoFile) {
        console.log('Step 2: Uploading member photo...');
        try {
          const { supabase } = await import('@/lib/supabase');
          const fileExt = memberPhotoFile.name.split('.').pop() || 'jpg';
          const fileName = `user_${userId}_${Date.now()}.${fileExt}`;
          const filePath = `members/${fileName}`;

          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('member-photos')
            .upload(filePath, memberPhotoFile, {
              cacheControl: '3600',
              upsert: false
            });

          if (uploadError) {
            console.error('Photo upload failed:', uploadError);
          } else {
            const { data: { publicUrl } } = supabase.storage
              .from('member-photos')
              .getPublicUrl(filePath);

            console.log('✓ Photo uploaded:', publicUrl);

            // Step 3: Update user with avatar_url
            console.log('Step 3: Updating user with photo URL...');
            const updateResponse = await fetch('/api/admin/update-member-avatar', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                user_id: userId,
                avatar_url: publicUrl
              })
            });

            if (updateResponse.ok) {
              console.log('✓ Avatar URL updated in database');
            }
          }
        } catch (uploadErr) {
          console.error('Error during photo upload:', uploadErr);
        }
      }

      console.log('✓ Member added successfully!');
      alert('✅ Member added successfully!\n\nThe member can now login with their credentials.');
      setShowAddMember(false);
      resetMemberForm();
      
      // Refresh dashboard stats
      setLastFetchTime(0); // Force refresh on next load
    } catch (error: any) {
      console.error('Error adding member:', error);
      alert('❌ Failed to add member: ' + (error.message || 'Unknown error'));
    } finally {
      setAddingMember(false);
    }
  };

  const handleMemberPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMemberPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMemberPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const openMemberCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setMemberCameraStream(stream);
      setIsMemberCameraOn(true);
      if (memberVideoRef.current) {
        memberVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      alert('Camera access denied');
    }
  };

  const closeMemberCamera = () => {
    if (memberCameraStream) {
      memberCameraStream.getTracks().forEach(track => track.stop());
      setMemberCameraStream(null);
    }
    setIsMemberCameraOn(false);
  };

  const captureFromMemberCamera = () => {
    if (memberVideoRef.current && memberCanvasRef.current) {
      const video = memberVideoRef.current;
      const canvas = memberCanvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
          setMemberPhotoFile(file);
          setMemberPhotoPreview(canvas.toDataURL());
          closeMemberCamera();
        }
      });
    }
  };

  const uploadMemberPhoto = async () => {
    if (!memberPhotoFile) {
      console.log('No photo file to upload');
      alert('Please capture or select a photo first');
      return;
    }
    
    setUploadingMemberPhoto(true);
    console.log('Starting member photo upload:', memberPhotoFile.name, memberPhotoFile.size);
    
    try {
      const { supabase } = await import('@/lib/supabase');
      
      // Create unique filename
      const fileExt = memberPhotoFile.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `members/${fileName}`;
      console.log('Upload path:', filePath);

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('member-photos')
        .upload(filePath, memberPhotoFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Upload error:', error);
        alert('Failed to upload photo: ' + error.message);
        setUploadingMemberPhoto(false);
        return;
      }

      console.log('Upload successful:', data);

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('member-photos')
        .getPublicUrl(filePath);

      console.log('Public URL generated:', publicUrl);
      setUploadedMemberAvatarUrl(publicUrl);
      setUploadingMemberPhoto(false);
      alert('Photo uploaded successfully!');
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload photo. Please try again.');
      setUploadingMemberPhoto(false);
    }
  };

  const handlePasswordSubmit = () => {
    if (enteredPassword === 'admin123') {
      setShowPasswordDialog(false);
      router.push('/members?manage=true');
    } else {
      setPasswordError('Incorrect password');
    }
  };

  const handlePasswordKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handlePasswordSubmit();
    }
  };

  // Update payment amount when plan changes in subscription form
  useEffect(() => {
    if (showSubscribeForm) {
      const planPrice = planPrices[subscriptionForm.plan];
      setSubscriptionForm(prev => ({
        ...prev,
        paymentAmount: prev.paymentType === 'full' ? planPrice : Math.max(500, prev.paymentAmount)
      }));
    }
  }, [subscriptionForm.plan, subscriptionForm.paymentType, showSubscribeForm]);

  // Note: No need to load messes since we're using a single mess system

  // Close language dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setIsLanguageDropdownOpen(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      setProcessing(true);
      await signOut();
      // signOut in AuthContext handles redirect automatically
    } catch (error) {
      console.error('Sign out error:', error);
      // Force redirect even on error
      router.push('/login');
    } finally {
      setProcessing(false);
    }
  };

  const handleFirstTimeSubscription = async () => {
    if (subscriptionMode === 'payment') {
      // PAYMENT MODE - User subscribes with minimum ₹500 payment
      if (subscriptionForm.paymentAmount < 500) {
        alert('Minimum payment amount is ₹500. Please enter at least ₹500.');
        return;
      }

      setProcessing(true);
      try {
        const response = await fetch('/api/create-subscription', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            userName: user?.user_metadata?.full_name || 'Member',
            userEmail: user?.email,
            userPhone: user?.user_metadata?.phone || null,
            plan: subscriptionForm.plan,
            joiningDate: subscriptionForm.joiningDate,
            paymentAmount: subscriptionForm.paymentAmount,
            paymentType: subscriptionForm.paymentType,
            specialNotes: subscriptionForm.specialNotes || null
          }),
        }).catch(err => {
          console.error('Network error:', err);
          throw new Error('Network connection failed. Please check your internet.');
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to create subscription');
        }
        
        const data = await response.json();
        alert('✅ Subscription created successfully!');
        window.location.reload();
        
      } catch (err: any) {
        console.error('Subscription error:', err);
        alert(err.message || 'Failed to create subscription. Please try again.');
      } finally {
        setProcessing(false);
      }

    } else {
      // REQUEST MODE - User requests admin approval (₹0 payment)
      setProcessing(true);
      try {
        const response = await fetch('/api/request-subscription', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            userName: user?.user_metadata?.full_name || 'Member',
            userEmail: user?.email,
            userPhone: user?.user_metadata?.phone || null,
            plan: requestForm.plan,
            joiningDate: requestForm.joiningDate,
            message: requestForm.requestMessage || null
          }),
        }).catch(err => {
          console.error('Network error:', err);
          throw new Error('Network connection failed. Please check your internet.');
        });

        // Check if response has content before parsing JSON
        const contentType = response.headers.get('content-type');
        let data;
        
        if (contentType && contentType.includes('application/json')) {
          const text = await response.text();
          if (text) {
            data = JSON.parse(text);
          } else {
            throw new Error('Empty response from server');
          }
        } else {
          throw new Error('Server returned non-JSON response');
        }

        if (!response.ok) {
          throw new Error(data?.error || 'Failed to send subscription request');
        }

        alert('✅ Subscription request sent successfully!\n\nAdmin will review and approve your request. You will be notified once approved.');
        setShowSubscribeForm(false);
        window.location.reload();
        
      } catch (err: any) {
        console.error('Subscription request error:', err);
        alert(err.message || 'Failed to send subscription request. Please try again.');
      } finally {
        setProcessing(false);
      }
    }
  };

  // Helper function references
  const handleSubscribeWithPayment = handleFirstTimeSubscription;
  const handleSubscriptionRequest = handleFirstTimeSubscription;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        {/* Skeleton Header */}
        <div className="bg-white shadow-md border-b border-orange-100 p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="skeleton h-8 w-48"></div>
            <div className="flex space-x-3">
              <div className="skeleton h-10 w-32"></div>
              <div className="skeleton h-10 w-10 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Skeleton Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="skeleton h-10 w-64 mb-8"></div>
          
          {/* Skeleton Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg border border-orange-100 p-6">
                <div className="skeleton h-4 w-24 mb-4"></div>
                <div className="skeleton h-8 w-16 mb-2"></div>
                <div className="skeleton h-3 w-32"></div>
              </div>
            ))}
          </div>

          {/* Skeleton Large Card */}
          <div className="bg-white rounded-lg border border-orange-100 p-6">
            <div className="skeleton h-6 w-48 mb-4"></div>
            <div className="space-y-3">
              <div className="skeleton h-4 w-full"></div>
              <div className="skeleton h-4 w-3/4"></div>
              <div className="skeleton h-4 w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const renderSubscribeForm = () => (
    <div className="space-y-4">
      <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setSubscriptionMode('payment')}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
            subscriptionMode === 'payment'
              ? 'bg-orange-600 text-white shadow-md'
              : 'bg-transparent text-gray-600 hover:bg-gray-200'
          }`}
        >
          💳 Pay & Subscribe (₹500+)
        </button>
        <button
          onClick={() => setSubscriptionMode('request')}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
            subscriptionMode === 'request'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-transparent text-gray-600 hover:bg-gray-200'
          }`}
        >
          📨 Request Approval (₹0)
        </button>
      </div>

      {subscriptionMode === 'payment' ? (
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-orange-900 mb-2 block">Select Plan *</label>
            <select
              value={subscriptionForm.plan}
              onChange={(e) => setSubscriptionForm(prev => ({
                ...prev,
                plan: e.target.value as any,
              }))}
              className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="double_time">Double Time (Breakfast + Dinner) - ₹2600/month</option>
              <option value="full_month">Full Month (Lunch + Dinner) - ₹2600/month</option>
              <option value="single_time">Single Time - ₹1500/month</option>
              <option value="half_month">👧 Full Month (Only for Girls) - ₹1800</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-orange-900 mb-2 block">Joining Date *</label>
              <Input
                type="date"
                value={subscriptionForm.joiningDate}
                onChange={(e) => setSubscriptionForm(prev => ({
                  ...prev,
                  joiningDate: e.target.value,
                }))}
                className="border-orange-200 focus:border-orange-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-orange-900 mb-2 block">Payment Type *</label>
              <select
                value={subscriptionForm.paymentType}
                onChange={(e) => {
                  const type = e.target.value as 'full' | 'advance';
                  const planPrice = planPrices[subscriptionForm.plan];
                  setSubscriptionForm(prev => ({
                    ...prev,
                    paymentType: type,
                    paymentAmount: type === 'full' ? planPrice : 500,
                  }));
                }}
                className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
              >
                <option value="full">Full Payment</option>
                <option value="advance">Advance Payment</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-orange-900 mb-2 block">Payment Amount *</label>
            <Input
              type="number"
              min={500}
              value={subscriptionForm.paymentAmount}
              onChange={(e) => setSubscriptionForm(prev => ({
                ...prev,
                paymentAmount: Number(e.target.value),
              }))}
              className="border-orange-200 focus:border-orange-400"
            />
            <p className="text-xs text-orange-600 mt-1">Minimum payment ₹500 required to subscribe.</p>
          </div>

          <div>
            <label className="text-sm font-medium text-orange-900 mb-2 block">Special Instructions (Optional)</label>
            <Input
              type="text"
              value={subscriptionForm.specialNotes}
              onChange={(e) => setSubscriptionForm(prev => ({
                ...prev,
                specialNotes: e.target.value,
              }))}
              placeholder="Eg. Jain food, Less oil, etc."
              className="border-orange-200 focus:border-orange-400"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              onClick={handleSubscribeWithPayment}
              disabled={subscriptionLoading}
              className="bg-gradient-to-r from-[#F4B940] to-[#FF9F43] text-[#2C1810]"
            >
              {subscriptionLoading ? 'Processing…' : 'Pay & Subscribe'}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowSubscribeForm(false)}
              className="border-orange-200 text-orange-700"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-orange-900 mb-2 block">Select Plan *</label>
            <select
              value={subscriptionRequest.plan_type}
              onChange={(e) => setSubscriptionRequest(prev => ({
                ...prev,
                plan_type: e.target.value as any,
              }))}
              className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="double_time">Double Time (Breakfast + Dinner)</option>
              <option value="full_month">Full Month (Lunch + Dinner)</option>
              <option value="single_time">Single Time</option>
              <option value="half_month">👧 Full Month (Only for Girls)</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-orange-900 mb-2 block">Duration *</label>
            <select
              value={subscriptionRequest.duration}
              onChange={(e) => setSubscriptionRequest(prev => ({
                ...prev,
                duration: e.target.value as any,
              }))}
              className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="monthly">Monthly</option>
              <option value="half_month">👧 Full Month (Only for Girls)</option>
              <option value="trial">Trial Week</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-orange-900 mb-2 block">Custom Notes</label>
            <textarea
              value={subscriptionRequest.additional_notes}
              onChange={(e) => setSubscriptionRequest(prev => ({
                ...prev,
                additional_notes: e.target.value,
              }))}
              rows={3}
              placeholder="Tell us your preferences or dietary requirements"
              className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
            ></textarea>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleSubscriptionRequest}
              disabled={subscriptionLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {subscriptionLoading ? 'Sending Request…' : 'Request Approval'}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowSubscribeForm(false)}
              className="border-orange-200 text-orange-700"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  const renderActiveSubscription = () => (
    <div className="space-y-6">
      <div className="bg-[#FFF7E0] border border-[#FFE0B2] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-orange-700 mb-1">CURRENT PLAN</p>
            <p className="text-2xl font-bold text-[#2C1810]">
              {memberSubscription ? planLabels[memberSubscription.plan_type as keyof typeof planLabels] : '—'}
            </p>
            <p className="text-sm text-orange-700">
              Active till {memberSubscription?.end_date ? new Date(memberSubscription.end_date).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }) : 'N/A'}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#FFE0B2] px-4 py-3 flex-shrink-0">
            <p className="text-xs text-gray-500 mb-1">NEXT PAYMENT</p>
            <p className="text-xl font-bold text-[#2C1810]">
              ₹{memberSubscription ? planPrices[memberSubscription.plan_type as keyof typeof planPrices] : 0}
            </p>
            <p className="text-sm text-gray-500">
              Due on {memberSubscription?.end_date ? new Date(memberSubscription.end_date).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              }) : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 border border-[#FFD89E]/50 rounded-xl bg-white">
          <h4 className="text-sm font-semibold text-[#2C1810] mb-3">Plan Benefits</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            {planBenefits[memberSubscription?.plan_type as keyof typeof planBenefits || 'double_time'].map((benefit: string) => (
              <li key={benefit} className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 border border-[#FFD89E]/50 rounded-xl bg-white space-y-3">
          <h4 className="text-sm font-semibold text-[#2C1810]">Manage Subscription</h4>
          <Button
            onClick={() => setShowSubscribeForm(true)}
            variant="outline"
            className="w-full border-orange-200 text-orange-700"
          >
            Switch / Upgrade Plan
          </Button>
          <Button
            onClick={handleRenewPayment}
            disabled={subscriptionLoading}
            className="w-full bg-gradient-to-r from-[#F4B940] to-[#FF9F43] text-[#2C1810]"
          >
            {subscriptionLoading ? 'Processing…' : 'Pay Next Cycle'}
          </Button>
          {paymentStatus && (
            <p className="text-sm text-gray-600">
              {paymentStatus.message}
            </p>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#FFD89E]/50 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-[#2C1810] mb-3">Payment History</h4>
        {paymentHistory.length === 0 ? (
          <p className="text-sm text-gray-500">No payments recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {paymentHistory.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-[#2C1810]">₹{payment.amount}</p>
                  <p className="text-xs text-gray-500">{formatDate(payment.created_at)}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${payment.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {payment.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderMemberDashboard = () => (
    <div className="space-y-3 sm:space-y-4">
      {/* Top Stats Cards - Compact Version */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Card className="bg-gradient-to-br from-[#E3F2FD] to-[#BBDEFB] border-[#1976D2]/30">
          <CardContent className="p-3 sm:p-4">
            <p className="text-[9px] sm:text-[10px] font-medium text-[#1565C0] mb-0.5 sm:mb-1">PLAN</p>
            <p className="text-xs sm:text-sm lg:text-base font-bold text-[#0D47A1] truncate">
              {loadingSubscription ? '…' : memberSubscription ? planLabels[memberSubscription.plan_type as keyof typeof planLabels] || 'No Plan' : 'No Plan'}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] border-[#4CAF50]/30">
          <CardContent className="p-3 sm:p-4">
            <p className="text-[9px] sm:text-[10px] font-medium text-[#2C1810] mb-0.5 sm:mb-1">STATUS</p>
            <p className="text-xs sm:text-sm lg:text-base font-bold text-[#2C1810] truncate">
              {memberSubscription?.payment_status === 'success' ? 'Paid' : memberSubscription?.payment_status ?? 'Pending'}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-[#F3E5F5] to-[#E1BEE7] border-[#9C27B0]/30">
          <CardContent className="p-3 sm:p-4">
            <p className="text-[9px] sm:text-[10px] font-medium text-[#6A1B9A] mb-0.5 sm:mb-1">DUE</p>
            <p className="text-xs sm:text-sm lg:text-base font-bold text-[#4A148C] truncate">
              {memberSubscription && memberSubscription.payment_status !== 'success'
                ? `₹${planPrices[memberSubscription.plan_type as keyof typeof planPrices] || 0}`
                : '₹0'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - Full Width */}
      <Card id="payment-section" className="bg-white border-[#FFD89E]/30">
          <CardHeader className="border-b border-gray-100 p-3 sm:p-4">
            <CardTitle className="text-sm sm:text-base text-[#2C1810]">
              {showSubscribeForm ? 'Subscribe to Mess Plan' : 'Payment Details'}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {showSubscribeForm ? 'Complete your subscription request' : 'Manage your plan and payments'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4">
              {loadingSubscription ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 border-b-2 border-orange-600 mx-auto"></div>
                  <p className="mt-4 text-xs sm:text-sm text-orange-600">Fetching subscription details…</p>
                </div>
              ) : showSubscribeForm ? (
                renderSubscribeForm()
              ) : memberSubscription ? (
                renderActiveSubscription()
              ) : (
                <div className="text-center py-8 sm:py-10">
                  <User className="h-10 w-10 sm:h-12 sm:w-12 text-orange-300 mx-auto mb-3 sm:mb-4" />
                  <p className="text-orange-600 font-medium text-base sm:text-lg mb-2">No active subscription</p>
                  <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">Choose how you want to get started</p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={() => setShowSubscribeForm(true)} className="bg-gradient-to-r from-[#F4B940] to-[#FF9F43] text-[#2C1810] text-sm sm:text-base">
                      Pay & Subscribe
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowSubscribeForm(true);
                        setSubscriptionMode('request');
                      }}
                      className="border-orange-200 text-orange-700 text-sm sm:text-base"
                    >
                      Request Approval
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

      {/* Quick Actions - Compact Grid */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <Card className="border-[#FFD89E]/30">
          <CardContent className="p-3 sm:p-4">
            <h4 className="text-xs sm:text-sm font-semibold text-[#2C1810] mb-1 truncate">Payment History</h4>
            <p className="text-[10px] sm:text-xs text-gray-500 mb-2">View transactions</p>
            <Button variant="link" className="text-orange-700 px-0 text-[10px] sm:text-xs h-auto" onClick={() => router.push('/payment-history')}>
              View →
            </Button>
          </CardContent>
        </Card>
        <Card className="border-[#FFD89E]/30">
          <CardContent className="p-3 sm:p-4">
            <h4 className="text-xs sm:text-sm font-semibold text-[#2C1810] mb-1 truncate">Need Help?</h4>
            <p className="text-[10px] sm:text-xs text-gray-500 mb-2">Contact admin</p>
            <Button className="bg-gradient-to-r from-[#F4B940] to-[#FF9F43] text-[#2C1810] w-full text-[10px] sm:text-xs h-7 sm:h-8" onClick={contactAdmin}>
              WhatsApp
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Render Main Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b border-orange-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center py-3 sm:py-4">
            {/* Logo Section */}
            <div className="flex items-center space-x-2 sm:space-x-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => router.push('/')}>
              <div className="relative h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0">
                <Image 
                  src="/images/BrandLogo.png" 
                  alt="Om Sai Bhojnalay Logo" 
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-orange-900 truncate">ओम साई भोजनालय</h1>
                <p className="text-xs sm:text-sm text-orange-600 capitalize truncate">{userRole === 'admin' ? 'Admin Portal' : 'Member Portal'}</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-2 lg:space-x-3 flex-shrink-0">
              {userRole === 'admin' && (
                <div className="relative">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLanguageDropdownOpen(!isLanguageDropdownOpen);
                    }}
                    className="flex items-center space-x-1 lg:space-x-2 text-gray-900 hover:text-black hover:bg-orange-50 px-2 lg:px-3"
                  >
                    <Globe className="h-4 w-4" />
                    <span className="text-base">{availableLanguages.find(lang => lang.code === language)?.flag}</span>
                    <span className="hidden lg:inline">{availableLanguages.find(lang => lang.code === language)?.name}</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                  
                  {isLanguageDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg py-1 z-20 border border-orange-200">
                      {availableLanguages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => {
                            setLanguage(lang.code);
                            setIsLanguageDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-orange-900 hover:bg-orange-50 flex items-center space-x-2"
                        >
                          <span>{lang.flag}</span>
                          <span>{lang.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              <Button variant="ghost" size="sm" className="text-gray-900 hover:text-black hover:bg-orange-50 px-2 lg:px-3">
                <Bell className="h-4 w-4 lg:mr-2" />
                <span className="hidden lg:inline">Notifications</span>
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-900 hover:text-black hover:bg-orange-50 px-2 lg:px-3">
                <Settings className="h-4 w-4 lg:mr-2" />
                <span className="hidden lg:inline">Settings</span>
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSignOut}
                disabled={processing}
                className="text-gray-900 border-gray-300 hover:text-black hover:bg-red-50 disabled:opacity-50 px-2 lg:px-3"
              >
                <LogOut className="h-4 w-4 lg:mr-2" />
                <span className="hidden lg:inline">{processing ? 'Signing out...' : 'Logout'}</span>
              </Button>
            </div>

            {/* Mobile Hamburger Menu */}
            <div className="md:hidden flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-900 hover:text-black hover:bg-orange-50 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Toggle menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-orange-200 py-3 px-2 space-y-3 bg-gradient-to-b from-white to-orange-50/30">
              {userRole === 'admin' && (
                <div className="space-y-2 pb-3 border-b border-orange-200">
                  <div className="text-xs font-semibold text-orange-900 px-2 uppercase tracking-wide">Language / भाषा</div>
                  <div className="flex flex-wrap gap-2">
                    {availableLanguages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          language === lang.code 
                            ? 'bg-orange-600 text-white shadow-md scale-105' 
                            : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                        }`}
                      >
                        {lang.flag} {lang.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <Button variant="ghost" size="sm" className="w-full justify-start text-gray-900 hover:bg-orange-100 py-6 text-base font-medium">
                <Bell className="h-5 w-5 mr-3" />
                Notifications
              </Button>
              <Button variant="ghost" size="sm" className="w-full justify-start text-gray-900 hover:bg-orange-100 py-6 text-base font-medium">
                <Settings className="h-5 w-5 mr-3" />
                Settings
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSignOut}
                disabled={processing}
                className="w-full justify-start text-red-700 hover:bg-red-50 border-red-200 disabled:opacity-50 py-6 text-base font-medium"
              >
                <LogOut className="h-5 w-5 mr-3" />
                {processing ? 'Signing out...' : 'Logout'}
              </Button>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-3 sm:py-6 lg:py-8">
        {/* Welcome Section */}
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <Card className="border-orange-200 bg-gradient-to-r from-orange-500 to-amber-500 text-white">
            <CardContent className="p-3 sm:p-4 lg:p-6">
              <div className="flex items-center space-x-2 sm:space-x-4">
                <div className="p-2 sm:p-3 bg-white/20 rounded-full">
                  <User className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8" />
                </div>
                <div className="flex-1 min-w-0">
                  {userRole === 'admin' ? (
                    <>
                      <h2 className="text-sm sm:text-lg lg:text-2xl font-bold truncate">मेस मालकीण उषा पवार</h2>
                      <p className="text-xs sm:text-sm text-orange-100 truncate">
                        {user.email} • Manage Members
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-sm sm:text-lg lg:text-2xl font-bold truncate">Welcome, {user.user_metadata?.full_name || user.email?.split('@')[0] || 'Member'}!</h2>
                      <p className="text-xs sm:text-sm text-orange-100 truncate">
                        {user.email}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Role-based Dashboard Content */}
        {userRole === 'admin' ? (
          <div className="space-y-3 sm:space-y-4 lg:space-y-6">
            {/* Admin Dashboard - Member Statistics Cards - Responsive Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 lg:gap-6">
              {/* 1. All Members */}
              <Link href="/members?manage=true" className="w-full">
                <Card className="h-full bg-white border-[#FFD89E]/30 cursor-pointer hover:shadow-xl hover:border-[#F4B940] transition-all duration-300 group">
                  <CardContent className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2 lg:space-y-3">
                      <div className="p-2 sm:p-2.5 lg:p-3 bg-gradient-to-br from-[#E3F2FD] to-[#BBDEFB] rounded-full group-hover:scale-110 transition-transform">
                        <Users className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-[#1976D2]" />
                      </div>
                      <div>
                        <div className="text-xl sm:text-2xl lg:text-4xl font-bold text-[#1976D2]">
                          {loadingStats ? <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 border-b-2 border-[#1976D2] mx-auto"></div> : dashboardStats.totalMembers}
                        </div>
                        <p className="text-[10px] sm:text-xs lg:text-sm text-[#1976D2] font-semibold mt-0.5 sm:mt-1">All Members</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* 2. Active Members */}
              <Link href="/members?status=active" className="w-full">
                <Card className="h-full bg-white border-[#FFD89E]/30 cursor-pointer hover:shadow-xl hover:border-[#4CAF50] transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className="p-3 bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] rounded-full group-hover:scale-110 transition-transform">
                        <Users className="h-7 w-7 text-[#4CAF50]" />
                      </div>
                      <div>
                        <div className="text-4xl font-bold text-[#4CAF50]">
                          {loadingStats ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4CAF50] mx-auto"></div> : dashboardStats.activeMembers}
                        </div>
                        <p className="text-sm text-[#4CAF50] font-semibold mt-1">Active Members</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* 3. Pending Members */}
              <Link href="/members?status=pending" className="w-full">
                <Card className="h-full bg-white border-[#FFD89E]/30 cursor-pointer hover:shadow-xl hover:border-[#9C27B0] transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className="p-3 bg-gradient-to-br from-[#F3E5F5] to-[#E1BEE7] rounded-full group-hover:scale-110 transition-transform">
                        <Calendar className="h-7 w-7 text-[#9C27B0]" />
                      </div>
                      <div>
                        <div className="text-4xl font-bold text-[#9C27B0]">
                          {loadingStats ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#9C27B0] mx-auto"></div> : dashboardStats.partiallyActiveMembers}
                        </div>
                        <p className="text-sm text-[#9C27B0] font-semibold mt-1">Pending</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* 4. Inactive Members */}
              <Link href="/members?status=inactive" className="w-full">
                <Card className="h-full bg-white border-[#FFD89E]/30 cursor-pointer hover:shadow-xl hover:border-[#F44336] transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className="p-3 bg-gradient-to-br from-[#FFEBEE] to-[#FFCDD2] rounded-full group-hover:scale-110 transition-transform">
                        <Users className="h-7 w-7 text-[#F44336]" />
                      </div>
                      <div>
                        <div className="text-4xl font-bold text-[#F44336]">
                          {loadingStats ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F44336] mx-auto"></div> : dashboardStats.inactiveMembers}
                        </div>
                        <p className="text-sm text-[#F44336] font-semibold mt-1">Inactive</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* 5. Manage Members */}
              <Link href="/members?manage=true" className="w-full">
                <Card className="h-full bg-white border-[#FFD89E]/30 transition-all duration-300 group hover:shadow-xl hover:border-[#FF9F43] cursor-pointer">
                  <CardContent className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2 lg:space-y-3">
                      <div className="p-2 sm:p-2.5 lg:p-3 bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] rounded-full group-hover:scale-110 transition-transform">
                        <Settings className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-[#FF9F43]" />
                      </div>
                      <div>
                        <div className="text-xl sm:text-2xl lg:text-4xl font-bold text-[#FF9F43]">
                          {loadingStats ? <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 border-b-2 border-[#FF9F43] mx-auto"></div> : dashboardStats.totalMembers}
                        </div>
                        <p className="text-[10px] sm:text-xs lg:text-sm text-[#FF9F43] font-semibold mt-0.5 sm:mt-1">
                          Manage Members
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Other Admin Cards - Larger Detailed Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* Payments Card */}
            <Card className="group hover:shadow-xl transition-all duration-300 bg-white border-[#FFD89E]/30 hover:border-[#F4B940] cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] rounded-xl group-hover:scale-110 transition-transform">
                    <CreditCard className="h-8 w-8 text-[#FF9F43]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-600 mb-1">पेमेंट्स</h3>
                    <p className="text-xs text-gray-500 mb-3">Track payment collections</p>
                    <div className="text-3xl font-bold text-[#FF9F43] mb-1">
                      {loadingStats ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF9F43]"></div> : `₹${dashboardStats.totalPaymentsThisMonth.toLocaleString('en-IN')}`}
                    </div>
                    <p className="text-sm text-[#FF9F43] font-medium">This Month</p>
                    {!loadingStats && dashboardStats.totalPaymentsAllTime > 0 && (
                      <p className="text-xs text-gray-500 mt-2">
                        Total: ₹{dashboardStats.totalPaymentsAllTime.toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Manage Admins Card */}
            <Link href="/manage-admins">
              <Card className="group hover:shadow-xl transition-all duration-300 bg-white border-[#FFD89E]/30 hover:border-[#F4B940] cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] rounded-xl group-hover:scale-110 transition-transform">
                      <Users className="h-8 w-8 text-[#FF9F43]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-600 mb-1">Manage Admins</h3>
                      <p className="text-xs text-gray-500 mb-3">Add or remove admin access</p>
                      <div className="text-3xl font-bold text-[#FF9F43] mb-1">
                        {loadingStats ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF9F43]"></div> : dashboardStats.activeAdmins}
                      </div>
                      <p className="text-sm text-[#FF9F43] font-medium">Active Admins</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* Subscription Requests Card */}
            <Link href="/subscription-requests">
              <Card className="group hover:shadow-xl transition-all duration-300 bg-white border-[#FFD89E]/30 hover:border-[#1976D2] cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 bg-gradient-to-br from-[#E3F2FD] to-[#BBDEFB] rounded-xl group-hover:scale-110 transition-transform">
                      <Bell className="h-8 w-8 text-[#1976D2]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-600 mb-1">Subscription Requests</h3>
                      <p className="text-xs text-gray-500 mb-3">Approve member subscription requests</p>
                      {loadingStats ? (
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1976D2]"></div>
                      ) : (
                        <>
                          <div className="text-3xl font-bold text-[#1976D2] mb-1">
                            {dashboardStats.pendingRequests > 0 ? dashboardStats.pendingRequests : '✓'}
                          </div>
                          <p className="text-sm text-[#1976D2] font-medium">
                            {dashboardStats.pendingRequests > 0 ? `${dashboardStats.pendingRequests} Pending Request${dashboardStats.pendingRequests > 1 ? 's' : ''}` : 'No Pending Requests'}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* Membership Requests Card */}
            <Card 
              onClick={() => router.push('/membership-requests')}
              className="group hover:shadow-xl transition-all duration-300 bg-white border-[#FFD89E]/30 hover:border-[#9C27B0] cursor-pointer"
            >
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gradient-to-br from-[#F3E5F5] to-[#E1BEE7] rounded-xl group-hover:scale-110 transition-transform">
                    <UserPlus className="h-8 w-8 text-[#9C27B0]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-600 mb-1">Membership Requests</h3>
                    <p className="text-xs text-gray-500 mb-3">Review & approve new member signups</p>
                    {loadingStats ? (
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#9C27B0]"></div>
                    ) : (
                      <>
                        <div className="text-3xl font-bold text-[#9C27B0] mb-1 flex items-center space-x-2">
                          <span>NEW</span>
                          <Bell className="h-6 w-6 animate-bounce" />
                        </div>
                        <p className="text-sm text-[#9C27B0] font-medium">Approve pending signups</p>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expiring Soon Card */}
            <Card className="group hover:shadow-xl transition-all duration-300 bg-white border-[#FFD89E]/30 hover:border-[#FFC107] cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gradient-to-br from-[#FFF9C4] to-[#FFF59D] rounded-xl group-hover:scale-110 transition-transform">
                    <Calendar className="h-8 w-8 text-[#FFC107]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-600 mb-1">Expiring Soon</h3>
                    <p className="text-xs text-gray-500 mb-3">Members due within 7 days</p>
                    <div className="text-3xl font-bold text-[#FFC107] mb-1">
                      {loadingStats ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC107]"></div> : dashboardStats.dueSoonMembers}
                    </div>
                    <div className="text-sm text-[#FFC107] font-medium">
                      {loadingStats ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#FFC107]"></div> : dashboardStats.dueSoonMembers > 0 ? 'Members need renewal' : 'No members expiring soon'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Plan Management Card */}
            <Card className="group hover:shadow-xl transition-all duration-300 bg-white border-[#FFD89E]/30 hover:border-[#FF9F43] cursor-pointer"
              onClick={() => setShowPlanManagement(true)}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] rounded-xl group-hover:scale-110 transition-transform">
                    <Settings className="h-8 w-8 text-[#FF9F43]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-600 mb-1">Manage Plans</h3>
                    <p className="text-xs text-gray-500 mb-3">Create and edit subscription plans</p>
                    <p className="text-sm text-[#FF9F43] font-medium mt-6">Click to Configure</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* User Dashboard - Redesigned with Professional UI - Subscription Status Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
              {/* Current Plan Card */}
              <Card className="bg-gradient-to-br from-[#E3F2FD] to-[#BBDEFB] border-[#1976D2]/30 hover:shadow-xl transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#1565C0] mb-1">CURRENT PLAN</p>
                      <h3 className="text-2xl font-bold text-[#0D47A1]">
                        {loadingSubscription ? '...' : memberSubscription ? planLabels[memberSubscription.plan_type as keyof typeof planLabels] || 'No Plan' : 'No Plan'}
                      </h3>
                    </div>
                    <div className="p-3 bg-white/50 rounded-full">
                      <Calendar className="h-6 w-6 text-[#1976D2]" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Status Card */}
              <Card className={`border-2 transition-all hover:shadow-xl ${
                memberSubscription?.payment_status === 'success' 
                  ? 'bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] border-[#4CAF50]/30'
                  : memberSubscription?.payment_status === 'pending'
                  ? 'bg-gradient-to-br from-[#FFF9C4] to-[#FFF59D] border-[#FFC107]/30'
                  : 'bg-gradient-to-br from-[#FFEBEE] to-[#FFCDD2] border-[#F44336]/30'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium mb-1" style={{
                        color: memberSubscription?.payment_status === 'success' ? '#2E7D32' :
                               memberSubscription?.payment_status === 'pending' ? '#F57C00' : '#C62828'
                      }}>PAYMENT STATUS</p>
                      <h3 className="text-2xl font-bold capitalize" style={{
                        color: memberSubscription?.payment_status === 'success' ? '#1B5E20' :
                               memberSubscription?.payment_status === 'pending' ? '#E65100' : '#B71C1C'
                      }}>
                        {loadingSubscription ? '...' : memberSubscription?.payment_status || 'No Status'}
                      </h3>
                    </div>
                    <div className="p-3 bg-white/50 rounded-full">
                      <CreditCard className="h-6 w-6" style={{
                        color: memberSubscription?.payment_status === 'success' ? '#4CAF50' :
                               memberSubscription?.payment_status === 'pending' ? '#FFC107' : '#F44336'
                      }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Amount Due Card */}
              <Card className="bg-gradient-to-br from-[#F3E5F5] to-[#E1BEE7] border-[#9C27B0]/30 hover:shadow-xl transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#7B1FA2] mb-1">AMOUNT DUE</p>
                      <h3 className="text-2xl font-bold text-[#6A1B9A]">
                        {loadingSubscription ? '...' : memberSubscription 
                          ? `₹${(memberSubscription.total_amount_due || 0) - (memberSubscription.advance_payment || 0)}`
                          : '₹0'
                        }
                      </h3>
                    </div>
                    <div className="p-3 bg-white/50 rounded-full">
                      <CreditCard className="h-6 w-6 text-[#9C27B0]" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Payment Section - Full Width or 2/3 Width */}
              <div className="lg:col-span-2">
                <Card id="payment-section" className="bg-white border-[#FFD89E]/30 hover:shadow-xl transition-all">
                  <CardHeader className="border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] rounded-xl">
                        <CreditCard className="h-6 w-6 text-[#FF9F43]" />
                      </div>
                      <div>
                        <CardTitle className="text-[#2C1810]">
                          {showSubscribeForm 
                            ? (subscriptionMode === 'payment' ? 'Subscribe to Mess Plan' : 'Request Subscription Approval')
                            : 'Payment Details'
                          }
                        </CardTitle>
                        <CardDescription>
                          {showSubscribeForm 
                            ? (subscriptionMode === 'payment' 
                                ? 'Choose your plan and make payment (₹500 minimum)' 
                                : 'Admin will approve your subscription')
                            : 'Manage your mess subscription and payments'
                          }
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">{loadingSubscription ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
                    <p className="mt-2 text-sm text-orange-600">Loading...</p>
                  </div>
                ) : showSubscribeForm ? (
                  /* First-time subscription form */
                  <div className="space-y-4">
                    {/* Mode Toggle */}
                    <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                      <button
                        onClick={() => setSubscriptionMode('payment')}
                        className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                          subscriptionMode === 'payment'
                            ? 'bg-orange-600 text-white shadow-md'
                            : 'bg-transparent text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        💳 Pay & Subscribe (₹500+)
                      </button>
                      <button
                        onClick={() => setSubscriptionMode('request')}
                        className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                          subscriptionMode === 'request'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-transparent text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        📨 Request Approval (₹0)
                      </button>
                    </div>

                    {subscriptionMode === 'payment' ? (
                      /* PAYMENT MODE - Subscribe with ₹500+ payment */
                      <>
                        {/* Plan Selection */}
                        <div>
                          <label className="text-sm font-medium text-orange-900 mb-2 block">Select Plan *</label>
                          <select
                            value={subscriptionForm.plan}
                            onChange={(e) => setSubscriptionForm(prev => ({ 
                              ...prev, 
                              plan: e.target.value as any 
                            }))}
                            className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                          >
                            <option value="double_time">Double Time (Breakfast + Dinner) - ₹2600/month</option>
                            <option value="full_month">Full Month (Lunch + Dinner) - ₹2600/month</option>
                            <option value="single_time">Single Time - ₹1500/month</option>
                            <option value="half_month">👧 Full Month (Only for Girls) - ₹1800</option>
                          </select>
                        </div>

                        {/* Joining Date */}
                        <div>
                          <label className="text-sm font-medium text-orange-900 mb-2 block">Joining Date *</label>
                          <Input
                            type="date"
                            value={subscriptionForm.joiningDate}
                            onChange={(e) => setSubscriptionForm(prev => ({ 
                              ...prev, 
                              joiningDate: e.target.value 
                            }))}
                            className="border-orange-200 focus:border-orange-400"
                          />
                        </div>

                        {/* Payment Type */}
                        <div>
                          <label className="text-sm font-medium text-orange-900 mb-2 block">Payment Type *</label>
                          <select
                            value={subscriptionForm.paymentType}
                            onChange={(e) => {
                              const type = e.target.value as 'full' | 'advance';
                              const planPrice = planPrices[subscriptionForm.plan];
                              setSubscriptionForm(prev => ({
                                ...prev,
                                paymentType: type,
                                paymentAmount: type === 'full' ? planPrice : 500
                              }));
                            }}
                            className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                          >
                            <option value="full">Full Payment</option>
                            <option value="advance">Advance Payment</option>
                          </select>
                        </div>

                        {/* Payment Amount */}
                        <div>
                          <label className="text-sm font-medium text-orange-900 mb-2 block">
                            Payment Amount * <span className="text-xs text-red-600">(Minimum ₹500)</span>
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-orange-700 font-medium">₹</span>
                            <Input
                              type="number"
                              value={subscriptionForm.paymentAmount}
                              onChange={(e) => {
                                const amount = Number(e.target.value);
                                if (amount >= 500) {
                                  setSubscriptionForm(prev => ({ 
                                    ...prev, 
                                    paymentAmount: amount 
                                  }));
                                }
                              }}
                              min="500"
                              max={planPrices[subscriptionForm.plan]}
                              disabled={subscriptionForm.paymentType === 'full'}
                              className="pl-8 border-orange-200 focus:border-orange-400"
                            />
                          </div>
                          <p className="text-xs text-orange-600 mt-1">
                            {subscriptionForm.paymentType === 'full' 
                              ? `Full payment of ₹${planPrices[subscriptionForm.plan]}`
                              : `Plan total: ₹${planPrices[subscriptionForm.plan]}. Minimum ₹500 advance required.`
                            }
                          </p>
                        </div>

                        {/* Summary */}
                        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                          <h4 className="text-sm font-medium text-orange-900 mb-2">Subscription Summary</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-orange-700">Plan:</span>
                              <span className="text-sm font-bold text-orange-900">{planLabels[subscriptionForm.plan]}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-orange-700">Total Amount:</span>
                              <span className="text-lg font-bold text-orange-600">₹{planPrices[subscriptionForm.plan]}</span>
                            </div>
                            {subscriptionForm.paymentType === 'advance' && subscriptionForm.paymentAmount < planPrices[subscriptionForm.plan] && (
                              <>
                                <div className="flex justify-between pt-2 border-t border-orange-200">
                                  <span className="text-sm text-purple-700">Paying Now:</span>
                                  <span className="text-lg font-bold text-purple-600">₹{subscriptionForm.paymentAmount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-red-700">Remaining:</span>
                                  <span className="text-lg font-bold text-red-600">
                                    ₹{planPrices[subscriptionForm.plan] - subscriptionForm.paymentAmount}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Subscribe Button */}
                        <Button
                          onClick={handleFirstTimeSubscription}
                          disabled={processing || subscriptionForm.paymentAmount < 500}
                          className="w-full bg-orange-600 hover:bg-orange-700 h-12 text-lg"
                        >
                          {processing ? 'Processing...' : `Subscribe Now - Pay ₹${subscriptionForm.paymentAmount}`}
                        </Button>
                      </>
                    ) : (
                      /* REQUEST MODE - Request admin approval (₹0) */
                      <>
                        {/* Plan Selection */}
                        <div>
                          <label className="text-sm font-medium text-orange-900 mb-2 block">Select Plan *</label>
                          <select
                            value={requestForm.plan}
                            onChange={(e) => setRequestForm(prev => ({ 
                              ...prev, 
                              plan: e.target.value as any 
                            }))}
                            className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                          >
                            <option value="double_time">Double Time (Breakfast + Dinner) - ₹2600/month</option>
                            <option value="full_month">Full Month (Lunch + Dinner) - ₹2600/month</option>
                            <option value="single_time">Single Time - ₹1500/month</option>
                            <option value="half_month">👧 Full Month (Only for Girls) - ₹1800</option>
                          </select>
                        </div>

                        {/* Joining Date */}
                        <div>
                          <label className="text-sm font-medium text-orange-900 mb-2 block">Preferred Joining Date *</label>
                          <Input
                            type="date"
                            value={requestForm.joiningDate}
                            onChange={(e) => setRequestForm(prev => ({ 
                              ...prev, 
                              joiningDate: e.target.value 
                            }))}
                            className="border-orange-200 focus:border-orange-400"
                          />
                        </div>

                        {/* Optional Message to Admin */}
                        <div>
                          <label className="text-sm font-medium text-orange-900 mb-2 block">Message to Admin (Optional)</label>
                          <textarea
                            value={requestForm.requestMessage}
                            onChange={(e) => setRequestForm(prev => ({ 
                              ...prev, 
                              requestMessage: e.target.value 
                            }))}
                            placeholder="Explain why you need admin approval..."
                            rows={3}
                            className="w-full p-2.5 border border-orange-200 rounded-md focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                          />
                        </div>

                        {/* Info Box */}
                        <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-200">
                          <div className="flex items-start space-x-3">
                            <Bell className="h-5 w-5 text-blue-600 mt-0.5" />
                            <div>
                              <h4 className="text-sm font-bold text-blue-900 mb-1">How This Works</h4>
                              <ul className="text-xs text-blue-700 space-y-1">
                                <li>• Your request will be sent to the admin</li>
                                <li>• Admin will review and approve your subscription</li>
                                <li>• You will get <strong>FREE access</strong> (₹0 payment required)</li>
                                <li>• You'll be notified once approved</li>
                              </ul>
                            </div>
                          </div>
                        </div>

                        {/* Request Button */}
                        <Button
                          onClick={handleFirstTimeSubscription}
                          disabled={processing}
                          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 h-12 text-lg"
                        >
                          {processing ? 'Sending Request...' : '📨 Send Approval Request to Admin'}
                        </Button>

                        <p className="text-xs text-center text-gray-500">
                          No payment required. Admin will approve with ₹0 fee.
                        </p>
                      </>
                    )}
                  </div>
                ) : memberSubscription ? (
                  <div className="space-y-4">
                    {/* Subscription Info */}
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <label className="text-xs font-medium text-orange-700">Plan</label>
                          <p className="text-sm font-bold text-orange-900 capitalize">
                            {memberSubscription.subscription_type?.replace(/_/g, ' ')}
                          </p>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-orange-700">Joining Date</label>
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(memberSubscription.joining_date).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-orange-700">Expiry Date</label>
                          <p className="text-sm font-medium text-gray-900">
                            {memberSubscription.expiry_date 
                              ? new Date(memberSubscription.expiry_date).toLocaleDateString('en-IN')
                              : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-orange-700">Status</label>
                          <p className={`text-sm font-bold ${
                            memberSubscription.payment_status === 'success' ? 'text-green-600' :
                            memberSubscription.payment_status === 'due' ? 'text-red-600' :
                            'text-purple-600'
                          }`}>
                            {memberSubscription.payment_status === 'success' ? '✓ ACTIVE - PAID' :
                             memberSubscription.payment_status === 'due' ? '✗ INACTIVE - UNPAID' :
                             '⚡ ADVANCE PAID - NOT SETTLED'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Payment Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      {/* For fully paid (success status) */}
                      {memberSubscription.payment_status === 'success' && (
                        <>
                          <div className="bg-white p-4 rounded-lg border border-green-200">
                            <label className="text-xs font-medium text-green-700">Amount Paid</label>
                            <p className="text-2xl font-bold text-green-600">
                              ₹{memberSubscription.total_amount_due || 0}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-lg border border-gray-200">
                            <label className="text-xs font-medium text-gray-700">Total Amount Due</label>
                            <p className="text-2xl font-bold text-gray-600">
                              ₹0
                            </p>
                          </div>
                        </>
                      )}

                      {/* For pending status (advance paid) */}
                      {memberSubscription.payment_status === 'pending' && (
                        <>
                          <div className="bg-white p-4 rounded-lg border border-orange-200">
                            <label className="text-xs font-medium text-orange-700">Total Amount</label>
                            <p className="text-2xl font-bold text-orange-600">
                              ₹{memberSubscription.total_amount_due || 0}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-lg border border-purple-200">
                            <label className="text-xs font-medium text-purple-700">Paid Amount</label>
                            <p className="text-2xl font-bold text-purple-600">
                              ₹{memberSubscription.advance_payment || 0}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-lg border border-red-200 col-span-2">
                            <label className="text-xs font-medium text-red-700">Remaining Amount</label>
                            <p className="text-3xl font-bold text-red-600">
                              ₹{(memberSubscription.total_amount_due || 0) - (memberSubscription.advance_payment || 0)}
                            </p>
                          </div>
                        </>
                      )}

                      {/* For due status (unpaid) */}
                      {memberSubscription.payment_status === 'due' && (
                        <>
                          <div className="bg-white p-4 rounded-lg border border-orange-200">
                            <label className="text-xs font-medium text-orange-700">Total Amount</label>
                            <p className="text-2xl font-bold text-orange-600">
                              ₹{memberSubscription.total_amount_due || 0}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-lg border border-red-200">
                            <label className="text-xs font-medium text-red-700">Amount Due</label>
                            <p className="text-2xl font-bold text-red-600">
                              ₹{memberSubscription.total_amount_due || 0}
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Success message for fully paid */}
                    {memberSubscription.payment_status === 'success' && (
                      <div className="bg-green-50 p-4 rounded-lg border-2 border-green-200 text-center mt-4">
                        <p className="text-green-700 font-bold text-lg">✓ Payment Complete</p>
                        <p className="text-sm text-green-600 mt-1">Your subscription is active</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <User className="h-12 w-12 text-orange-300 mx-auto mb-4" />
                    <p className="text-orange-600 font-medium text-lg mb-2">No active subscription</p>
                    <p className="text-sm text-gray-600 mb-6">Choose how you want to get started</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button
                        onClick={() => {
                          setSubscriptionMode('payment');
                          setShowSubscribeForm(true);
                        }}
                        className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
                      >
                        💳 Pay & Subscribe (₹500+)
                      </Button>
                      <Button
                        onClick={() => {
                          setSubscriptionMode('request');
                          setShowSubscribeForm(true);
                        }}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                      >
                        📨 Request Admin Approval (Free)
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Make Payment Card - Only show if user has subscription with pending/due payment */}
            {memberSubscription && (memberSubscription.payment_status === 'pending' || memberSubscription.payment_status === 'due') && (
              <Card className="border-orange-200 md:col-span-2">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <CreditCard className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <CardTitle className="text-orange-900">Make Payment</CardTitle>
                      <CardDescription>Pay your remaining balance</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Payment Summary */}
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <h4 className="text-sm font-medium text-orange-900 mb-3">Payment Summary</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-orange-700">Plan:</span>
                          <span className="text-sm font-bold text-orange-900 capitalize">
                            {memberSubscription.subscription_type?.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-orange-700">Total Amount:</span>
                          <span className="text-lg font-bold text-orange-600">
                            ₹{memberSubscription.total_amount_due || 0}
                          </span>
                        </div>
                        {memberSubscription.payment_status === 'pending' && (
                          <>
                            <div className="flex justify-between pt-2 border-t border-orange-200">
                              <span className="text-sm text-purple-700">Already Paid:</span>
                              <span className="text-lg font-bold text-purple-600">
                                ₹{memberSubscription.advance_payment || 0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-red-700">Remaining Balance:</span>
                              <span className="text-2xl font-bold text-red-600">
                                ₹{(memberSubscription.total_amount_due || 0) - (memberSubscription.advance_payment || 0)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Payment Amount Input */}
                    <div>
                      <label className="text-sm font-medium text-orange-900 mb-2 block">
                        Payment Amount *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-orange-700 font-medium">₹</span>
                        <Input
                          type="number"
                          value={
                            memberSubscription.payment_status === 'pending'
                              ? (memberSubscription.total_amount_due || 0) - (memberSubscription.advance_payment || 0)
                              : memberSubscription.total_amount_due || 0
                          }
                          disabled
                          className="pl-8 border-orange-200 bg-gray-50 font-bold text-lg"
                        />
                      </div>
                      <p className="text-xs text-orange-600 mt-1">
                        {memberSubscription.payment_status === 'pending'
                          ? 'Complete your remaining payment'
                          : 'Pay the full amount to activate your subscription'
                        }
                      </p>
                    </div>

                    {/* Payment Method Info */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="flex items-start space-x-3">
                        <CreditCard className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">Payment via PhonePe</p>
                          <p className="text-xs text-blue-700 mt-1">
                            You will be redirected to PhonePe to complete your payment securely.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Pay Now Button */}
                    <Button
                      onClick={async () => {
                        const remainingAmount = memberSubscription.payment_status === 'pending'
                          ? (memberSubscription.total_amount_due || 0) - (memberSubscription.advance_payment || 0)
                          : memberSubscription.total_amount_due || 0;

                        if (remainingAmount <= 0) {
                          alert('No payment due');
                          return;
                        }

                        setProcessing(true);
                        try {
                          const userId = user?.id as string;
                          const userEmail = user?.email || '';
                          const userName = user?.user_metadata?.full_name || 'User';

                          // Create payment order through PhonePe
                          const paymentResponse = await fetch('/api/create-payment', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              amount: remainingAmount,
                              userId: userId,
                              planType: memberSubscription.subscription_type,
                              userEmail: userEmail,
                              userName: userName,
                            }),
                          }).catch(err => {
                            console.error('Network error during payment:', err);
                            throw new Error('Network connection failed. Please check your internet connection.');
                          });

                          if (!paymentResponse.ok) {
                            throw new Error(`Payment API error: ${paymentResponse.status}`);
                          }

                          const paymentData = await paymentResponse.json();

                          if (paymentData.success && paymentData.paymentUrl) {
                            localStorage.setItem('pendingPayment', JSON.stringify({
                              transactionId: paymentData.transactionId,
                              amount: remainingAmount,
                              planType: memberSubscription.subscription_type,
                              userId: userId
                            }));

                            window.location.href = paymentData.paymentUrl;
                          } else {
                            throw new Error(paymentData.error || 'Failed to create payment');
                          }
                        } catch (err: any) {
                          console.error('Payment initiation error:', err);
                          alert(err?.message || 'Failed to initiate payment. Please try again.');
                        } finally {
                          setProcessing(false);
                        }
                      }}
                      disabled={processing}
                      className="w-full bg-orange-600 hover:bg-orange-700 h-14 text-lg font-bold"
                    >
                      {processing ? 'Processing Payment...' : `Pay Now - ₹${
                        memberSubscription.payment_status === 'pending'
                          ? (memberSubscription.total_amount_due || 0) - (memberSubscription.advance_payment || 0)
                          : memberSubscription.total_amount_due || 0
                      }`}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            </div>

            {/* Quick Action Cards - Stacked Vertically - Sidebar */}
            <div>
              <div className="space-y-3 sm:space-y-4">
                {/* Notifications Card */}
                <Card className="group bg-white border-[#FFD89E]/30 hover:shadow-xl hover:border-[#9C27B0] transition-all cursor-pointer">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 sm:p-3 bg-gradient-to-br from-[#F3E5F5] to-[#E1BEE7] rounded-xl group-hover:scale-110 transition-transform">
                        <Bell className="h-5 w-5 sm:h-6 sm:w-6 text-[#9C27B0]" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xs sm:text-sm font-semibold text-[#2C1810] mb-1">Notifications</h3>
                        <p className="text-[10px] sm:text-xs text-gray-500">View updates</p>
                        <div className="mt-2">
                          <span className="px-2 py-1 bg-[#9C27B0] text-white text-[10px] sm:text-xs rounded-full">
                            {notificationCount > 0 ? `${notificationCount} New` : 'No new'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment History */}
                <Card className="group bg-white border-[#FFD89E]/30 hover:shadow-xl hover:border-[#4CAF50] transition-all cursor-pointer">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 sm:p-3 bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] rounded-xl group-hover:scale-110 transition-transform">
                        <CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-[#4CAF50]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs sm:text-sm font-semibold text-[#2C1810] mb-1 truncate">Payment History</h3>
                        <p className="text-[10px] sm:text-xs text-gray-500 mb-2 truncate">View all transactions</p>
                        <p className="text-sm sm:text-base font-bold text-[#4CAF50] truncate">
                          ₹{totalPaymentsAmount.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[10px] sm:text-xs text-gray-500 truncate">Last 3 months</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Admin */}
                <Card className="group bg-white border-[#FFD89E]/30 hover:shadow-xl hover:border-[#FF9F43] transition-all cursor-pointer">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 sm:p-3 bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] rounded-xl group-hover:scale-110 transition-transform">
                        <Bell className="h-5 w-5 sm:h-6 sm:w-6 text-[#FF9F43]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs sm:text-sm font-semibold text-[#2C1810] mb-1 truncate">Contact Admin</h3>
                        <p className="text-[10px] sm:text-xs text-gray-500 mb-2 truncate">Get help & support</p>
                        <Button size="sm" className="bg-gradient-to-r from-[#F4B940] to-[#FF9F43] text-[#2C1810] hover:shadow-lg text-[10px] sm:text-xs w-full sm:w-auto h-7 sm:h-8">
                          Send Message
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Add Member Modal */}
        {showAddMember && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
            <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-xs sm:max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-2xl font-bold text-orange-900">Add New Member</h2>
              <Button variant="ghost" onClick={resetMemberForm} size="sm">
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </div>

            <div className="space-y-4">
              {/* Photo Upload Section */}
              <div>
                <label className="block text-sm font-medium text-orange-900 mb-2">Member Photo</label>
                <div className="flex flex-col items-center space-y-3 sm:space-y-4">
                  {memberPhotoPreview ? (
                    <div className="relative">
                      <img 
                        src={memberPhotoPreview} 
                        alt="Member preview" 
                        className="w-20 h-20 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-orange-200"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 rounded-full w-6 h-6 sm:w-8 sm:h-8 p-0"
                        onClick={() => {
                          setMemberPhotoFile(null);
                          setMemberPhotoPreview(null);
                          setUploadedMemberAvatarUrl(null);
                        }}
                      >
                        <X className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 sm:w-32 sm:h-32 bg-orange-100 rounded-full flex items-center justify-center border-2 border-dashed border-orange-300">
                      <User className="h-8 w-8 sm:h-16 sm:w-16 text-orange-400" />
                    </div>
                  )}

                  {isMemberCameraOn ? (
                    <div className="space-y-3 w-full">
                      <video 
                        ref={memberVideoRef}
                        autoPlay 
                        playsInline 
                        muted
                        controls={false}
                        onLoadedMetadata={() => {
                          console.log('Video metadata loaded');
                          if (memberVideoRef.current) {
                            memberVideoRef.current.play().catch(console.error);
                          }
                        }}
                        onCanPlay={() => console.log('Video can play')}
                        onPlay={() => console.log('Video started playing')}
                        onError={(e) => console.error('Video error:', e)}
                        style={{ 
                          objectFit: 'cover',
                          transform: 'scaleX(-1)' // Mirror the video like a selfie
                        }}
                        className="w-full max-w-xs sm:w-64 h-36 sm:h-48 bg-gray-800 rounded-lg mx-auto"
                      />
                      <canvas ref={memberCanvasRef} style={{ display: 'none' }} />
                      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        <Button onClick={captureFromMemberCamera} className="bg-orange-600 w-full sm:w-auto">
                          <Camera className="h-4 w-4 mr-2" />
                          Capture Photo
                        </Button>
                        <Button variant="outline" onClick={closeMemberCamera} className="w-full sm:w-auto">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                      <Button onClick={openMemberCamera} variant="outline" className="w-full sm:w-auto">
                        <Camera className="h-4 w-4 mr-2" />
                        Camera
                      </Button>
                      <label className="cursor-pointer w-full sm:w-auto">
                        <div className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 w-full">
                          <Upload className="h-4 w-4 mr-2" />
                          Upload
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleMemberPhotoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  )}
                </div>
              </div>

              {/* Member Details */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-orange-900 mb-1">Full Name *</label>
                  <Input 
                    value={newMemberData.full_name}
                    onChange={(e) => setNewMemberData({...newMemberData, full_name: e.target.value})}
                    placeholder="Enter full name"
                    className="text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-orange-900 mb-1">Email *</label>
                  <Input 
                    type="email"
                    value={newMemberData.email}
                    onChange={(e) => setNewMemberData({...newMemberData, email: e.target.value})}
                    placeholder="Enter email address"
                    className="text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-orange-900 mb-1">Phone</label>
                  <Input 
                    value={newMemberData.phone}
                    onChange={(e) => setNewMemberData({...newMemberData, phone: e.target.value})}
                    placeholder="Enter phone number"
                    className="text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-orange-900 mb-1">Password *</label>
                  <Input 
                    type="password"
                    value={newMemberData.password}
                    onChange={(e) => setNewMemberData({...newMemberData, password: e.target.value})}
                    placeholder="Set initial password (min. 6 characters)"
                    className="text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">Member will use this to login</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-orange-900 mb-1">Subscription Plan</label>
                  <select 
                    value={newMemberData.plan} 
                    onChange={(e) => setNewMemberData({...newMemberData, plan: e.target.value as any})} 
                    className="w-full p-2 text-sm border border-orange-200 rounded-md"
                  >
                    <option value="double_time">Double Time - ₹2600 / month</option>
                    <option value="single_time">Single Time - ₹1500 / month</option>
                    <option value="half_month">👧 Full Month (Only for Girls) - ₹1800</option>
                    <option value="full_month">Full Month - ₹2600</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-orange-900 mb-1">Joining Date</label>
                  <Input 
                    type="date" 
                    value={newMemberData.join_date} 
                    onChange={(e) => setNewMemberData({...newMemberData, join_date: e.target.value})} 
                    className="text-sm"
                  />
                </div>
              </div>

              {/* Pricing Display */}
              <div className="bg-orange-50 p-4 rounded-lg">
                <h3 className="font-semibold text-orange-900 mb-2">Subscription Summary</h3>
                <div className="flex justify-between items-center">
                  <span className="text-orange-700">
                    {newMemberData.plan === 'double_time' && 'Double Time Plan'}
                    {newMemberData.plan === 'single_time' && 'Single Time Plan'}
                    {newMemberData.plan === 'half_month' && '👧 Full Month Plan (Only for Girls)'}
                    {newMemberData.plan === 'full_month' && 'Full Month Plan'}
                  </span>
                  <span className="text-xl font-bold text-orange-600">
                    ₹{planPrices[newMemberData.plan]}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
                <Button 
                  onClick={handleAddMember} 
                  disabled={addingMember}
                  className="bg-orange-600 hover:bg-orange-700 w-full sm:flex-1"
                >
                  {addingMember ? 'Adding Member...' : 'Add Member'}
                </Button>
                <Button variant="outline" onClick={resetMemberForm} className="w-full sm:w-auto">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Password Dialog for Manage Members */}
        {showPasswordDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-orange-900">Access Manage Members</h3>
              <button 
                onClick={() => {
                  setShowPasswordDialog(false);
                  setEnteredPassword('');
                  setPasswordError('');
                }}
                className="text-orange-600 hover:text-orange-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-orange-700 mb-4">Please enter the password to access member management.</p>
            
            {passwordError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {passwordError}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-orange-900 mb-2">Password</label>
                <Input
                  type="password"
                  value={enteredPassword}
                  onChange={(e) => setEnteredPassword(e.target.value)}
                  onKeyPress={handlePasswordKeyPress}
                  placeholder="Enter password"
                  className="border-orange-200 focus:border-orange-400 focus:ring-orange-400"
                  autoFocus
                />
              </div>
              
              <div className="flex space-x-3">
                <Button 
                  onClick={handlePasswordSubmit}
                  className="bg-orange-600 hover:bg-orange-700 flex-1"
                >
                  Access
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    setShowPasswordDialog(false);
                    setEnteredPassword('');
                    setPasswordError('');
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Plan Management Modal */}
      {showPlanManagement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="border-b border-orange-200">
              <div className="flex items-center justify-between">
                <CardTitle className="text-orange-900 flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Manage Subscription Plans
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowPlanManagement(false);
                    setEditingPlan(null);
                    setPlanForm({ name: '', amount: '', description: '' });
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </Button>
              </div>
              <CardDescription>
                Create new plans or edit existing subscription plans
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Plan Form */}
              <div className="bg-orange-50 p-4 rounded-lg space-y-4">
                <h3 className="font-medium text-orange-900">
                  {editingPlan ? 'Edit Plan' : 'Create New Plan'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Plan Name *
                    </label>
                    <Input
                      placeholder="e.g., Full Month, Single Time"
                      value={planForm.name}
                      onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                      className="border-orange-200 focus:border-orange-400"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Amount (₹) *
                    </label>
                    <Input
                      type="number"
                      placeholder="e.g., 2600"
                      value={planForm.amount}
                      onChange={(e) => setPlanForm({ ...planForm, amount: e.target.value })}
                      className="border-orange-200 focus:border-orange-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Description
                  </label>
                  <Input
                    placeholder="e.g., Lunch + Dinner for 30 days"
                    value={planForm.description}
                    onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                    className="border-orange-200 focus:border-orange-400"
                  />
                </div>
                <div className="flex gap-3">
                  {editingPlan && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEditingPlan(null);
                        setPlanForm({ name: '', amount: '', description: '' });
                      }}
                      className="border-orange-200 text-orange-600"
                    >
                      Cancel Edit
                    </Button>
                  )}
                  <Button
                    onClick={async () => {
                      if (!planForm.name || !planForm.amount) {
                        alert('Please fill in plan name and amount');
                        return;
                      }
                      setSavingPlan(true);
                      try {
                        const response = await fetch('/api/plans', {
                          method: editingPlan ? 'PUT' : 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${session?.access_token}`
                          },
                          body: JSON.stringify({
                            id: editingPlan?.id,
                            name: planForm.name,
                            amount: parseFloat(planForm.amount),
                            description: planForm.description
                          })
                        });
                        
                        if (response.ok) {
                          const data = await response.json();
                          alert(`✅ Plan ${editingPlan ? 'updated' : 'created'} successfully!`);
                          setPlanForm({ name: '', amount: '', description: '' });
                          setEditingPlan(null);
                          // Refresh plans list
                          fetchPlans();
                        } else {
                          const error = await response.json();
                          alert(`❌ Error: ${error.error || 'Failed to save plan'}`);
                        }
                      } catch (error) {
                        console.error('Error saving plan:', error);
                        alert('❌ Failed to save plan');
                      } finally {
                        setSavingPlan(false);
                      }
                    }}
                    disabled={savingPlan}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    {savingPlan ? 'Saving...' : editingPlan ? 'Update Plan' : 'Create Plan'}
                  </Button>
                </div>
              </div>

              {/* Existing Plans List */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Current Plans</h3>
                {loadingPlans ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
                    <p className="text-sm text-gray-500 mt-2">Loading plans...</p>
                  </div>
                ) : plans.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No plans created yet</p>
                    <p className="text-sm mt-1">Create your first plan above</p>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {plans.map((plan) => (
                      <div key={plan.id} className="border border-orange-200 rounded-lg p-4 bg-white">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{plan.name}</h4>
                            <p className="text-2xl font-bold text-orange-600 mt-1">₹{plan.amount}</p>
                            {plan.description && (
                              <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingPlan(plan);
                                setPlanForm({
                                  name: plan.name,
                                  amount: plan.amount.toString(),
                                  description: plan.description
                                });
                              }}
                              className="border-blue-200 text-blue-600 hover:bg-blue-50"
                            >
                              ✏️ Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={async () => {
                                if (!confirm(`Are you sure you want to delete "${plan.name}"?`)) return;
                                try {
                                  const response = await fetch('/api/plans', {
                                    method: 'DELETE',
                                    headers: {
                                      'Content-Type': 'application/json',
                                      'Authorization': `Bearer ${session?.access_token}`
                                    },
                                    body: JSON.stringify({ id: plan.id })
                                  });
                                  if (response.ok) {
                                    alert('✅ Plan deleted successfully!');
                                    fetchPlans();
                                  } else {
                                    alert('❌ Failed to delete plan');
                                  }
                                } catch (error) {
                                  console.error('Error deleting plan:', error);
                                  alert('❌ Failed to delete plan');
                                }
                              }}
                              className="border-red-200 text-red-600 hover:bg-red-50"
                            >
                              🗑️
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      </div>
    </div>
  );
}