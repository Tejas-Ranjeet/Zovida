import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Bell, Moon, Shield, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@/store/userStore';
import { toast } from 'sonner';

const Settings = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useUserStore();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [loading2FA, setLoading2FA] = useState(false);

  useEffect(() => {
    // Check initial dark mode state
    const isDark = document.documentElement.classList.contains('dark');
    setIsDarkMode(isDark);
  }, []);

  const toggleDarkMode = (checked: boolean) => {
    setIsDarkMode(checked);
    if (checked) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
    toast.success('Logged out successfully');
  };

  const toggle2FA = async (checked: boolean) => {
    if (!user) return;
    setLoading2FA(true);
    try {
      await updateUser(user.id.toString(), { two_factor_enabled: checked });
      toast.success(checked ? '2FA Enabled' : '2FA Disabled');
    } catch (error) {
      toast.error('Failed to update 2FA settings');
    } finally {
      setLoading2FA(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Settings</h2>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Notifications</CardTitle>
          <CardDescription>Manage how you receive alerts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="text-muted-foreground" size={20} />
              <div className="space-y-0.5">
                <Label className="text-base">Order Updates</Label>
                <p className="text-sm text-muted-foreground">Receive updates about your medicine delivery</p>
              </div>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="text-muted-foreground" size={20} />
              <div className="space-y-0.5">
                <Label className="text-base">Promotional Emails</Label>
                <p className="text-sm text-muted-foreground">Receive offers and health tips</p>
              </div>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Appearance</CardTitle>
          <CardDescription>Customize the app look and feel</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Moon className="text-muted-foreground" size={20} />
              <div className="space-y-0.5">
                <Label className="text-base">Dark Mode</Label>
                <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
              </div>
            </div>
            <Switch checked={isDarkMode} onCheckedChange={toggleDarkMode} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Security</CardTitle>
          <CardDescription>Manage your account security</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="text-muted-foreground" size={20} />
              <div className="space-y-0.5">
                <Label className="text-base">Two-Factor Authentication</Label>
                <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch 
                checked={user?.two_factor_enabled || false} 
                onCheckedChange={toggle2FA} 
                disabled={loading2FA}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="pt-4">
        <Button variant="destructive" className="w-full gap-2" onClick={handleLogout}>
          <LogOut size={18} /> Log Out
        </Button>
      </div>
    </div>
  );
};

export default Settings;
