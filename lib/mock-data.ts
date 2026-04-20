export type PickupStatus = 'not_started' | 'on_my_way' | 'arrived' | 'being_prepared' | 'picked_up' | 'exception';

export const pickupStatusConfig: Record<PickupStatus, { label: string; color: string; bgColor: string; borderColor: string }> = {
  not_started: { label: 'Not Started', color: 'text-foreground/50', bgColor: 'bg-foreground/10', borderColor: 'border-foreground/20' },
  on_my_way: { label: 'On My Way', color: 'text-blue-400', bgColor: 'bg-blue-500/20', borderColor: 'border-blue-500/30' },
  arrived: { label: 'Arrived', color: 'text-brand-warn', bgColor: 'bg-yellow-500/20', borderColor: 'border-yellow-500/30' },
  being_prepared: { label: 'Being Prepared', color: 'text-brand-accent', bgColor: 'bg-brand-accent/20', borderColor: 'border-brand-accent/30' },
  picked_up: { label: 'Picked Up', color: 'text-brand-light', bgColor: 'bg-brand/20', borderColor: 'border-brand/30' },
  exception: { label: 'Exception', color: 'text-brand-danger', bgColor: 'bg-red-500/20', borderColor: 'border-red-500/30' },
};

export const mockChildren = [
  { id: 1, name: "Emma Johnson", grade: "Grade 3", school: "Riverside Elementary", avatar: "EJ", status: 'not_started' as PickupStatus },
  { id: 2, name: "Liam Johnson", grade: "Grade 6", school: "Riverside Elementary", avatar: "LJ", status: 'not_started' as PickupStatus },
];

export const mockGuardians = [
  { id: 1, name: "Sarah Johnson", relation: "Mother", phone: "+1 (555) 012-3456", avatar: "SJ", verified: true },
  { id: 2, name: "Mark Johnson", relation: "Father", phone: "+1 (555) 098-7654", avatar: "MJ", verified: true },
  { id: 3, name: "Lisa Chen", relation: "Grandmother", phone: "+1 (555) 456-7890", avatar: "LC", verified: true },
];

export const mockNotifications = [
  { id: 1, type: "pickup" as const, message: "Emma is ready for pickup", time: "2 mins ago", read: false, date: "Today", status: 'being_prepared' as PickupStatus },
  { id: 2, type: "message" as const, message: "Ms. Rivera: 'Dismissal delayed 10 mins today'", time: "1 hr ago", read: false, date: "Today" },
  { id: 3, type: "alert" as const, message: "School lockdown drill tomorrow at 10 AM", time: "Yesterday", read: true, date: "Yesterday" },
  { id: 4, type: "pickup" as const, message: "Liam was picked up by Mark Johnson", time: "Yesterday 3:22 PM", read: true, date: "Yesterday", status: 'picked_up' as PickupStatus },
  { id: 5, type: "message" as const, message: "PTA meeting rescheduled to Friday 4 PM", time: "2 days ago", read: true, date: "Earlier" },
];

export interface QueueItem {
  id: number;
  student: string;
  grade: string;
  guardian: string;
  guardianAvatar: string;
  status: PickupStatus;
  eta?: string;
  arrivedAt?: string;
  lane_id: string | null;
  lane_name?: string;
  verificationCode: string;
  isRestricted?: boolean;
  isLate?: boolean;
  siblings?: string[];
  hasPush?: boolean;
}

export const mockQueue: QueueItem[] = [
  { id: 1, student: "Alex Park", grade: "2nd", guardian: "Carol Park", guardianAvatar: "CP", status: 'arrived', arrivedAt: "3:08 PM", lane_id: null, verificationCode: "XK92", siblings: ["Mia Park"] },
  { id: 2, student: "Mia Torres", grade: "4th", guardian: "Eduardo Torres", guardianAvatar: "ET", status: 'arrived', arrivedAt: "3:11 PM", lane_id: null, verificationCode: "BN45" },
  { id: 3, student: "Noah Williams", grade: "1st", guardian: "Dr. T. Williams", guardianAvatar: "TW", status: 'picked_up', arrivedAt: "3:14 PM", lane_id: null, verificationCode: "QR78" },
  { id: 4, student: "Sophia Lee", grade: "3rd", guardian: "James Lee", guardianAvatar: "JL", status: 'on_my_way', eta: "3 min", lane_id: null, verificationCode: "LP33" },
  { id: 5, student: "Ethan Brown", grade: "5th", guardian: "Maria Brown", guardianAvatar: "MB", status: 'on_my_way', eta: "7 min", lane_id: null, verificationCode: "WZ16" },
  { id: 6, student: "Olivia Davis", grade: "K", guardian: "Robert Davis", guardianAvatar: "RD", status: 'being_prepared', arrivedAt: "3:06 PM", lane_id: null, verificationCode: "HJ89" },
  { id: 7, student: "Aiden Kim", grade: "4th", guardian: "Sun Kim", guardianAvatar: "SK", status: 'arrived', arrivedAt: "3:12 PM", lane_id: null, verificationCode: "FT62", isLate: true },
  { id: 8, student: "Isabella Garcia", grade: "2nd", guardian: "Ana Garcia", guardianAvatar: "AG", status: 'not_started', lane_id: null, verificationCode: "MV07" },
  { id: 9, student: "Lucas Martinez", grade: "6th", guardian: "Carlos Martinez", guardianAvatar: "CM", status: 'exception', arrivedAt: "3:05 PM", lane_id: null, verificationCode: "NR51", isRestricted: true },
];

