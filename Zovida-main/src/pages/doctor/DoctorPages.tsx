import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard, DollarSign, TrendingUp, CheckCircle } from 'lucide-react';

export const DoctorPayments = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Payments & Earnings</h1>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹4,500</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payout</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹1,200</div>
            <p className="text-xs text-muted-foreground">Scheduled for Friday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payout Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Active</div>
            <p className="text-xs text-muted-foreground">Stripe Connect Enabled</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-green-100 bg-green-50/50 dark:bg-green-900/10 dark:border-green-900">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-green-600" />
            <CardTitle className="text-green-700 dark:text-green-400">Doctor Earning Dashboard</CardTitle>
          </div>
          <CardDescription>
            Your account is fully verified to receive payments for consultations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">Stripe Account ID</p>
              <p className="text-xs text-muted-foreground">acct_1MvJkL...</p>
            </div>
            <Button variant="outline" className="border-green-200 text-green-700 hover:bg-green-100">
              Manage Payouts
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="font-medium">Consultation Fee</p>
                    <p className="text-sm text-muted-foreground">Patient #{100 + i}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">+₹500.00</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export const DoctorPatients = () => (
  <Card>
    <CardHeader><CardTitle>My Patients</CardTitle></CardHeader>
    <CardContent>List of patients will appear here.</CardContent>
  </Card>
);

export const DoctorConsultations = () => (
  <Card>
    <CardHeader><CardTitle>Consultations</CardTitle></CardHeader>
    <CardContent>Upcoming and past consultations.</CardContent>
  </Card>
);

export const DoctorSettings = () => (
  <Card>
    <CardHeader><CardTitle>Settings</CardTitle></CardHeader>
    <CardContent>Profile and notification settings.</CardContent>
  </Card>
);
