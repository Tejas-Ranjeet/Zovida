import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, FileText, CheckCircle, Clock, Stethoscope, Activity, ArrowLeft, TrendingUp, Video } from 'lucide-react';
import { VideoCall } from '@/components/consultation/VideoCall';
import { AIScribe } from '@/components/doctor/AIScribe';
import { SmartRxPad } from '@/components/doctor/SmartRxPad';
import { PatientTrends } from '@/components/doctor/PatientTrends';
import { AppointmentManager } from '@/components/doctor/AppointmentManager';
import { PatientList } from '@/components/doctor/PatientList';
import { SafetyReviewConsole } from '@/components/doctor/SafetyReviewConsole';

import { DoctorLogo } from '@/components/logos/DoctorLogo';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [activeConsultation, setActiveConsultation] = useState<{roomId: string, userId: string} | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Hardcoded ID for MVP demo, or get from auth context
        const id = localStorage.getItem('zovida_user_id') || '1';
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const res = await fetch(`${baseUrl}/doctor/dashboard-stats/${id}`);
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        } else {
           // Fallback to mock if API fails or no data
           setStats({
            pending_reviews: 2, // Mocked
            completed_reviews: 45,
            active_patients: 128,
            earnings: 12500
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
          <DoctorLogo size="md" />
        </div>
        <div className="flex gap-2">
           <Button variant="outline" onClick={() => setActiveTab('schedule')}>
             <Activity className="mr-2 h-4 w-4" /> Schedule
           </Button>
           <Button onClick={() => setActiveTab('rx-pad')}>
             <Stethoscope className="mr-2 h-4 w-4" /> New Consultation
           </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="schedule">Appointments</TabsTrigger>
          <TabsTrigger value="rx-pad">Smart Rx Pad</TabsTrigger>
          <TabsTrigger value="trends">Patient Trends</TabsTrigger>
          <TabsTrigger value="patients">My Patients</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <AppointmentManager />
        </TabsContent>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.active_patients}</div>
                <p className="text-xs text-muted-foreground">+2 from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.pending_reviews}</div>
                <p className="text-xs text-muted-foreground">Requires attention</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.completed_reviews}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Earnings</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{stats?.earnings}</div>
                <p className="text-xs text-muted-foreground">+12% from last month</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Recent Consultations</CardTitle>
              </CardHeader>
              <CardContent>
                {stats?.pending_reviews > 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
                      <Stethoscope className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                    </div>
                    <h3 className="text-lg font-bold">You have {stats.pending_reviews} pending reviews</h3>
                    <p className="text-muted-foreground mb-4">Start a consultation to prescribe medication.</p>
                    <Button onClick={() => setActiveTab('rx-pad')}>Open Smart Rx Pad</Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">You have no upcoming consultations today.</p>
                )}
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Mock Activity */}
                  <div className="flex items-center">
                    <div className="ml-4 space-y-1">
                      <p className="text-sm font-medium leading-none">Prescription Issued</p>
                      <p className="text-sm text-muted-foreground">To Patient #123 - 2 hours ago</p>
                    </div>
                    <div className="ml-auto font-medium">+₹500</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rx-pad" className="h-[calc(100vh-200px)]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
             <div className="lg:col-span-2 h-full">
                <SmartRxPad />
             </div>
             <div className="lg:col-span-1 h-full">
                <AIScribe />
             </div>
          </div>
        </TabsContent>

        <TabsContent value="safety">
          <SafetyReviewConsole />
        </TabsContent>

        <TabsContent value="trends">
          <PatientTrends />
        </TabsContent>

        <TabsContent value="patients">
          <PatientList />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DoctorDashboard;
