
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from 'sonner';
import { Check, X, Building2, Stethoscope } from 'lucide-react';
import { endpoints } from '@/lib/api';

interface PendingUser {
  id: number;
  name: string;
  email: string;
  role: string;
  license_number: string;
  specialty?: string;
  address?: string;
  verification_status: string;
}

const AdminApprovals = () => {
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingUsers = async () => {
    try {
      const response = await fetch(endpoints.admin.pendingUsers, {
        headers: {
            'X-User-Id': localStorage.getItem('zovida_user_id') || ''
        }
      });
      if (!response.ok) throw new Error('Failed to fetch pending users');
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      toast.error('Failed to load pending approvals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const handleVerify = async (userId: number, action: 'approve' | 'reject') => {
    try {
      const response = await fetch(endpoints.admin.verifyUser, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'X-User-Id': localStorage.getItem('zovida_user_id') || ''
        },
        body: JSON.stringify({ user_id: userId, action })
      });
      
      if (!response.ok) throw new Error('Action failed');
      
      toast.success(`User ${action}ed successfully`);
      setUsers(users.filter(u => u.id !== userId));
    } catch (error) {
      toast.error("Failed to update user status");
    }
  };

  const doctors = users.filter(u => u.role === 'doctor');
  const pharmacists = users.filter(u => u.role === 'pharmacist');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Approvals</h2>
        <p className="text-muted-foreground">Verify pending doctor and pharmacy accounts.</p>
      </div>

      <Tabs defaultValue="doctors" className="space-y-4">
        <TabsList>
          <TabsTrigger value="doctors" className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4" />
            Doctors ({doctors.length})
          </TabsTrigger>
          <TabsTrigger value="pharmacies" className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Pharmacies ({pharmacists.length})
          </TabsTrigger>
        </TabsList>

        {['doctors', 'pharmacies'].map((type) => (
          <TabsContent key={type} value={type}>
            <Card>
              <CardHeader>
                <CardTitle>{type === 'doctors' ? 'Pending Doctor Verifications' : 'Pending Pharmacy Verifications'}</CardTitle>
                <CardDescription>
                    Review license information before approving access.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {(type === 'doctors' ? doctors : pharmacists).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No pending {type === 'doctors' ? 'doctors' : 'pharmacies'} to review.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>License #</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(type === 'doctors' ? doctors : pharmacists).map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">
                            <div>{user.name}</div>
                            <div className="text-xs text-muted-foreground">{user.email}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                                {user.license_number}
                            </Badge>
                          </TableCell>
                          <TableCell>
                              <div className="text-sm truncate max-w-[200px]">{user.address}</div>
                          </TableCell>
                          <TableCell>
                             {user.specialty && <Badge variant="secondary">{user.specialty}</Badge>}
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleVerify(user.id, 'approve')}>
                              <Check className="w-4 h-4 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleVerify(user.id, 'reject')}>
                              <X className="w-4 h-4 mr-1" /> Reject
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default AdminApprovals;
