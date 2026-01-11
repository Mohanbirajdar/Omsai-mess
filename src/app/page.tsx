"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  ChefHat, 
  Users, 
  LogIn, 
  UserPlus, 
  ChevronDown, 
  MapPin, 
  Menu, 
  X, 
  User, 
  LogOut, 
  Settings,
  Star,
  Utensils,
  PartyPopper,
  DollarSign,
  Sparkles,
  Package,
  Mail,
  Phone,
  Info,
  AlertCircle,
  Truck,
  Award,
  UtensilsCrossed,
  Calendar
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import GoogleMap from "@/components/GoogleMap";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";

export default function Home() {
  const router = useRouter();
  const { user, signOut, loading } = useAuth();
  const [isSignInDropdownOpen, setIsSignInDropdownOpen] = useState(false);
  const [isSignUpDropdownOpen, setIsSignUpDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const headerOpacity = useTransform(scrollY, [0, 100], [0.95, 1]);
  const heroY = useTransform(scrollY, [0, 300], [0, 100]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Don't close if clicking on the mobile menu button or inside the mobile menu
      if (target.closest('[data-mobile-menu]') || target.closest('[data-mobile-menu-button]')) {
        return;
      }
      
      // Don't close if clicking on the user dropdown button or inside the user dropdown
      if (target.closest('[data-user-dropdown]') || target.closest('[data-user-dropdown-button]')) {
        return;
      }
      
      setIsSignInDropdownOpen(false);
      setIsSignUpDropdownOpen(false);
      setIsUserMenuOpen(false);
      setIsMobileMenuOpen(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen relative bg-white">
      {/* Background overlay */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white"></div>
      </div>
      
      {/* Content wrapper */}
      <div className="relative z-10">
        <motion.header 
          style={{ opacity: headerOpacity }}
          className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-white/80 via-orange-50/80 to-white/80 backdrop-blur-xl shadow-[0_8px_32px_rgba(249,115,22,0.15)] border-b-2 border-white/30"
        >
        {/* Animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-orange-400/5 via-red-400/5 to-pink-400/5 animate-pulse"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-between items-center py-3 lg:py-4">
            {/* Logo */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center space-x-2 lg:space-x-3 cursor-pointer group"
              onClick={() => router.push('/')}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div 
                className="relative h-10 w-10 lg:h-12 lg:w-12"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-red-500 rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <Image 
                  src="/images/BrandLogo.png" 
                  alt="Om Sai Bhojnalay Logo" 
                  fill
                  className="object-contain relative z-10 drop-shadow-lg"
                  priority
                />
              </motion.div>
              <h1 className="text-lg sm:text-xl lg:text-2xl font-extrabold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent drop-shadow-sm">
                ओम साई भोजनालय
              </h1>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-2 xl:space-x-3">
              <motion.a 
                href="#features" 
                whileHover={{ scale: 1.05, y: -2 }}
                className="relative px-4 py-2 text-gray-800 hover:text-white font-bold transition-all rounded-xl group overflow-hidden"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></span>
                <span className="relative z-10 drop-shadow-sm">Features</span>
              </motion.a>
              <motion.a 
                href="#about" 
                whileHover={{ scale: 1.05, y: -2 }}
                className="relative px-4 py-2 text-gray-800 hover:text-white font-bold transition-all rounded-xl group overflow-hidden"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></span>
                <span className="relative z-10 drop-shadow-sm">About</span>
              </motion.a>
              <motion.a 
                href="#location" 
                whileHover={{ scale: 1.05, y: -2 }}
                className="relative px-4 py-2 text-gray-800 hover:text-white font-bold transition-all rounded-xl group overflow-hidden"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></span>
                <span className="relative z-10 drop-shadow-sm">Location</span>
              </motion.a>
              <motion.a 
                href="#contact" 
                whileHover={{ scale: 1.05, y: -2 }}
                className="relative px-4 py-2 text-gray-800 hover:text-white font-bold transition-all rounded-xl group overflow-hidden"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-pink-500 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></span>
                <span className="relative z-10 drop-shadow-sm">Contact</span>
              </motion.a>
            </nav>

            {/* Desktop Auth Buttons or User Profile */}
            <div className="hidden lg:flex items-center space-x-3 xl:space-x-4">
              {!loading && user ? (
                /* Logged In User Menu */
                <div className="relative" data-user-dropdown>
                  <button
                    data-user-dropdown-button
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log('User dropdown clicked! Current state:', isUserMenuOpen);
                      setIsUserMenuOpen(!isUserMenuOpen);
                      setIsSignInDropdownOpen(false);
                      setIsSignUpDropdownOpen(false);
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-orange-100 transition-colors border border-transparent hover:border-orange-200"
                  >
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      {user.user_metadata?.avatar ? (
                        <img 
                          src={user.user_metadata.avatar} 
                          alt="Profile" 
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <User className="h-4 w-4 text-orange-600" />
                      )}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium text-orange-900">
                        {user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'}
                      </div>
                      <div className="text-xs text-orange-600 capitalize">
                        {user.user_metadata?.role || 'Member'}
                      </div>
                    </div>
                    <ChevronDown className="h-3 w-3 text-orange-600" />
                  </button>

                  {isUserMenuOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      data-user-dropdown
                      className="absolute right-0 mt-2 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_rgba(249,115,22,0.3)] py-2 z-50 border-2 border-orange-200"
                    >
                      {/* User Info Header */}
                      <div className="px-4 py-3 border-b border-orange-100">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                            {user.user_metadata?.avatar ? (
                              <img 
                                src={user.user_metadata.avatar} 
                                alt="Profile" 
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <User className="h-5 w-5 text-orange-600" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-orange-900">
                              {user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'}
                            </div>
                            <div className="text-sm text-orange-600 capitalize">
                              {user.user_metadata?.role || 'Member'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-1">
                        <button
                          onClick={() => {
                            router.push('/dashboard');
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-orange-900 hover:bg-orange-50 flex items-center space-x-3 transition-colors"
                        >
                          <ChefHat className="h-4 w-4 text-orange-600" />
                          <div>
                            <div className="font-medium">
                              Dashboard
                            </div>
                            <div className="text-xs text-orange-600">
                              Manage your account
                            </div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            router.push('/profile');
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-orange-900 hover:bg-orange-50 flex items-center space-x-3 transition-colors"
                        >
                          <Settings className="h-4 w-4 text-orange-600" />
                          <div>
                            <div className="font-medium">
                              Profile Settings
                            </div>
                            <div className="text-xs text-orange-600">
                              Update your information
                            </div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            router.push('/menu');
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-orange-900 hover:bg-orange-50 flex items-center space-x-3 transition-colors"
                        >
                          <ChefHat className="h-4 w-4 text-orange-600" />
                          <div>
                            <div className="font-medium">
                              Menu
                            </div>
                            <div className="text-xs text-orange-600">
                              View today's menu
                            </div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            router.push('/members');
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-orange-900 hover:bg-orange-50 flex items-center space-x-3 transition-colors"
                        >
                          <Users className="h-4 w-4 text-orange-600" />
                          <div>
                            <div className="font-medium">
                              Members
                            </div>
                            <div className="text-xs text-orange-600">
                              View mess members
                            </div>
                          </div>
                        </button>
                      </div>

                      {/* Sign Out Section */}
                      <div className="border-t border-orange-100 pt-1">
                        <button
                          onClick={async () => {
                            await signOut();
                            setIsUserMenuOpen(false);
                            router.push('/');
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-red-700 hover:bg-red-50 flex items-center space-x-3 transition-colors"
                        >
                          <LogOut className="h-4 w-4 text-red-600" />
                          <div>
                            <div className="font-medium">
                              Sign Out
                            </div>
                            <div className="text-xs text-red-600">
                              Logout from your account
                            </div>
                          </div>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                /* Not Logged In - Show Auth Buttons */
                <>
                  <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      variant="ghost"
                      className="text-gray-700 hover:text-red-600 hover:bg-red-50 font-semibold"
                      onClick={() => router.push('/login')}
                    >
                      <LogIn className="h-4 w-4 mr-2" />
                      {"Sign In"}
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold shadow-lg hover:shadow-xl"
                      onClick={() => router.push('/signup')}
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      {"Sign Up"}
                    </Button>
                  </motion.div>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              data-mobile-menu-button
              className="lg:hidden p-3 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors z-50 relative touch-manipulation"
              style={{ minHeight: '44px', minWidth: '44px' }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsMobileMenuOpen(!isMobileMenuOpen);
                setIsSignInDropdownOpen(false);
                setIsSignUpDropdownOpen(false);
                setIsUserMenuOpen(false);
              }}
            >
              <motion.div
                animate={{ rotate: isMobileMenuOpen ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </motion.div>
            </motion.button>
          </div>

          {/* Mobile Navigation Menu */}
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              data-mobile-menu 
              className="lg:hidden fixed top-16 left-0 right-0 border-t border-orange-200/50 bg-white/98 backdrop-blur-md shadow-lg z-[60] max-h-[calc(100vh-4rem)] overflow-y-auto"
            >
              <div className="px-4 py-4 space-y-4">
                {/* User Profile Section - Always shown first */}
                {!loading && user && (
                  <div className="pb-3 border-b border-orange-200">
                    <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                      <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                        {user.user_metadata?.avatar ? (
                          <img 
                            src={user.user_metadata.avatar} 
                            alt="Profile" 
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <User className="h-6 w-6 text-orange-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-orange-900">
                          {user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'}
                        </div>
                        <div className="text-sm text-orange-600 capitalize">
                          {user.user_metadata?.role || 'Member'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Links */}
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-orange-700 mb-3">Navigation / नेव्हिगेशन</h3>
                  <a 
                    href="#features" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 text-orange-700 hover:text-orange-900 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    <Star className="h-4 w-4" />
                    <span className="font-medium">{"Features"}</span>
                  </a>
                  <a 
                    href="#about" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 text-orange-700 hover:text-orange-900 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    <Info className="h-4 w-4" />
                    <span className="font-medium">{"About"}</span>
                  </a>
                  <a 
                    href="#location" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 text-orange-700 hover:text-orange-900 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    <MapPin className="h-4 w-4" />
                    <span className="font-medium">Location</span>
                  </a>
                  <a 
                    href="#contact" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 text-orange-700 hover:text-orange-900 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    <span className="font-medium">{"Contact"}</span>
                  </a>
                </div>

                {/* Account Actions */}
                <div className="pt-3 border-t border-orange-200 space-y-3">
                  {!loading && user ? (
                    /* Logged In User - Account Actions */
                    <>
                      <h3 className="text-sm font-medium text-orange-700">Account / खाते</h3>
                      <div className="space-y-2">
                        <button
                          onClick={() => {
                            router.push('/dashboard');
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-3"
                        >
                          <ChefHat className="h-4 w-4" />
                          <div>
                            <div className="font-medium">
                              Dashboard
                            </div>
                            <div className="text-xs text-orange-200">
                              Manage your account
                            </div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            router.push('/profile');
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors flex items-center space-x-3"
                        >
                          <Settings className="h-4 w-4 text-orange-600" />
                          <div>
                            <div className="font-medium text-orange-900">
                              Profile Settings
                            </div>
                            <div className="text-xs text-orange-600">
                              Update your information
                            </div>
                          </div>
                        </button>

                        <button
                          onClick={async () => {
                            await signOut();
                            setIsMobileMenuOpen(false);
                            router.push('/');
                          }}
                          className="w-full text-left px-4 py-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors flex items-center space-x-3"
                        >
                          <LogOut className="h-4 w-4 text-red-600" />
                          <div>
                            <div className="font-medium text-red-700">
                              Sign Out
                            </div>
                            <div className="text-xs text-red-600">
                              Logout from your account
                            </div>
                          </div>
                        </button>
                      </div>
                    </>
                  ) : (
                    /* Not Logged In - Authentication Options */
                    <>
                      <h3 className="text-sm font-medium text-orange-700">Account / खाते</h3>
                      
                      {/* Sign In Options */}
                      <div className="space-y-2">
                        <button
                          onClick={() => {
                            router.push('/login?role=user');
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors flex items-center space-x-3"
                        >
                          <Users className="h-4 w-4 text-orange-600" />
                          <div>
                            <div className="font-medium text-orange-900">{"Member Sign In"}</div>
                            <div className="text-xs text-orange-600">Access your mess account</div>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            router.push('/login?role=admin');
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors flex items-center space-x-3"
                        >
                          <ChefHat className="h-4 w-4 text-orange-600" />
                          <div>
                            <div className="font-medium text-orange-900">{"Owner/Admin Sign In"}</div>
                            <div className="text-xs text-orange-600">Manage your mess operations</div>
                          </div>
                        </button>
                      </div>

                      {/* Sign Up Options */}
                      <div className="space-y-2 pt-2">
                        <button
                          onClick={() => {
                            router.push('/signup?role=user');
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-3"
                        >
                          <Users className="h-4 w-4" />
                          <div>
                            <div className="font-medium">{"Join as Member"}</div>
                            <div className="text-xs text-orange-200">Start your mess membership</div>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            router.push('/signup?role=admin');
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-3"
                        >
                          <ChefHat className="h-4 w-4" />
                          <div>
                            <div className="font-medium">{"Register as Owner"}</div>
                            <div className="text-xs text-orange-200">Setup your mess business</div>
                          </div>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.header>

      {/* Hero Section */}
      <main className="flex-1 pt-16 sm:pt-20 lg:pt-24 relative overflow-hidden">
        {/* Background Image - Only in Hero Section */}
        <div className="absolute inset-0 z-0">
          {/* Mobile background image */}
          <div 
            className="absolute inset-0 md:hidden bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: 'url(/images/menu01.png)' }}
          ></div>
          {/* Overlay for mobile to ensure text readability */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/70 md:hidden"></div>
          
          {/* Desktop background image */}
          <div 
            className="absolute inset-0 hidden md:block bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: 'url(/images/menu01.png)' }}
          ></div>
          {/* Light overlay for desktop to ensure text readability */}
          <div className="absolute inset-0 hidden md:block bg-gradient-to-br from-white/20 via-transparent to-white/20"></div>
        </div>

        {/* Subtle floating decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 z-10">
          <div className="absolute top-20 left-10 text-4xl animate-float-gentle">🍛</div>
          <div className="absolute top-40 right-20 text-3xl animate-float-gentle" style={{animationDelay: '1s'}}>🥘</div>
          <div className="absolute bottom-40 left-20 text-3xl animate-float-gentle" style={{animationDelay: '2s'}}>🍚</div>
          <div className="absolute bottom-20 right-10 text-4xl animate-float-gentle" style={{animationDelay: '1.5s'}}>🫓</div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-20 relative z-20">
          <div className="text-center">
            {/* Floating Brand Logo */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.5, y: -50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex justify-center mb-6 sm:mb-8"
            >
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 360 }}
                transition={{ duration: 0.6 }}
                className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 animate-float-gentle"
              >
                <Image 
                  src="/images/BrandLogo.png" 
                  alt="OM Sai Bhojnalay Logo" 
                  fill
                  className="object-contain drop-shadow-2xl"
                  priority
                />
              </motion.div>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-extrabold mb-4 sm:mb-6 leading-tight drop-shadow-2xl"
              style={{
                color: '#CB202D',
                textShadow: '2px 2px 0 white, -2px -2px 0 white, 2px -2px 0 white, -2px 2px 0 white, 0 4px 12px rgba(0,0,0,0.8)'
              }}
            >
              {"Welcome to OM Sai Bhojnalay"}
            </motion.h1>
            
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="text-lg sm:text-xl lg:text-2xl mb-6 sm:mb-8 font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
              style={{ 
                color: '#CB202D',
                textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000'
              }}
            >
              {"Perfect for students and working professionals looking for quality mess services."}
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="text-base sm:text-lg text-white mb-8 sm:mb-10 leading-relaxed font-bold max-w-4xl mx-auto drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
            >
              {"Welcome to a mess that feels like the family you choose — a place to eat, connect, and grow, where food brings people together. This is not just a mess, but a whole experience where every meal carries warmth, comfort, and community."}
            </motion.p>

            {/* Rating Display */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.0 }}
              className="flex justify-center items-center mb-6 sm:mb-8"
            >
              <motion.div 
                whileHover={{ scale: 1.05, y: -5 }}
                className="flex items-center space-x-2 bg-white px-6 py-3 rounded-full shadow-lg border-2 border-red-500"
              >
                <div className="flex items-center space-x-1">
                  <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}>
                    <Star className="h-5 w-5 fill-red-500 text-red-500" />
                  </motion.div>
                  <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6, delay: 0.1 }}>
                    <Star className="h-5 w-5 fill-red-500 text-red-500" />
                  </motion.div>
                  <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6, delay: 0.2 }}>
                    <Star className="h-5 w-5 fill-red-500 text-red-500" />
                  </motion.div>
                  <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6, delay: 0.3 }}>
                    <Star className="h-5 w-5 fill-red-500 text-red-500" />
                  </motion.div>
                  <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6, delay: 0.4 }}>
                    <Star className="h-5 w-5 fill-gray-300 text-gray-300" />
                  </motion.div>
                </div>
                <span className="text-black font-bold text-lg">4.5/5</span>
                <span className="text-gray-700 text-sm font-semibold">
                  (by our happy customers)
                </span>
              </motion.div>
            </motion.div>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center">
              {!loading && (
                user ? (
                  <Button
                    onClick={() => router.push('/dashboard')}
                    size="lg"
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg w-full sm:w-auto sm:min-w-[240px] shadow-lg hover:shadow-2xl transition-all hover:scale-105 rounded-lg"
                  >
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" />
                    {"Go to Dashboard"}
                  </Button>
                ) : (
                  <Button
                    onClick={() => router.push('/signup')}
                    size="lg"
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg w-full sm:w-auto sm:min-w-[240px] shadow-lg hover:shadow-2xl transition-all hover:scale-105 rounded-lg"
                  >
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" />
                    {"Get Started"}
                  </Button>
                )
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="relative py-20 bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-cyan-300/40 to-blue-400/40 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-gradient-to-br from-pink-300/40 to-rose-400/40 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-gradient-to-br from-yellow-300/40 to-orange-400/40 rounded-full blur-3xl animate-blob animation-delay-4000"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent mb-4 drop-shadow-lg">
                Why Choose OM Sai Bhojnalay?
              </h2>
              <p className="text-xl text-gray-800 max-w-2xl mx-auto font-bold drop-shadow-sm">
                Experience authentic homely meals with premium quality and service
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {/* Tiffin Service */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                whileHover={{ y: -10, rotateY: 5, scale: 1.05 }}
                className="relative bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 p-8 rounded-3xl shadow-[0_20px_50px_rgba(6,182,212,0.5)] hover:shadow-[0_25px_60px_rgba(6,182,212,0.7)] transition-all duration-300 overflow-hidden group"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-purple-500/30 to-transparent"></div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="relative mx-auto w-20 h-20 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-2xl border-2 border-white/40"
                  style={{ transform: "translateZ(50px)" }}
                >
                  <Truck className="h-10 w-10 text-white drop-shadow-lg" />
                </motion.div>
                <h3 className="relative text-3xl font-extrabold text-white mb-4 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                  Tiffin Service Available
                </h3>
                <p className="relative text-white text-center font-bold drop-shadow-lg z-10">
                  Special tiffin service for college students - fresh, hygienic, and delivered on time!
                </p>
              </motion.div>

              {/* Rating */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                whileHover={{ y: -10, rotateY: 5, scale: 1.05 }}
                className="relative bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-500 p-8 rounded-3xl shadow-[0_20px_50px_rgba(251,191,36,0.5)] hover:shadow-[0_25px_60px_rgba(251,191,36,0.7)] transition-all duration-300 overflow-hidden group"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-red-500/30 to-transparent"></div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="relative mx-auto w-20 h-20 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-2xl border-2 border-white/40"
                  style={{ transform: "translateZ(50px)" }}
                >
                  <Award className="h-10 w-10 text-white drop-shadow-lg" />
                </motion.div>
                <h3 className="relative text-3xl font-extrabold text-white mb-4 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                  Rated 4.5/5 Stars
                </h3>
                <p className="relative text-white text-center font-bold drop-shadow-lg z-10">
                  Consistently rated highly by our satisfied customers for quality and taste
                </p>
              </motion.div>

              {/* Wide Varieties */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                whileHover={{ y: -10, rotateY: 5, scale: 1.05 }}
                className="relative bg-gradient-to-br from-rose-400 via-pink-500 to-fuchsia-600 p-8 rounded-3xl shadow-[0_20px_50px_rgba(236,72,153,0.5)] hover:shadow-[0_25px_60px_rgba(236,72,153,0.7)] transition-all duration-300 overflow-hidden group"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-purple-600/30 to-transparent"></div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="relative mx-auto w-20 h-20 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-2xl border-2 border-white/40"
                  style={{ transform: "translateZ(50px)" }}
                >
                  <UtensilsCrossed className="h-10 w-10 text-white drop-shadow-lg" />
                </motion.div>
                <h3 className="relative text-3xl font-extrabold text-white mb-4 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                  Wide Varieties of Food
                </h3>
                <p className="relative text-white text-center font-bold drop-shadow-lg z-10">
                  No item repetition in a week! Enjoy different delicious meals every day
                </p>
              </motion.div>

              {/* Sunday Feast */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                whileHover={{ y: -10, rotateY: 5, scale: 1.05 }}
                className="relative bg-gradient-to-br from-lime-400 via-green-500 to-emerald-600 p-8 rounded-3xl shadow-[0_20px_50px_rgba(34,197,94,0.5)] hover:shadow-[0_25px_60px_rgba(34,197,94,0.7)] transition-all duration-300 overflow-hidden group"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-teal-500/30 to-transparent"></div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="relative mx-auto w-20 h-20 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-2xl border-2 border-white/40"
                  style={{ transform: "translateZ(50px)" }}
                >
                  <PartyPopper className="h-10 w-10 text-white drop-shadow-lg" />
                </motion.div>
                <h3 className="relative text-3xl font-extrabold text-white mb-4 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                  Sunday Special Feast
                </h3>
                <p className="relative text-white text-center font-bold drop-shadow-lg z-10">
                  {true 
                    ? 'Every Sunday enjoy special feast meals with exclusive dishes and desserts!'
                    : 'प्रत्येक रविवारी विशेष पदार्थ आणि मिष्टान्नांसह विशेष मेजवानीचा आनंद घ्या!'
                  }
                </p>
              </motion.div>

              {/* Affordable Plans */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.4 }}
                whileHover={{ y: -10, rotateY: 5, scale: 1.05 }}
                className="relative bg-gradient-to-br from-violet-400 via-purple-500 to-indigo-600 p-8 rounded-3xl shadow-[0_20px_50px_rgba(139,92,246,0.5)] hover:shadow-[0_25px_60px_rgba(139,92,246,0.7)] transition-all duration-300 overflow-hidden group"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-blue-600/30 to-transparent"></div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="relative mx-auto w-20 h-20 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-2xl border-2 border-white/40"
                  style={{ transform: "translateZ(50px)" }}
                >
                  <DollarSign className="h-10 w-10 text-white drop-shadow-lg" />
                </motion.div>
                <h3 className="relative text-3xl font-extrabold text-white mb-4 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                  Affordable Monthly Plans
                </h3>
                <p className="relative text-white text-center font-bold drop-shadow-lg z-10">
                  {true 
                    ? 'Budget-friendly subscription plans designed especially for students and working professionals'
                    : 'विद्यार्थी आणि कामकाजी व्यावसायिकांसाठी विशेषतः डिझाइन केलेल्या बजेट-फ्रेंडली सबस्क्रिप्शन योजना'
                  }
                </p>
              </motion.div>

              {/* Hygiene & Freshness */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.5 }}
                whileHover={{ y: -10, rotateY: 5, scale: 1.05 }}
                className="relative bg-gradient-to-br from-fuchsia-400 via-pink-500 to-rose-600 p-8 rounded-3xl shadow-[0_20px_50px_rgba(244,114,182,0.5)] hover:shadow-[0_25px_60px_rgba(244,114,182,0.7)] transition-all duration-300 overflow-hidden group"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-red-500/30 to-transparent"></div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="relative mx-auto w-20 h-20 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-2xl border-2 border-white/40"
                  style={{ transform: "translateZ(50px)" }}
                >
                  <Sparkles className="h-10 w-10 text-white drop-shadow-lg" />
                </motion.div>
                <h3 className="relative text-3xl font-extrabold text-white mb-4 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                  Hygienic & Fresh Meals
                </h3>
                <p className="relative text-white text-center font-bold drop-shadow-lg z-10">
                  {true 
                    ? 'Freshly cooked daily with the highest standards of hygiene and quality ingredients'
                    : 'उच्च दर्जाची स्वच्छता आणि दर्जेदार साहित्यासह दररोज ताजे शिजवलेले'
                  }
                </p>
              </motion.div>
            </div>

            {/* Important Note - Sunday Evening */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mt-12 max-w-3xl mx-auto"
            >
              <motion.div 
                whileHover={{ y: -5, scale: 1.02 }}
                className="relative bg-gradient-to-br from-orange-400/95 via-red-400/95 to-pink-500/95 backdrop-blur-xl p-8 rounded-3xl shadow-[0_20px_60px_rgba(249,115,22,0.5)] border-2 border-white/20 overflow-hidden group"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Animated background blob */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-300/30 to-orange-300/30 rounded-full blur-3xl animate-blob"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-br from-red-300/30 to-pink-300/30 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
                
                <div className="relative flex items-start space-x-4 z-10">
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.2 }}
                    transition={{ duration: 0.6 }}
                    className="flex-shrink-0 bg-white/20 backdrop-blur-sm p-4 rounded-2xl shadow-2xl"
                    style={{ transform: "translateZ(30px)" }}
                  >
                    <AlertCircle className="h-8 w-8 text-white drop-shadow-lg" />
                  </motion.div>
                  <div className="flex-1">
                    <h4 className="text-2xl font-extrabold text-white mb-3 drop-shadow-lg">
                      Important Notice ⚠️
                    </h4>
                    <p className="text-white text-lg font-semibold drop-shadow">
                      {true 
                        ? 'Sunday evening mess remains closed. Please plan accordingly.'
                        : 'रविवारी संध्याकाळी मेस बंद असतो. कृपया त्यानुसार योजना करा.'
                      }
                    </p>
                  </div>
                </div>
                
                {/* Shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-in-out"></div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="relative py-24 bg-gradient-to-br from-gray-900 via-black to-gray-900 overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-orange-600/20 to-red-600/20 rounded-full blur-3xl animate-blob"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-pink-600/20 to-purple-600/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-5xl sm:text-6xl font-extrabold mb-6 bg-gradient-to-r from-orange-400 via-red-400 to-pink-500 bg-clip-text text-transparent drop-shadow-2xl">
                About OM Sai Bhojnalay 🍽️
              </h2>
              <div className="max-w-4xl mx-auto space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  whileHover={{ scale: 1.02, y: -5 }}
                  className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/20 shadow-[0_20px_60px_rgba(249,115,22,0.3)] overflow-hidden group"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-in-out"></div>
                  <div className="relative flex items-start space-x-4">
                    <span className="text-5xl flex-shrink-0">🏆</span>
                    <p className="text-lg text-white/90 leading-relaxed text-left font-medium">
                      {true 
                        ? 'Welcome to OM Sai Bhojnalay, the premier mess service in Chhatrapati Sambhajinagar. We take pride in serving authentic, homely meals prepared with love, care, and the highest standards of hygiene. Our commitment to quality and tradition has made us the No.1 choice for students and working professionals in the area.'
                        : 'छत्रपती संभाजीनगरमधील प्रीमियर मेस सेवा, ओम साई भोजनालयात आपले स्वागत आहे. प्रेम, काळजी आणि स्वच्छतेच्या सर्वोच्च मानकांसह तयार केलेले अस्सल, घरगुती जेवण सर्व्ह करण्यात आम्हाला अभिमान आहे. गुणवत्ता आणि परंपरेच्या आमच्या वचनबद्धतेमुळे आम्ही या क्षेत्रातील विद्यार्थी आणि कामकाजी व्यावसायिकांसाठी नंबर १ निवड बनलो आहोत.'
                      }
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  whileHover={{ scale: 1.02, y: -5 }}
                  className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/20 shadow-[0_20px_60px_rgba(249,115,22,0.3)] overflow-hidden group"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-in-out"></div>
                  <div className="relative flex items-start space-x-4">
                    <span className="text-5xl flex-shrink-0">💡</span>
                    <p className="text-lg text-white/90 leading-relaxed text-left font-medium">
                      {true 
                        ? 'Our state-of-the-art digital platform makes it easy to manage subscriptions, view menus, and make payments seamlessly. We believe in combining traditional cooking methods with modern technology to provide you with the best dining experience.'
                        : 'आमचे अत्याधुनिक डिजिटल प्लॅटफॉर्म सबस्क्रिप्शन व्यवस्थापित करणे, मेनू पाहणे आणि पेमेंट्स निर्बाधपणे करणे सोपे करते. पारंपारिक स्वयंपाक पद्धती आधुनिक तंत्रज्ञानासह एकत्र करून तुम्हाला सर्वोत्तम डायनिंग अनुभव प्रदान करण्यावर आमचा विश्वास आहे.'
                      }
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Location Section */}
        <section id="location" className="relative py-24 bg-gradient-to-br from-gray-900 via-black to-gray-900 overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 rounded-full blur-3xl animate-blob"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-5xl sm:text-6xl font-extrabold mb-6 bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent drop-shadow-2xl">
                Find Our Mess 📍
              </h2>
              <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8 font-medium">
                {true 
                  ? 'Conveniently located for easy access. Visit us today!'
                  : 'सोप्या प्रवेशासाठी सोयीस्कर ठिकाणी स्थित. आज आम्हाला भेट द्या!'
                }
              </p>
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 rounded-full shadow-lg mb-8"
              >
                <MapPin className="h-5 w-5 text-white" />
                <span className="text-lg font-semibold text-white">
                  Live Location
                </span>
              </motion.div>
            </motion.div>
            
            {/* Google Map with 3D styling */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="max-w-5xl mx-auto"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-[0_25px_80px_rgba(59,130,246,0.5)] border-4 border-white/20 backdrop-blur-sm">
                <GoogleMap className="w-full h-96 md:h-[500px]" />
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-center mt-8"
            >
              <p className="text-blue-300 text-sm font-medium">
                {true 
                  ? 'Click the map to get directions 🗺️'
                  : 'दिशानिर्देश मिळवण्यासाठी नकाशावर क्लिक करा 🗺️'
                }
              </p>
            </motion.div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="relative py-24 bg-gradient-to-br from-gray-900 via-black to-gray-900 overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-pink-600/20 to-rose-600/20 rounded-full blur-3xl animate-blob"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-orange-600/20 to-red-600/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <h2 className="text-5xl sm:text-6xl font-extrabold mb-8 bg-gradient-to-r from-pink-400 via-rose-400 to-orange-500 bg-clip-text text-transparent drop-shadow-2xl">
                Get In Touch 📧
              </h2>
              <div className="max-w-3xl mx-auto">
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="text-xl text-white/80 mb-12 font-medium leading-relaxed"
                >
                  {true 
                    ? 'Ready to experience authentic homely meals? Join us today or contact us for more information about subscriptions, tiffin service, and special packages.'
                    : 'अस्सल घरगुती जेवणाचा अनुभव घेण्यास तयार आहात? आज आमच्यात सामील व्हा किंवा सबस्क्रिप्शन, टिफिन सेवा आणि विशेष पॅकेजबद्दल अधिक माहितीसाठी आमच्याशी संपर्क साधा.'
                  }
                </motion.p>
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-10 mb-12 border border-white/20 shadow-[0_25px_80px_rgba(236,72,153,0.4)] overflow-hidden group"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-in-out"></div>
                  
                  <h3 className="text-2xl font-bold text-white mb-6 drop-shadow-lg">
                    📞 Contact Mess Owner
                  </h3>
                  <div className="space-y-4 relative z-10">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="flex items-center justify-center space-x-3"
                    >
                      <div className="bg-gradient-to-br from-pink-500 to-rose-600 p-3 rounded-xl shadow-lg">
                        <Mail className="h-6 w-6 text-white" />
                      </div>
                      <a 
                        href="mailto:usha011993@gmail.com" 
                        className="text-xl font-bold text-white hover:text-pink-300 underline transition-colors"
                      >
                        usha011993@gmail.com
                      </a>
                    </motion.div>
                    <p className="text-white/70 text-sm font-medium">
                      {true 
                        ? 'For inquiries about meals, subscriptions, tiffin service, or any mess-related questions'
                        : 'जेवण, सबस्क्रिप्शन, टिफिन सेवा किंवा कोणत्याही मेस संबंधित प्रश्नांसाठी'
                      }
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="flex flex-col sm:flex-row gap-6 justify-center"
                >
                  <motion.div whileHover={{ scale: 1.05, y: -5 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={() => router.push('/signup')}
                      size="lg"
                      className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold px-10 py-6 text-lg shadow-[0_20px_50px_rgba(236,72,153,0.5)] hover:shadow-[0_25px_60px_rgba(236,72,153,0.7)] transition-all rounded-2xl"
                    >
                      <Users className="h-6 w-6 mr-3" />
                      Join Now
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05, y: -5 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={() => router.push('/dashboard')}
                      size="lg"
                      className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold px-10 py-6 text-lg shadow-[0_20px_50px_rgba(249,115,22,0.5)] hover:shadow-[0_25px_60px_rgba(249,115,22,0.7)] transition-all rounded-2xl"
                    >
                      <ChefHat className="h-6 w-6 mr-3" />
                      Go to Dashboard
                    </Button>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

      {/* Footer */}
      <motion.footer 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="relative bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white py-16 overflow-hidden"
      >
        {/* Animated background elements */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Logo Section */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div 
              className="flex items-center justify-center space-x-4 mb-6 cursor-pointer group"
              onClick={() => router.push('/')}
            >
              <motion.div 
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
                className="relative h-20 w-20 drop-shadow-2xl"
              >
                <Image 
                  src="/images/BrandLogo.png" 
                  alt="Om Sai Bhojnalay Logo" 
                  fill
                  className="object-contain"
                />
              </motion.div>
              <div>
                <span className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent block group-hover:scale-105 transition-transform">
                  ओम साई भोजनालय
                </span>
                <span className="text-sm text-gray-400 font-semibold">The No.1 Mess in Chhatrapati Sambhajinagar</span>
              </div>
            </div>
            
            <p className="text-gray-300 text-lg font-medium max-w-2xl mx-auto">
              Serving delicious, homely meals with love, hygiene, and tradition
            </p>
          </motion.div>

          {/* Two Column Grid */}
          <div className="grid md:grid-cols-2 gap-12 mb-12">
            {/* Left Column - Address & Location */}
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="relative group bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-lg p-8 rounded-2xl border border-gray-700/50 shadow-2xl hover:shadow-red-500/20 transition-all"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-gradient-to-br from-red-500 to-orange-600 p-3 rounded-xl shadow-lg">
                  <MapPin className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-3xl font-extrabold bg-gradient-to-r from-white via-orange-200 to-white bg-clip-text text-transparent drop-shadow-2xl">
                  Visit Us
                </h3>
              </div>
              
              <div className="text-gray-300 space-y-2 leading-relaxed">
                <p className="font-bold text-white text-lg">HOTEL OM SAI BHOJNALAYA</p>
                <p className="text-sm">📍 Plot No 9-A, Gut No 3, Martand Nagar</p>
                <p className="text-sm">Satara Parisar, Chhatrapati Sambhajinagar</p>
                <p className="text-sm">Ward No 114 (Deolai Satara)</p>
                <p className="text-sm">Aurangabad Municipal Corporation Zone 8</p>
                <p className="text-sm font-semibold text-orange-400">Maharashtra - 431001</p>
              </div>

              <motion.a
                href="https://maps.app.goo.gl/nfgKkPkWEyC94Kqg8"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-6 inline-flex items-center space-x-2 bg-gradient-to-r from-red-600 to-orange-600 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-red-500/50 transition-all"
              >
                <MapPin className="h-5 w-5" />
                <span>Get Directions</span>
              </motion.a>
            </motion.div>

            {/* Right Column - Contact & Services */}
            <motion.div
              initial={{ x: 30, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="relative group bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-lg p-8 rounded-2xl border border-gray-700/50 shadow-2xl hover:shadow-purple-500/20 transition-all"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-xl shadow-lg">
                  <Mail className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-3xl font-extrabold bg-gradient-to-r from-white via-pink-200 to-white bg-clip-text text-transparent drop-shadow-2xl">
                  Get In Touch
                </h3>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-orange-400" />
                  <span className="text-gray-300">Contact for inquiries</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-orange-400" />
                  <a href="mailto:usha011993@gmail.com" className="text-gray-300 hover:text-white transition-colors underline">
                    usha011993@gmail.com
                  </a>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-700">
                <p className="font-bold text-white mb-3 text-lg">🍽️ Our Services</p>
                <div className="grid grid-cols-2 gap-3 text-sm text-gray-400">
                  <div className="flex items-center space-x-2">
                    <span className="text-orange-400">✓</span>
                    <span>Tiffin Service</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-orange-400">✓</span>
                    <span>Monthly Plans</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-orange-400">✓</span>
                    <span>Fresh Meals</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-orange-400">✓</span>
                    <span>Custom Packages</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom Bar - Developer Credits */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-center pt-8 border-t border-gray-800"
          >
            <div className="text-gray-400 text-sm space-y-3">
              <div className="text-white font-semibold text-base">
                © 2025 ओम साई भोजनालय. All rights reserved.
              </div>
              <div className="text-gray-500">
                Developed with <span className="text-red-500 animate-pulse">❤️</span> by MIT students
              </div>
              <div className="flex flex-wrap justify-center gap-3 text-xs pt-2">
                <span className="text-gray-400">Developer:</span>
                <a href="mailto:pramodkd023@gmail.com" className="text-orange-400 font-semibold hover:text-orange-300 transition-colors">
                  pramodkd023@gmail.com
                </a>
                <span className="text-gray-700">•</span>
                <span className="text-gray-400">2nd Developer:</span>
                <a href="mailto:mohanbirajdar41@gmail.com" className="text-orange-400 font-semibold hover:text-orange-300 transition-colors">
                  mohanbirajdar41@gmail.com
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.footer>
      </div>
    </div>
  );
}