import type React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  Users,
  UploadCloud,
  FileCheck,
  FileSpreadsheet,
  ShieldAlert,
  UserPlus,
  BookOpen,
  Share2,
} from 'lucide-react';

export interface NavItem {
  label: string;
  short: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  show: boolean;
}

// Single source of truth for the sidebar and the mobile tab bar.
// Visibility rules are unchanged from the original Sidebar.
export function getNavItems(userRole: string, permissions: string[]): NavItem[] {
  const isPermitted = (permCode: string) => permissions.includes(permCode);

  return [
    { label: 'Overview', short: 'Home', href: '/dashboard', icon: LayoutDashboard, show: isPermitted('dashboard:view') },
    { label: 'User management', short: 'Users', href: '/dashboard/admin/users', icon: UserPlus, show: isPermitted('users:manage') },
    { label: 'Audit logs', short: 'Audit', href: '/dashboard/admin/audit-logs', icon: ShieldAlert, show: isPermitted('audit:view') },
    { label: 'People directory', short: 'People', href: '/dashboard/directory', icon: BookOpen, show: isPermitted('directory:view') && userRole === 'ADMIN' },
    { label: 'Register event', short: 'Register', href: '/dashboard/events/new', icon: PlusCircle, show: isPermitted('events:create') },
    { label: 'Team assignments', short: 'Team', href: '/dashboard/assignments', icon: Users, show: isPermitted('assignments:manage') },
    { label: 'Upload media', short: 'Uploads', href: '/dashboard/uploads', icon: UploadCloud, show: isPermitted('media:upload') },
    { label: 'Approvals', short: 'Approvals', href: '/dashboard/approvals', icon: FileCheck, show: isPermitted('approvals:view') },
    { label: 'Social media desk', short: 'Social', href: '/dashboard/social-media', icon: Share2, show: isPermitted('social:manage') },
    { label: 'Reports', short: 'Reports', href: '/dashboard/reports', icon: FileSpreadsheet, show: isPermitted('reports:generate') && userRole !== 'ADMIN' },
    { label: 'Calendar', short: 'Calendar', href: '/dashboard/calendar', icon: CalendarDays, show: isPermitted('calendar:view') },
  ];
}
