import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, Clock, User, Video, MapPin, Check, X } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';

// Mock Appointments
const APPOINTMENTS = [
  { id: '1', patient: 'Rahul Sharma', time: '09:00 AM', type: 'Video Call', status: 'Upcoming', reason: 'Follow-up' },
  { id: '2', patient: 'Priya Singh', time: '10:30 AM', type: 'In-Person', status: 'Upcoming', reason: 'General Checkup' },
  { id: '3', patient: 'Amit Patel', time: '11:15 AM', type: 'Video Call', status: 'Confirmed', reason: 'Report Review' },
  { id: '4', patient: 'Sneha Gupta', time: '02:00 PM', type: 'In-Person', status: 'Pending', reason: 'Fever' },
];

export const AppointmentManager = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [appointments, setAppointments] = useState(APPOINTMENTS);

  const handleAction = (id: string, action: 'confirm' | 'cancel') => {
    setAppointments(prev => prev.map(apt => 
      apt.id === id ? { ...apt, status: action === 'confirm' ? 'Confirmed' : 'Cancelled' } : apt
    ));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
      {/* Calendar Sidebar */}
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle>Calendar</CardTitle>
          <CardDescription>Select a date to view schedule</CardDescription>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border shadow-sm"
          />
        </CardContent>
      </Card>

      {/* Appointment List */}
      <Card className="md:col-span-2 overflow-hidden flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            Schedule for {date?.toLocaleDateString()}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto pr-2">
          <div className="space-y-4">
            {appointments.map((apt) => (
              <div key={apt.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-slate-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{apt.patient}</h4>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {apt.time}
                      </span>
                      <span className="flex items-center gap-1">
                        {apt.type === 'Video Call' ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                        {apt.type}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Badge variant={
                    apt.status === 'Confirmed' ? 'default' : 
                    apt.status === 'Cancelled' ? 'destructive' : 'outline'
                  }>
                    {apt.status}
                  </Badge>
                  
                  {apt.status === 'Pending' && (
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50" onClick={() => handleAction(apt.id, 'confirm')}>
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleAction(apt.id, 'cancel')}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {appointments.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No appointments scheduled for this day.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