export const mockDismissalQueue = [
  { id: 1, student: "Alex Park", grade: "2nd", guardian: "Carol Park", announced: "3:08 PM", status: "announced" as const },
  { id: 2, student: "Mia Torres", grade: "4th", guardian: "Eduardo Torres", announced: "3:11 PM", status: "waiting" as const },
  { id: 3, student: "Noah Williams", grade: "1st", guardian: "Dr. T. Williams", announced: "3:14 PM", status: "released" as const },
  { id: 4, student: "Sophia Lee", grade: "3rd", guardian: "James Lee", announced: "3:15 PM", status: "announced" as const },
  { id: 5, student: "Ethan Brown", grade: "5th", guardian: "Maria Brown", announced: "3:16 PM", status: "waiting" as const },
];

export const mockActivityFeed = [
  { id: 1, icon: "check", message: "Emma was marked present", time: "8:42 AM", color: "brand" },
  { id: 2, icon: "car", message: "Pickup confirmed by Mark Johnson", time: "Yesterday 3:18 PM", color: "accent" },
  { id: 3, icon: "bell", message: "Early dismissal scheduled for Friday", time: "Monday", color: "warn" },
];

// === Onboarding Mock Data ===

export interface MockSchool {
  id: number;
  name: string;
  code: string;
  address: string;
  district: string;
}

export const mockSchools: MockSchool[] = [
  { id: 1, name: "Riverside Elementary", code: "RSE-2024", address: "1200 River Rd, Springfield", district: "Springfield USD" },
  { id: 2, name: "Oakwood Academy", code: "OAK-2024", address: "345 Oak Blvd, Oakville", district: "Oakville ISD" },
  { id: 3, name: "Sunrise Montessori", code: "SRM-2024", address: "78 Sunrise Ave, Lakewood", district: "Lakewood Unified" },
  { id: 4, name: "Lincoln Middle School", code: "LMS-2024", address: "900 Lincoln St, Greenfield", district: "Greenfield USD" },
];

export interface RosterStudent {
  id: number;
  name: string;
  grade: string;
  schoolId: number;
  avatar: string;
}

export const mockRoster: RosterStudent[] = [
  { id: 1, name: "Emma Johnson", grade: "Grade 3", schoolId: 1, avatar: "EJ" },
  { id: 2, name: "Liam Johnson", grade: "Grade 6", schoolId: 1, avatar: "LJ" },
  { id: 3, name: "Ava Chen", grade: "Grade 2", schoolId: 1, avatar: "AC" },
  { id: 4, name: "Noah Williams", grade: "Grade 1", schoolId: 1, avatar: "NW" },
  { id: 5, name: "Sophia Lee", grade: "Grade 4", schoolId: 2, avatar: "SL" },
  { id: 6, name: "Mason Park", grade: "Grade 5", schoolId: 2, avatar: "MP" },
  { id: 7, name: "Isabella Garcia", grade: "Grade K", schoolId: 3, avatar: "IG" },
  { id: 8, name: "Ethan Brown", grade: "Grade 3", schoolId: 4, avatar: "EB" },
];

// === Phase 3: Admin Portal Mock Data ===

export interface AuditLogEntry {
  id: number;
  timestamp: string;
  action: string;
  user: string;
  userRole: 'parent' | 'staff' | 'admin';
  student?: string;
  device: string;
  verificationMethod?: string;
  details?: string;
}

