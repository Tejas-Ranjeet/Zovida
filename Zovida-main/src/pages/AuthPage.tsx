
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { ArrowLeft, Lock, Mail, User, Sparkles, ShieldCheck, Zap, Phone, Eye, EyeOff, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { endpoints } from '@/lib/api';
import { useGoogleLogin } from '@react-oauth/google';

const AuthPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('harshitarora1065@gmail.com');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('harshit123');
  const [otpCode, setOtpCode] = useState('');
  const [loginMode, setLoginMode] = useState<'password' | 'otp'>('password');
  const [otpMethod, setOtpMethod] = useState<'email' | 'phone'>('phone');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [name, setName] = useState('');
  const [activeTab, setActiveTab] = useState('login');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  const googleLogin = useGoogleLogin({
    flow: 'implicit', // Use implicit flow for popup to avoid cross-origin issues
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      try {
        console.log("Calling Google Auth Endpoint:", endpoints.auth.google);
        console.log("With Access Token:", tokenResponse.access_token);
        
        const response = await fetch(endpoints.auth.google, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ access_token: tokenResponse.access_token }),
        });
        
        console.log("Google Auth Response Status:", response.status);
        const data = await response.json();
        console.log("Google Auth Response Data:", data);
        
        if (response.ok) {
          localStorage.setItem('zovida_user_id', data.user.id);
          localStorage.setItem('zovida_user_role', data.user.role);
          localStorage.setItem('zovida_user_name', data.user.name);
          if (data.access_token) {
             localStorage.setItem('zovida_token', data.access_token);
          }
  
          toast.success(data.message || "Welcome back!", {
            description: "You have successfully signed in with Google.",
          });
          
          navigate(data.role === 'admin' ? '/admin' : 
                   data.role === 'doctor' ? '/doctor/dashboard' : 
                   data.role === 'pharmacist' ? '/pharmacy/dashboard' : 
                   '/');
        } else {
          toast.error("Google Login Failed", {
            description: data.detail || "Could not authenticate with Google.",
          });
        }
      } catch (error) {
        console.error("Google Login Error Details:", error);
        toast.error("Connection Error", {
          description: `Could not connect to server at ${endpoints.auth.google}. Check console for details.`,
        });
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      toast.error("Google Login Failed", {
        description: "Google popup was closed or failed.",
      });
    }
  });

  const handleRequestOtp = async () => {
    if (otpMethod === 'email' && !email) {
      toast.error("Email required", { description: "Please enter your email to receive an OTP." });
      return;
    }
    if (otpMethod === 'phone' && !phone) {
      toast.error("Phone required", { description: "Please enter your mobile number to receive an OTP." });
      return;
    }
    
    setIsLoading(true);
    try {
      const body = otpMethod === 'email' 
        ? { email: email.trim() } 
        : { phone: phone.trim() };

      const response = await fetch(endpoints.auth.requestOtp, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      
      const data = await response.json();
      if (response.ok) {
        setIsOtpSent(true);
        if (data.code && data.code !== "SENT") {
          setOtpCode(data.code);
          toast.success("OTP Sent!", { description: otpMethod === 'email' ? `Demo: Use code ${data.code}` : `Real-time SMS sent to ${phone} (Demo code: ${data.code})` });
        } else {
          toast.success("OTP Sent!", { description: otpMethod === 'email' ? "Check your inbox for the 6-digit code." : `Real-time SMS sent to ${phone}. Please enter the 6-digit code.` });
        }
      } else {
        toast.error("Failed to send OTP", { description: data.error || "Something went wrong." });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Connection error", {
        description: `Could not connect to server. ${(error as Error).message}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (loginMode === 'otp' && !isOtpSent) {
      handleRequestOtp();
      return;
    }

    setIsLoading(true);
    const trimmedEmail = email.trim();
    
    try {
      const url = loginMode === 'password' ? endpoints.auth.login : endpoints.auth.loginOtp;
      
      let body: any = { otp_code: otpCode };
      if (loginMode === 'password') {
        body = { email: trimmedEmail, password };
      } else {
        if (otpMethod === 'email') body.email = trimmedEmail;
        else body.phone = phone.trim();
      }

      console.log("🚀 [AUTH] Login Request:", { url, body });

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      
      const data = await response.json();
      console.log("🚀 [AUTH] Login Response:", { status: response.status, data });
      
      if (response.ok && !data.error) {
        localStorage.setItem('zovida_user_id', data.user_id.toString());
        toast.success("Welcome back!", {
          description: "You have successfully logged in.",
        });
        navigate('/');
      } else {
        toast.error("Login failed", {
          description: data.error || "Invalid credentials",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Connection error", {
        description: `Could not connect to server. ${(error as Error).message}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (password.length < 4) {
      toast.error("Signup failed", {
        description: "Password must be at least 4 characters long",
      });
      setIsLoading(false);
      return;
    }
    
    try {
      console.log("🚀 [AUTH] Signup Request:", { 
        url: endpoints.auth.register, 
        body: { email: trimmedEmail, phone: phone.trim(), password, name: trimmedName, role: 'patient' } 
      });

      const response = await fetch(endpoints.auth.register, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: trimmedEmail, 
          phone: phone.trim(),
          password, 
          name: trimmedName,
          role: 'patient' 
        }),
      });
      
      const data = await response.json();
      console.log("🚀 [AUTH] Signup Response:", { status: response.status, data });
      
      if (response.ok && !data.error) {
        toast.success("Account created!", {
          description: "Welcome to Zovida. Please sign in with your new account.",
        });
        setActiveTab('login');
      } else {
        toast.error("Signup failed", {
          description: data.error || "Could not create account",
        });
      }
    } catch (error) {
      console.error("Signup error:", error);
      toast.error("Connection error", {
        description: `Could not connect to ${endpoints.auth.register}. ${(error as Error).message}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col relative overflow-hidden pb-[env(safe-area-inset-bottom,0px)] pt-[env(safe-area-inset-top,0px)]">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-safe/10 rounded-full blur-[130px] animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,transparent_0%,white_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_0%,#020617_100%)]" />
      </div>

      <div className="absolute top-4 left-4 z-50 md:top-8 md:left-8">
        <Button 
          variant="ghost" 
          className="pl-0 hover:bg-transparent hover:text-primary" 
          onClick={() => navigate('/')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>

      <div className="flex-1 flex items-start justify-center p-4 lg:p-8 pt-20 lg:pt-24">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="hidden lg:block space-y-8"
          >
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 backdrop-blur-sm"
            >
              <Sparkles size={14} className="animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider">#1 AI-Powered Pharmacy</span>
            </motion.div>

            <h1 className="text-5xl lg:text-6xl font-black leading-[1.1] tracking-tight">
              Healthcare <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">Reimagined.</span>
            </h1>
            
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Experience the future of medication management. Instant interaction checks, real-time safety monitoring, and doorstep delivery.
            </p>

            {/* Trust Badge */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-4 pt-4"
            >
              <div className="flex -space-x-4">
                 {[1,2,3,4].map(i => (
                   <div key={i} className="w-12 h-12 rounded-full border-4 border-white dark:border-slate-950 bg-slate-200 overflow-hidden shadow-sm">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i+15}`} alt="User" className="w-full h-full object-cover" />
                   </div>
                 ))}
                 <div className="w-12 h-12 rounded-full border-4 border-white dark:border-slate-950 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-400 shadow-sm">
                    +2k
                 </div>
              </div>
              <div className="flex flex-col">
                 <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} size={16} className="fill-yellow-400 text-yellow-400" />)}
                 </div>
                 <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Trusted by 10,000+ Families</span>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 pt-8">
               <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 backdrop-blur-sm">
                  <ShieldCheck className="w-8 h-8 text-blue-500 mb-2" />
                  <h3 className="font-bold text-slate-900 dark:text-white">HIPAA Compliant</h3>
                  <p className="text-xs text-slate-500">Bank-grade security</p>
               </div>
               <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 backdrop-blur-sm">
                  <Zap className="w-8 h-8 text-amber-500 mb-2" />
                  <h3 className="font-bold text-slate-900 dark:text-white">Instant AI</h3>
                  <p className="text-xs text-slate-500">Real-time analysis</p>
               </div>
            </div>
          </motion.div>

          {/* Right Side: Auth Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md mx-auto"
          >
            <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl bg-white/90 dark:bg-slate-900/90 rounded-[2.5rem] overflow-hidden">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <CardHeader className="p-4 pb-2">
                  <TabsList className="grid w-full grid-cols-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl h-14">
                    <TabsTrigger value="login" className="rounded-xl font-bold text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm">Login</TabsTrigger>
                    <TabsTrigger value="register" className="rounded-xl font-bold text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm">Sign Up</TabsTrigger>
                  </TabsList>
                </CardHeader>
                
                <AnimatePresence mode="wait">
                  {activeTab === 'login' ? (
                    <motion.div
                      key="login"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <form onSubmit={handleLogin}>
                        <CardContent className="space-y-3 p-8 pt-4">
                          {loginMode === 'otp' && (
                            <div className="flex gap-2 mb-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                              <Button
                                type="button"
                                variant={otpMethod === 'phone' ? 'secondary' : 'ghost'}
                                className={`flex-1 rounded-lg text-xs font-bold transition-all h-8 ${otpMethod === 'phone' ? 'bg-white dark:bg-slate-700 shadow-sm' : ''}`}
                                onClick={() => { setOtpMethod('phone'); setIsOtpSent(false); }}
                              >
                                <Phone size={14} className="mr-2" /> Mobile
                              </Button>
                              <Button
                                type="button"
                                variant={otpMethod === 'email' ? 'secondary' : 'ghost'}
                                className={`flex-1 rounded-lg text-xs font-bold transition-all h-8 ${otpMethod === 'email' ? 'bg-white dark:bg-slate-700 shadow-sm' : ''}`}
                                onClick={() => { setOtpMethod('email'); setIsOtpSent(false); }}
                              >
                                <Mail size={14} className="mr-2" /> Email
                              </Button>
                            </div>
                          )}

                          <div className="space-y-1.5">
                            <Label htmlFor="identifier" className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">
                              {loginMode === 'password' || otpMethod === 'email' ? 'Email Address' : 'Mobile Number'}
                            </Label>
                            <div className="relative group">
                              {loginMode === 'password' || otpMethod === 'email' ? (
                                <>
                                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                  <Input 
                                    id="email" 
                                    placeholder="name@example.com" 
                                    type="email" 
                                    className="pl-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                    required 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={isOtpSent}
                                  />
                                </>
                              ) : (
                                <>
                                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                  <Input 
                                    id="phone" 
                                    placeholder="+1 234 567 8900" 
                                    type="tel" 
                                    className="pl-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                    required 
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    disabled={isOtpSent}
                                  />
                                </>
                              )}
                            </div>
                          </div>

                          <AnimatePresence mode="wait">
                            {loginMode === 'password' ? (
                              <motion.div 
                                key="password-input"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-1.5"
                              >
                                <div className="flex items-center justify-between ml-1">
                                  <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Password</Label>
                                </div>
                                <div className="relative group">
                                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                  <Input 
                                    id="password" 
                                    placeholder="••••••••" 
                                    type={showLoginPassword ? "text" : "password"} 
                                    className="pl-12 pr-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                    required={loginMode === 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                  />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                                  >
                                    {showLoginPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                  </Button>
                                </div>
                                <div className="flex justify-end">
                                  <Button variant="link" className="p-0 h-auto text-[10px] font-bold text-primary uppercase tracking-wider" type="button" onClick={() => navigate('/forgot-password')}>
                                    Forgot password?
                                  </Button>
                                </div>
                              </motion.div>
                            ) : (
                              <motion.div 
                                key="otp-input"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-1.5"
                              >
                                <div className="flex items-center justify-between ml-1">
                                  <Label htmlFor="otp" className="text-xs font-black uppercase tracking-widest text-muted-foreground">OTP Code</Label>
                                  {isOtpSent && (
                                    <Button 
                                      variant="link" 
                                      className="p-0 h-auto text-[10px] font-bold text-primary uppercase tracking-wider" 
                                      type="button"
                                      onClick={() => { setIsOtpSent(false); setOtpCode(''); }}
                                    >
                                      {otpMethod === 'email' ? 'Change Email?' : 'Change Phone?'}
                                    </Button>
                                  )}
                                </div>
                                <div className="relative group">
                                  <Zap className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                  <Input 
                                    id="otp" 
                                    placeholder={isOtpSent ? "Enter 6-digit code" : "Click button below to get OTP"}
                                    className="pl-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                    required={loginMode === 'otp'}
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value)}
                                    disabled={!isOtpSent}
                                    maxLength={6}
                                  />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="flex justify-center pt-0">
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="sm"
                              className="text-xs font-bold text-muted-foreground hover:text-primary rounded-xl h-8"
                              onClick={() => {
                                setLoginMode(loginMode === 'password' ? 'otp' : 'password');
                                setIsOtpSent(false);
                                setOtpCode('');
                              }}
                            >
                              {loginMode === 'password' ? "Switch to OTP Login" : "Switch to Password Login"}
                            </Button>
                          </div>
                        </CardContent>
                        <CardFooter className="p-8 pt-0 flex flex-col gap-2">
                          <Button 
                            className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-lg shadow-xl shadow-primary/20 transition-all active:scale-95 group" 
                            type="submit" 
                            disabled={isLoading}
                          >
                            {isLoading ? (
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Processing...</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span>{loginMode === 'otp' && !isOtpSent ? "Send OTP Code" : "Sign In Now"}</span>
                                <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
                              </div>
                            )}
                          </Button>

                          <div className="relative my-2">
                            <div className="absolute inset-0 flex items-center">
                              <span className="w-full border-t border-slate-200 dark:border-slate-700" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-white dark:bg-slate-900 px-2 text-muted-foreground font-bold tracking-widest">
                                Or
                              </span>
                            </div>
                          </div>

                          <Button 
                            type="button" 
                            variant="outline" 
                            className="w-full h-14 rounded-2xl font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
                            onClick={() => googleLogin()}
                            disabled={isLoading}
                          >
                            <svg className="mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
                              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
                              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
                              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
                            </svg>
                            Continue with Google
                          </Button>
                          
                          <div className="w-full pt-2 border-t border-slate-100 dark:border-slate-800">
                            <p className="text-center text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wider">Professional Access</p>
                            <div className="flex justify-center gap-2">
                              <Button variant="outline" size="sm" className="flex-1 rounded-xl text-xs h-9" asChild>
                                <Link to="/doctor/login">Doctor</Link>
                              </Button>
                              <Button variant="outline" size="sm" className="flex-1 rounded-xl text-xs h-9" asChild>
                                <Link to="/pharmacy/login">Pharmacy</Link>
                              </Button>
                              <Button variant="outline" size="sm" className="flex-1 rounded-xl text-xs h-9" asChild>
                                <Link to="/admin/login">Admin</Link>
                              </Button>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 w-full">
                            <div className="h-px bg-slate-100 dark:bg-slate-800 flex-1" />
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Secure Access</span>
                            <div className="h-px bg-slate-100 dark:bg-slate-800 flex-1" />
                          </div>
                        </CardFooter>
                      </form>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="register"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <form onSubmit={handleSignup}>
                        <CardContent className="space-y-4 p-8 pt-4">
                          <div className="space-y-2">
                            <Label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                            <div className="relative group">
                              <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                              <Input 
                                id="name" 
                                placeholder="John Doe" 
                                className="pl-12 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                required 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="signup-email" className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address</Label>
                            <div className="relative group">
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                              <Input 
                                id="signup-email" 
                                placeholder="name@example.com" 
                                type="email" 
                                className="pl-12 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                required 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="signup-phone" className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Mobile Number (Optional)</Label>
                            <div className="relative group">
                              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                              <Input 
                                id="signup-phone" 
                                placeholder="+1 234 567 8900" 
                                type="tel" 
                                className="pl-12 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="signup-password" className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Create Password</Label>
                            <div className="relative group">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                              <Input 
                                id="signup-password" 
                                placeholder="Min. 8 characters" 
                                type={showSignupPassword ? "text" : "password"} 
                                className="pl-12 pr-12 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all font-medium" 
                                required 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                                onClick={() => setShowSignupPassword(!showSignupPassword)}
                              >
                                {showSignupPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                        <CardFooter className="p-4 pt-0 flex flex-col gap-2">
                          <Button 
                            className="w-full h-14 bg-safe hover:bg-safe/90 rounded-2xl text-lg font-black shadow-xl shadow-safe/20 transition-all active:scale-95" 
                            type="submit" 
                            disabled={isLoading}
                          >
                            {isLoading ? (
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                <span>Creating Account...</span>
                              </div>
                            ) : "Create Account"}
                          </Button>

                          <div className="relative my-2">
                            <div className="absolute inset-0 flex items-center">
                              <span className="w-full border-t border-slate-200 dark:border-slate-700" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-white dark:bg-slate-900 px-2 text-muted-foreground font-bold tracking-widest">
                                Or
                              </span>
                            </div>
                          </div>

                          <Button 
                            type="button" 
                            variant="outline" 
                            className="w-full h-14 rounded-2xl font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
                            onClick={() => googleLogin()}
                            disabled={isLoading}
                          >
                            <svg className="mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
                              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
                              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
                              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
                            </svg>
                            Continue with Google
                          </Button>
                          
                          <div className="flex items-center gap-4 w-full">
                            <div className="h-px bg-slate-100 dark:bg-slate-800 flex-1" />
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Verify Email Next</span>
                            <div className="h-px bg-slate-100 dark:bg-slate-800 flex-1" />
                          </div>
                        </CardFooter>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Tabs>
            </Card>
            
            <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-8 opacity-50">
              © 2026 Zovida Healthcare AI • Privacy First
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
