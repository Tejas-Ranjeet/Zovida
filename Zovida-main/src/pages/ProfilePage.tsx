import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Phone, 
  Activity, 
  Save, 
  Heart,
  ShoppingBag,
  MapPin,
  Settings as SettingsIcon,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { endpoints } from '@/lib/api';
import { calculateProfileCompletion } from '@/lib/profileCompletion';
import { Progress } from '@/components/ui/progress';
import { UserProfile } from '@/types/user';

// Component Imports
import OrderHistory from './marketplace/OrderHistory';
import SavedAddresses from '@/components/profile/SavedAddresses';
import Settings from '@/components/profile/Settings';

const ProfilePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [completion, setCompletion] = useState(0);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchProfile = async () => {
      const userId = localStorage.getItem('zovida_user_id');
      if (!userId) {
        navigate('/auth');
        return;
      }

      try {
        const response = await fetch(endpoints.users.profile(userId));
        if (response.ok) {
          const data = await response.json();
          setProfile(data);
          setCompletion(calculateProfileCompletion(data).percentage);
        } else {
          toast({
            title: "Error",
            description: "Failed to fetch profile data.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast({
          title: "Error",
          description: "Could not connect to the server.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    const userId = localStorage.getItem('zovida_user_id');

    try {
      const response = await fetch(endpoints.users.profile(userId!), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profile),
      });

      if (response.ok) {
        const updatedProfile = await response.json();
        setProfile(updatedProfile);
        setCompletion(calculateProfileCompletion(updatedProfile).percentage);
        toast({
          title: "Profile Updated",
          description: "Your information has been saved successfully.",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to update profile.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Could not connect to the server.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof UserProfile, value: any) => {
    if (profile) {
      setProfile({ ...profile, [field]: value });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const navItems = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-[calc(8rem+env(safe-area-inset-bottom,0px))] md:pb-24">
      <Header showBack title="My Profile" />

      <main className="container max-w-5xl px-4 pt-28 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left Sidebar */}
            <div className="md:col-span-4 lg:col-span-3 space-y-6">
              {/* Quick Info Card */}
              <Card className="overflow-hidden border-none shadow-lg">
                <CardContent className="pt-8 text-center bg-white dark:bg-slate-900">
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 relative ring-4 ring-white dark:ring-slate-900 shadow-sm">
                    <User size={48} className="text-primary" />
                    <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full p-1 shadow-sm">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${completion === 100 ? 'bg-green-100 text-green-600 border-green-200' : 'bg-blue-100 text-blue-600 border-blue-200'}`}>
                        {completion}%
                      </div>
                    </div>
                  </div>
                  <h2 className="text-xl font-bold truncate px-2">{profile?.name || 'User Name'}</h2>
                  <p className="text-sm text-muted-foreground mb-4 truncate px-2">{profile?.email}</p>
                  
                  <div className="px-6 pb-6">
                     <div className="flex justify-between text-[10px] mb-1 font-medium text-muted-foreground">
                       <span>Profile Strength</span>
                       <span>{completion}%</span>
                     </div>
                     <Progress value={completion} className="h-1.5" />
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50 flex justify-center gap-3">
                     <div className="flex flex-col items-center">
                       <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{profile?.blood_group || '-'}</span>
                       <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Blood</span>
                     </div>
                     <div className="w-px h-8 bg-slate-200 dark:bg-slate-700"></div>
                     <div className="flex flex-col items-center">
                       <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{profile?.age || '-'}</span>
                       <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Age</span>
                     </div>
                     <div className="w-px h-8 bg-slate-200 dark:bg-slate-700"></div>
                     <div className="flex flex-col items-center">
                       <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{profile?.weight || '-'}</span>
                       <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Weight</span>
                     </div>
                  </div>
                </CardContent>
              </Card>

              {/* Navigation Menu */}
              <Card className="border-none shadow-md">
                <CardContent className="p-2">
                  <div className="space-y-1">
                    {navItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-lg text-sm font-medium transition-all ${
                          activeTab === item.id 
                            ? 'bg-primary/10 text-primary' 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon size={18} />
                          {item.label}
                        </div>
                        {activeTab === item.id && <ChevronRight size={16} />}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button className="w-full flex items-center gap-3 p-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                      <LogOut size={18} />
                      Log Out
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Area */}
            <div className="md:col-span-8 lg:col-span-9">
              {activeTab === 'profile' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleSave} className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Personal Details</CardTitle>
                        <CardDescription>Basic information for your medical profile</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input 
                              id="name" 
                              value={profile?.name || ''} 
                              onChange={(e) => handleChange('name', e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="age">Age</Label>
                            <Input 
                              id="age" 
                              type="number"
                              value={profile?.age || ''} 
                              onChange={(e) => handleChange('age', parseInt(e.target.value))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="gender">Gender</Label>
                            <Select value={profile?.gender} onValueChange={(v) => handleChange('gender', v)}>
                              <SelectTrigger id="gender">
                                <SelectValue placeholder="Select gender" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Male">Male</SelectItem>
                                <SelectItem value="Female">Female</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                                <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="blood_group">Blood Group</Label>
                            <Select value={profile?.blood_group} onValueChange={(v) => handleChange('blood_group', v)}>
                              <SelectTrigger id="blood_group">
                                <SelectValue placeholder="Select blood group" />
                              </SelectTrigger>
                              <SelectContent>
                                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                                  <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="weight">Weight (kg)</Label>
                            <Input 
                              id="weight" 
                              type="number"
                              step="0.1"
                              value={profile?.weight || ''} 
                              onChange={(e) => handleChange('weight', parseFloat(e.target.value))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="height">Height (cm)</Label>
                            <Input 
                              id="height" 
                              type="number"
                              value={profile?.height || ''} 
                              onChange={(e) => handleChange('height', parseFloat(e.target.value))}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Medical Information</CardTitle>
                        <CardDescription>Important data for healthcare providers</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="allergies">Allergies</Label>
                          <Textarea 
                            id="allergies" 
                            placeholder="List any drug or food allergies"
                            value={profile?.allergies || ''} 
                            onChange={(e) => handleChange('allergies', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="conditions">Medical Conditions</Label>
                          <Textarea 
                            id="conditions" 
                            placeholder="e.g. Diabetes, Hypertension, Asthma"
                            value={profile?.medical_conditions || ''} 
                            onChange={(e) => handleChange('medical_conditions', e.target.value)}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Emergency Contact</CardTitle>
                        <CardDescription>Who to contact in case of an emergency</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="emergency_name">Contact Name</Label>
                            <Input 
                              id="emergency_name" 
                              value={profile?.emergency_contact_name || ''} 
                              onChange={(e) => handleChange('emergency_contact_name', e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="emergency_phone">Contact Phone</Label>
                            <Input 
                              id="emergency_phone" 
                              value={profile?.emergency_contact_phone || ''} 
                              onChange={(e) => handleChange('emergency_contact_phone', e.target.value)}
                            />
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter className="flex justify-end pt-6">
                        <Button type="submit" className="h-12 px-8 rounded-xl font-black gap-2 transition-all active:scale-95" disabled={saving}>
                          <Save size={20} />
                          {saving ? "Saving..." : "Save Profile"}
                        </Button>
                      </CardFooter>
                    </Card>
                  </form>
                </motion.div>
              )}

              {activeTab === 'orders' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <OrderHistory embedded />
                </motion.div>
              )}

              {activeTab === 'addresses' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <SavedAddresses />
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Settings />
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default ProfilePage;
