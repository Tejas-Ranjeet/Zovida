import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, Search, Filter, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const MOCK_LOGS = [
  { id: 'LOG-001', user: 'Dr. Sarah Wilson', action: 'Viewed Patient Record', resource: 'Patient #1234', timestamp: '2024-02-15 10:30 AM', status: 'Authorized', ip: '192.168.1.42' },
  { id: 'LOG-002', user: 'Pharm. John Doe', action: 'Dispensed Medication', resource: 'Order #9988', timestamp: '2024-02-15 10:45 AM', status: 'Authorized', ip: '192.168.1.55' },
  { id: 'LOG-003', user: 'Unknown', action: 'Failed Login Attempt', resource: 'Admin Portal', timestamp: '2024-02-15 11:00 AM', status: 'Suspicious', ip: '45.33.22.11' },
  { id: 'LOG-004', user: 'Admin User', action: 'Updated System Settings', resource: 'Config', timestamp: '2024-02-15 11:15 AM', status: 'Authorized', ip: '192.168.1.10' },
  { id: 'LOG-005', user: 'Dr. Sarah Wilson', action: 'Exported Data', resource: 'Patient List', timestamp: '2024-02-15 11:30 AM', status: 'Warning', ip: '192.168.1.42' },
];

export const SafetyAuditLog = () => {
  const [logs, setLogs] = useState(MOCK_LOGS);
  const [search, setSearch] = useState('');

  const filteredLogs = logs.filter(log => 
    log.user.toLowerCase().includes(search.toLowerCase()) || 
    log.action.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search logs..." 
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" /> Filter
          </Button>
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-slate-500" />
            System Access & Security Logs
          </CardTitle>
          <CardDescription>Comprehensive audit trail of all system activities.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Log ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs">{log.id}</TableCell>
                  <TableCell className="font-medium">{log.user}</TableCell>
                  <TableCell>{log.action}</TableCell>
                  <TableCell>{log.resource}</TableCell>
                  <TableCell>{log.timestamp}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{log.ip}</TableCell>
                  <TableCell>
                    <Badge variant={
                      log.status === 'Suspicious' ? 'destructive' : 
                      log.status === 'Warning' ? 'outline' : 'secondary'
                    } className={log.status === 'Warning' ? 'border-yellow-500 text-yellow-600' : ''}>
                      {log.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
