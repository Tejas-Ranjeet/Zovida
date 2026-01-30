import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Shield, ShieldCheck, ShieldAlert, MoreVertical, Check, Ban } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

// Mock Users
const USERS = [
  { id: 'USR-101', name: 'Dr. Sarah Wilson', email: 'sarah@zovida.com', role: 'Doctor', status: 'Verified', joined: '2023-11-15' },
  { id: 'USR-102', name: 'Rahul Sharma', email: 'rahul@gmail.com', role: 'Patient', status: 'Active', joined: '2024-01-20' },
  { id: 'USR-103', name: 'City Pharmacy', email: 'pharmacy@city.com', role: 'Pharmacist', status: 'Pending', joined: '2024-02-14' },
  { id: 'USR-104', name: 'Admin User', email: 'admin@zovida.com', role: 'Admin', status: 'Verified', joined: '2023-10-01' },
  { id: 'USR-105', name: 'John Doe', email: 'john.doe@email.com', role: 'Patient', status: 'Banned', joined: '2023-12-05' },
];

export const UserManagement = () => {
  const [users, setUsers] = useState(USERS);
  const [search, setSearch] = useState('');

  const handleAction = (id: string, action: 'verify' | 'ban') => {
    setUsers(prev => prev.map(u => 
      u.id === id ? { ...u, status: action === 'verify' ? 'Verified' : 'Banned' } : u
    ));
    toast.success(`User ${id} ${action === 'verify' ? 'verified' : 'banned'} successfully`);
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search users..." 
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Export CSV</Button>
          <Button>Invite User</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-600" />
            User Management
          </CardTitle>
          <CardDescription>Manage platform access and roles.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User Details</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.email}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      user.role === 'Admin' ? 'border-purple-500 text-purple-600' :
                      user.role === 'Doctor' ? 'border-blue-500 text-blue-600' :
                      user.role === 'Pharmacist' ? 'border-green-500 text-green-600' : ''
                    }>
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      user.status === 'Verified' ? 'default' : 
                      user.status === 'Active' ? 'secondary' :
                      user.status === 'Banned' ? 'destructive' : 'outline'
                    } className={user.status === 'Verified' ? 'bg-blue-600' : ''}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.joined}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        {user.status !== 'Verified' && (
                          <DropdownMenuItem onClick={() => handleAction(user.id, 'verify')}>
                            <Check className="mr-2 h-4 w-4" /> Verify Account
                          </DropdownMenuItem>
                        )}
                        {user.status !== 'Banned' && (
                          <DropdownMenuItem className="text-red-600" onClick={() => handleAction(user.id, 'ban')}>
                            <Ban className="mr-2 h-4 w-4" /> Ban User
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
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