export const mockAuditLogs: AuditLogEntry[] = [
  { id: 1, timestamp: '2024-03-15 15:22:01', action: 'Pickup Completed', user: 'Carol Park', userRole: 'parent', student: 'Alex Park', device: 'iPhone 15', verificationMethod: 'QR Code' },
  { id: 2, timestamp: '2024-03-15 15:20:45', action: 'Student Called', user: 'Ms. Rivera', userRole: 'staff', student: 'Alex Park', device: 'iPad Pro' },
  { id: 3, timestamp: '2024-03-15 15:18:30', action: 'Parent Arrived', user: 'Carol Park', userRole: 'parent', student: 'Alex Park', device: 'iPhone 15' },
  { id: 4, timestamp: '2024-03-15 15:17:12', action: 'On My Way', user: 'Carol Park', userRole: 'parent', student: 'Alex Park', device: 'iPhone 15' },
  { id: 5, timestamp: '2024-03-15 15:16:00', action: 'Pickup Completed', user: 'Dr. T. Williams', userRole: 'parent', student: 'Noah Williams', device: 'Pixel 8', verificationMethod: 'PIN Code' },
  { id: 6, timestamp: '2024-03-15 15:14:20', action: 'Identity Verified', user: 'Mr. Thompson', userRole: 'staff', student: 'Noah Williams', device: 'iPad Pro', verificationMethod: 'Face Match' },
  { id: 7, timestamp: '2024-03-15 15:12:00', action: 'Exception Flagged', user: 'Mr. Thompson', userRole: 'staff', student: 'Lucas Martinez', device: 'iPad Pro', details: 'Unauthorized guardian attempt' },
  { id: 8, timestamp: '2024-03-15 15:10:30', action: 'Parent Arrived', user: 'Eduardo Torres', userRole: 'parent', student: 'Mia Torres', device: 'Samsung S24' },
  { id: 9, timestamp: '2024-03-15 15:08:15', action: 'Guest Pass Created', user: 'Sarah Johnson', userRole: 'parent', student: 'Emma Johnson', device: 'iPhone 14', details: 'Authorized: Lisa Chen (Grandmother)' },
  { id: 10, timestamp: '2024-03-15 15:05:00', action: 'Lane Changed', user: 'Admin', userRole: 'admin', device: 'Desktop', details: 'Lane 3 activated' },
  { id: 11, timestamp: '2024-03-15 14:58:00', action: 'Pickup Completed', user: 'Maria Brown', userRole: 'parent', student: 'Ethan Brown', device: 'iPhone 13', verificationMethod: 'QR Code' },
  { id: 12, timestamp: '2024-03-15 14:55:30', action: 'Manual Override', user: 'Ms. Rivera', userRole: 'staff', student: 'Isabella Garcia', device: 'iPad Pro', details: 'Walk-up pickup approved' },
  { id: 13, timestamp: '2024-03-15 14:50:00', action: 'Emergency Alert Sent', user: 'Admin', userRole: 'admin', device: 'Desktop', details: 'Weather advisory — early dismissal' },
  { id: 14, timestamp: '2024-03-15 14:45:00', action: 'On My Way', user: 'James Lee', userRole: 'parent', student: 'Sophia Lee', device: 'iPhone 15 Pro' },
  { id: 15, timestamp: '2024-03-15 14:40:00', action: 'Pickup Completed', user: 'Sun Kim', userRole: 'parent', student: 'Aiden Kim', device: 'Galaxy Z Fold', verificationMethod: 'PIN Code' },
  { id: 16, timestamp: '2024-03-15 14:35:00', action: 'Student Called', user: 'Ms. Rivera', userRole: 'staff', student: 'Sophia Lee', device: 'iPad Pro' },
  { id: 17, timestamp: '2024-03-15 14:30:00', action: 'Parent Arrived', user: 'Robert Davis', userRole: 'parent', student: 'Olivia Davis', device: 'Pixel 7' },
  { id: 18, timestamp: '2024-03-15 14:25:00', action: 'Role Updated', user: 'Admin', userRole: 'admin', device: 'Desktop', details: 'Ms. Rivera: staff → admin' },
  { id: 19, timestamp: '2024-03-15 14:20:00', action: 'Student Added', user: 'Admin', userRole: 'admin', student: 'New Student', device: 'Desktop', details: 'Added to Grade 2' },
  { id: 20, timestamp: '2024-03-15 14:15:00', action: 'System Start', user: 'System', userRole: 'admin', device: 'Server', details: 'Dismissal queue initialized' },
];

export interface AnalyticsData {
  avgWaitTime: number;
  peakLoadTime: string;
  totalPickupsToday: number;
  exceptionRate: number;
  staffEfficiency: number;
  hourlyPickups: { hour: string; count: number }[];
  weeklyTrend: { day: string; avgWait: number; total: number }[];
}

