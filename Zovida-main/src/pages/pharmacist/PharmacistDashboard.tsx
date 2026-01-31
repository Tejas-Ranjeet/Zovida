import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, CheckCircle, Clock, Activity, ListTodo, ArrowLeft } from 'lucide-react';
import { VerificationConsole } from '@/components/pharmacist/VerificationConsole';
import { InventoryManager } from '@/components/pharmacist/InventoryManager';
import { InventoryHeatmap } from '@/components/pharmacist/InventoryHeatmap';
import { DeliveryDispatcher } from '@/components/pharmacist/DeliveryDispatcher';
import { PharmacyLogo } from '@/components/logos/PharmacyLogo';

import { endpoints } from '@/lib/api';

const PharmacistDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Hardcoded ID for MVP demo (e.g., ID 6 is a pharmacist from seed)
        const id = localStorage.getItem('zovida_user_id') || '6'; 
        const res = await fetch(endpoints.pharmacist.dashboardStats(id));
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        } else {
          setStats({
            pending_refills: 3, // Mocked for UI
            processed_today: 12,
            flagged_interactions: 1
          });
        }
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <PharmacyLogo size="md" />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Activity className="mr-2 h-4 w-4" /> System Status
          </Button>
          <Button className="bg-green-600 hover:bg-green-700" onClick={() => setActiveTab('verify')}>
            <ListTodo className="mr-2 h-4 w-4" /> Process Queue
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="verify" className="relative">
            Verification Console
            <span className="ml-2 flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
          </TabsTrigger>
          <TabsTrigger value="dispatch">Dispatch</TabsTrigger>
          {/* Fixed syntax error */}
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Refills</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.pending_refills}</div>
                <p className="text-xs text-muted-foreground">Requires action</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Processed Today</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.processed_today}</div>
                <p className="text-xs text-muted-foreground">Orders completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Flagged Interactions</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-500">{stats?.flagged_interactions}</div>
                <p className="text-xs text-muted-foreground">Safety alerts</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Recent Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {stats?.pending_refills > 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
                      <ListTodo className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                    </div>
                    <h3 className="text-lg font-bold">You have {stats.pending_refills} pending requests</h3>
                    <p className="text-muted-foreground mb-4">Review prescriptions and approve orders.</p>
                    <Button onClick={() => setActiveTab('verify')}>Go to Verification Console</Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No new requests in the last hour.</p>
                )}
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Safety Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-900">
                    <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-red-800 dark:text-red-200">Interaction Detected</p>
                      <p className="text-xs text-red-600 dark:text-red-300">Aspirin + Warfarin (Patient #123)</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="verify" className="space-y-4">
          <VerificationConsole />
        </TabsContent>

        <TabsContent value="dispatch" className="space-y-4">
          <DeliveryDispatcher />
        </TabsContent>
        
        <TabsContent value="inventory" className="space-y-4">
          <InventoryHeatmap />
          <InventoryManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PharmacistDashboard;
