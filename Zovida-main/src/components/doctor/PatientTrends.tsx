import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Heart, TrendingUp } from "lucide-react";

// Mock data for patient vitals
const BP_DATA = [
  { date: 'Jan 1', systolic: 120, diastolic: 80 },
  { date: 'Jan 8', systolic: 122, diastolic: 82 },
  { date: 'Jan 15', systolic: 118, diastolic: 79 },
  { date: 'Jan 22', systolic: 130, diastolic: 85 },
  { date: 'Jan 29', systolic: 125, diastolic: 82 },
  { date: 'Feb 5', systolic: 121, diastolic: 80 },
];

const GLUCOSE_DATA = [
  { date: 'Jan 1', level: 95 },
  { date: 'Jan 8', level: 98 },
  { date: 'Jan 15', level: 92 },
  { date: 'Jan 22', level: 105 },
  { date: 'Jan 29', level: 100 },
  { date: 'Feb 5', level: 96 },
];

export const PatientTrends = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Blood Pressure Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Blood Pressure Trends
          </CardTitle>
          <CardDescription>Systolic vs Diastolic over time</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={BP_DATA}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[60, 160]} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend />
              <Line type="monotone" dataKey="systolic" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Systolic (mmHg)" />
              <Line type="monotone" dataKey="diastolic" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Diastolic (mmHg)" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Glucose Levels Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-500" />
            Glucose Levels
          </CardTitle>
          <CardDescription>Fasting blood sugar monitoring</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={GLUCOSE_DATA}>
              <defs>
                <linearGradient id="colorGlucose" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[60, 140]} />
              <Tooltip 
                 contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Area type="monotone" dataKey="level" stroke="#10b981" fillOpacity={1} fill="url(#colorGlucose)" name="Glucose (mg/dL)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Summary Card */}
      <Card className="md:col-span-2 bg-slate-50 dark:bg-slate-900 border-dashed">
        <CardContent className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Analysis Summary</h3>
              <p className="text-sm text-muted-foreground">Patient is stable. BP shows slight elevation on Jan 22 (Stress related?). Glucose is within normal range.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