export const mockAnalytics: AnalyticsData = {
  avgWaitTime: 4.2,
  peakLoadTime: '3:15 PM',
  totalPickupsToday: 187,
  exceptionRate: 2.1,
  staffEfficiency: 94,
  hourlyPickups: [
    { hour: '2:30', count: 12 },
    { hour: '2:45', count: 28 },
    { hour: '3:00', count: 45 },
    { hour: '3:15', count: 52 },
    { hour: '3:30', count: 35 },
    { hour: '3:45', count: 15 },
  ],
  weeklyTrend: [
    { day: 'Mon', avgWait: 3.8, total: 192 },
    { day: 'Tue', avgWait: 4.5, total: 188 },
    { day: 'Wed', avgWait: 4.2, total: 195 },
    { day: 'Thu', avgWait: 3.6, total: 180 },
    { day: 'Fri', avgWait: 5.1, total: 165 },
  ],
};

export interface GuestPass {
  id: number;
  guestName: string;
  relation: string;
  phone: string;
  children: string[];
  expiresAt: string;
  createdAt: string;
  isActive: boolean;
}

export const mockGuestPasses: GuestPass[] = [
  { id: 1, guestName: 'Lisa Chen', relation: 'Grandmother', phone: '+1 (555) 456-7890', children: ['Emma Johnson', 'Liam Johnson'], expiresAt: '2024-03-16 15:30', createdAt: '2024-03-15 08:00', isActive: true },
  { id: 2, guestName: 'Tom Johnson', relation: 'Uncle', phone: '+1 (555) 321-9876', children: ['Emma Johnson'], expiresAt: '2024-03-15 16:00', createdAt: '2024-03-15 12:00', isActive: false },
];

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'parent' | 'staff' | 'admin';
  school: string;
  phone: string;
  linkedStudents: string[];
  hasPush: boolean;
  status: 'active' | 'pending' | 'inactive';
}

export const mockAdminUsers: AdminUser[] = [
  { id: 1, name: 'Sarah Johnson', email: 'sarah.j@email.com', role: 'parent', school: 'Riverside Elementary', phone: '+1 555-012-3456', linkedStudents: ['Emma Johnson', 'Liam Johnson'], hasPush: true, status: 'active' },
  { id: 2, name: 'Mark Johnson', email: 'mark.j@email.com', role: 'parent', school: 'Riverside Elementary', phone: '+1 555-098-7654', linkedStudents: ['Emma Johnson', 'Liam Johnson'], hasPush: true, status: 'active' },
  { id: 3, name: 'Carol Park', email: 'carol.p@email.com', role: 'parent', school: 'Riverside Elementary', phone: '+1 555-111-2222', linkedStudents: ['Alex Park', 'Mia Park'], hasPush: true, status: 'active' },
  { id: 4, name: 'Eduardo Torres', email: 'e.torres@email.com', role: 'parent', school: 'Riverside Elementary', phone: '+1 555-333-4444', linkedStudents: ['Mia Torres'], hasPush: false, status: 'active' },
  { id: 5, name: 'Ms. Rivera', email: 'rivera@school.edu', role: 'staff', school: 'Riverside Elementary', phone: '+1 555-555-6666', linkedStudents: [], hasPush: true, status: 'active' },
  { id: 6, name: 'Mr. Thompson', email: 'thompson@school.edu', role: 'staff', school: 'Riverside Elementary', phone: '+1 555-777-8888', linkedStudents: [], hasPush: true, status: 'active' },
  { id: 7, name: 'Dr. Admin', email: 'admin@school.edu', role: 'admin', school: 'Riverside Elementary', phone: '+1 555-999-0000', linkedStudents: [], hasPush: true, status: 'active' },
  { id: 8, name: 'James Lee', email: 'james.l@email.com', role: 'parent', school: 'Riverside Elementary', phone: '+1 555-222-3333', linkedStudents: ['Sophia Lee'], hasPush: true, status: 'pending' },
];

export interface LaneConfig {
  id: number;
  name: string;
  isActive: boolean;
  capacity: number;
}

export const mockLanes: LaneConfig[] = [
  { id: 1, name: 'Lane 1 — Main Entrance', isActive: true, capacity: 15 },
  { id: 2, name: 'Lane 2 — Side Gate', isActive: true, capacity: 10 },
  { id: 3, name: 'Lane 3 — Bus Loop', isActive: false, capacity: 8 },
];
