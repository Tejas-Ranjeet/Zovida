import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  CreditCard, 
  Settings, 
  LogOut, 
  Menu,
  X,
  Stethoscope,
  Pill
} from 'lucide-react';

interface SidebarItem {
  name: string;
  path: string;
  icon: any;
}

const DashboardLayout = ({ role }: { role: 'doctor' | 'pharmacist' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const doctorLinks: SidebarItem[] = [
    { name: 'Overview', path: '/doctor/dashboard', icon: LayoutDashboard },
    { name: 'Patients', path: '/doctor/patients', icon: Users },
    { name: 'Consultations', path: '/doctor/consultations', icon: FileText },
    { name: 'Payments', path: '/doctor/payments', icon: CreditCard },
    { name: 'Settings', path: '/doctor/settings', icon: Settings },
  ];

  const pharmacistLinks: SidebarItem[] = [
    { name: 'Overview', path: '/pharmacy/dashboard', icon: LayoutDashboard },
    { name: 'Refill Requests', path: '/pharmacy/requests', icon: Pill },
    { name: 'Payments', path: '/pharmacy/payments', icon: CreditCard },
    { name: 'Settings', path: '/pharmacy/settings', icon: Settings },
  ];

  const links = role === 'doctor' ? doctorLinks : pharmacistLinks;

  const handleLogout = () => {
    localStorage.removeItem('zovida_user_id');
    localStorage.removeItem('zovida_role');
    navigate(`/${role === 'doctor' ? 'doctor' : 'pharmacy'}/login`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0
      `}>
        <div className="h-full flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
            <Link to="/" className="flex items-center gap-2 font-black text-xl tracking-tighter text-slate-900 dark:text-white">
              {role === 'doctor' ? <Stethoscope className="text-primary" /> : <Pill className="text-green-600" />}
              <span>Zovida {role === 'doctor' ? 'MD' : 'Rx'}</span>
            </Link>
            <button onClick={() => setIsOpen(false)} className="md:hidden ml-auto">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm
                    ${isActive 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }
                  `}
                >
                  <Icon size={18} />
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <Button variant="ghost" className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={handleLogout}>
              <LogOut size={18} />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="h-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center px-6 justify-between">
          <button onClick={() => setIsOpen(true)} className="md:hidden">
            <Menu size={24} />
          </button>
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                {role === 'doctor' ? 'DR' : 'RX'}
              </div>
              <span className="text-sm font-medium hidden sm:block">
                {role === 'doctor' ? 'Dr. Smith' : 'Pharmacist Jane'}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
