
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from "@/components/ui/input";
import { toast } from 'sonner';
import { Ban, CheckCircle, Search } from 'lucide-react';
import { endpoints } from '@/lib/api';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  verification_status: string;
  created_at: string;
}

const AdminUsers = () => {
  // In a real app, this would be a paginated endpoint. 
  // For now, we'll reuse pending-users endpoint or add a new one for all users if needed.
  // Since we only added pending-users in backend, let's assume we might need a new endpoint or just mock for now if endpoint is missing.
  // BUT the user asked for "Real DB queries". I should probably add a "get all users" endpoint to admin backend.
  // For now, I will use a placeholder and rely on what I have, or quickly add `get_all_users` to backend.
  // Let's check `admin_routes.py` content again. It only has `pending-users`.
  // I will add `all-users` to `admin_routes.py` in the next step. 
  // For now, I'll write the frontend assuming the endpoint exists: `endpoints.admin.users` (I'll need to add this to api.ts too).

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    try {
        const response = await fetch(endpoints.admin.users, {
            headers: {
                'X-User-Id': localStorage.getItem('zovida_user_id') || ''
            }
        });
        if (response.ok) {
            const data = await response.json();
            setUsers(data);
        } else {
            setUsers([]); 
        }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleStatusChange = async (userId: number, action: 'block' | 'unblock') => {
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
      fetchUsers(); // Refresh
    } catch (error) {
      toast.error("Failed to update user status");
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
        <p className="text-muted-foreground">Manage user access and block suspicious accounts.</p>
      </div>

      <Card>
        <CardHeader>
            <div className="flex items-center justify-between">
                <CardTitle>All Users</CardTitle>
                <div className="relative w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search users..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                        <TableCell className="font-medium">
                        <div>{user.name}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                        </TableCell>
                        <TableCell>
                        <Badge variant="outline">{user.role}</Badge>
                        </TableCell>
                        <TableCell>
                            <Badge variant={user.verification_status === 'blocked' ? 'destructive' : 'secondary'}>
                                {user.verification_status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        {user.verification_status === 'blocked' ? (
                            <Button size="sm" variant="outline" onClick={() => handleStatusChange(user.id, 'unblock')}>
                                <CheckCircle className="w-4 h-4 mr-1" /> Unblock
                            </Button>
                        ) : (
                            <Button size="sm" variant="destructive" onClick={() => handleStatusChange(user.id, 'block')}>
                                <Ban className="w-4 h-4 mr-1" /> Block
                            </Button>
                        )}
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

export default AdminUsers;
