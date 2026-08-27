import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, logout } from '../utils/auth';
import {
  AppShell, Text, ActionIcon, Avatar, Menu, Badge, ScrollArea,
  Stack, Box, Group, Divider, ThemeIcon, UnstyledButton, Paper
} from '@mantine/core';
import {
  IconMenu2, IconLogout, IconHome, IconUser, IconCalendar, IconAward,
  IconCheckbox, IconClipboardList, IconFileUpload, IconAlertCircle,
  IconDownload, IconClipboardCheck, IconChartBar, IconFileText,
  IconBuilding, IconBook, IconUsers, IconSchool, IconChevronLeft, IconChevronRight,
  IconSettings, IconCalendarEvent, IconBell, IconCoin, IconMessage, IconX, IconSearch
} from '@tabler/icons-react';
import HelpCenter from './HelpCenter';
import ThemeSwitcher from './ThemeSwitcher';
import GlobalSearch from './GlobalSearch';

const NAV_ITEMS = {
  STUDENT: [
    // ── Main Navigation (matching etlab sidebar) ──
    { to: '/student/dashboard', icon: IconHome, label: 'Dashboard' },
    { to: '/student/attendance', icon: IconCheckbox, label: 'Attendance' },
    { to: '/student/exams', icon: IconAward, label: 'Results' },
    { to: '/student/timetable', icon: IconCalendar, label: 'TimeTable' },
    { to: '/student/assignments', icon: IconClipboardList, label: 'Assignments' },
    { to: '/student/materials', icon: IconDownload, label: 'Materials' },
    { to: '/student/user-manual', icon: IconBook, label: 'User Manual' },
    // ── Secondary Navigation ──
    { to: '/student/profile', icon: IconUser, label: 'My Profile' },
    { to: '/student/homework', icon: IconClipboardList, label: 'Homeworks' },
    { to: '/student/downloads', icon: IconDownload, label: 'Downloads' },
    { to: '/student/subjects', icon: IconBook, label: 'Subjects' },
    { to: '/student/full-timetable', icon: IconCalendar, label: 'Full Timetable' },
    { to: '/student/registration', icon: IconClipboardList, label: 'Course Registration' },
    { to: '/student/semester-registration', icon: IconClipboardList, label: 'Semester Registration' },
    { to: '/student/certificates', icon: IconFileUpload, label: 'Certificates' },
    { to: '/student/circulars', icon: IconBell, label: 'Circulars' },
    { to: '/student/leave', icon: IconClipboardCheck, label: 'Leave Request' },
    { to: '/student/gate-pass', icon: IconClipboardCheck, label: 'Gate Pass' },
    { to: '/student/grievance', icon: IconAlertCircle, label: 'Grievance' },
    { to: '/student/placements', icon: IconChartBar, label: 'Placements' },
    { to: '/student/fees', icon: IconCoin, label: 'Accounts' },
    { to: '/student/laboratory', icon: IconSettings, label: 'Laboratory' },
    { to: '/student/module-test', icon: IconFileText, label: 'Module Test' },
    { to: '/student/weekly-test', icon: IconFileText, label: 'Weekly Test' },
    { to: '/student/question-bank', icon: IconBook, label: 'Question Bank' },
    { to: '/student/online-class', icon: IconCalendarEvent, label: 'Online Classes' },
    { to: '/student/video-lectures', icon: IconCalendarEvent, label: 'Video Lectures' },
    { to: '/student/tutorials', icon: IconClipboardList, label: 'Tutorials' },
    { to: '/student/college-clubs', icon: IconUsers, label: 'My Clubs' },
    { to: '/student/college-calendar', icon: IconCalendarEvent, label: 'College Calendar' },
    { to: '/student/my-projects', icon: IconClipboardCheck, label: 'Projects' },
    { to: '/student/program-outcomes', icon: IconBook, label: 'Program Outcomes' },
    { to: '/student/remarks', icon: IconAlertCircle, label: 'Remarks' },
    { to: '/student/survey', icon: IconBell, label: 'Survey' },
    { to: '/student/transport', icon: IconClipboardCheck, label: 'Transport' },
    { to: '/student/live', icon: IconCalendar, label: 'Live TV' },
    { to: '/student/messages', icon: IconMessage, label: 'Messages' },
    { to: '/student/change-password', icon: IconSettings, label: 'Change Password' },
    { to: '/student/ktu-announcements', icon: IconMessage, label: 'KTU Announcements' },
  ],
  PARENT: [
    { to: '/parent/dashboard', icon: IconHome, label: 'Dashboard' },
    { to: '/parent/attendance', icon: IconCheckbox, label: 'Attendance' },
    { to: '/parent/marks', icon: IconAward, label: 'Marks' },
    { to: '/parent/timetable', icon: IconCalendar, label: 'Timetable' },
  ],
  FACULTY: [
    { to: '/faculty/dashboard', icon: IconHome, label: 'Dashboard' },
    { to: '/faculty/attendance', icon: IconClipboardCheck, label: 'Mark Attendance' },
    { to: '/faculty/marks', icon: IconChartBar, label: 'Marks Entry' },
    { to: '/faculty/timetable', icon: IconCalendar, label: 'My Timetable' },
    { to: '/faculty/course-diary', icon: IconFileText, label: 'Course Diary' },
  ],
  ADMIN: [
    { to: '/admin/dashboard', icon: IconHome, label: 'Dashboard' },
    { to: '/admin/users', icon: IconUsers, label: 'User Management' },
    { to: '/admin/departments', icon: IconBuilding, label: 'Departments' },
    { to: '/admin/batches', icon: IconClipboardCheck, label: 'Batches' },
    { to: '/admin/courses', icon: IconBook, label: 'Courses' },
    { to: '/admin/students', icon: IconSchool, label: 'Students' },
    { to: '/admin/fees', icon: IconCoin, label: 'Fee Management' },
    { to: '/admin/exams', icon: IconCalendarEvent, label: 'Exams' },
    { to: '/admin/notices', icon: IconBell, label: 'Notice Board' },
  ],
};

const ROLE_COLORS = { STUDENT: 'blue', FACULTY: 'teal', ADMIN: 'orange', PARENT: 'violet' };
const ROLE_LABELS = { STUDENT: 'Student', FACULTY: 'Faculty', ADMIN: 'Admin', PARENT: 'Parent' };

// Breakpoint for mobile sidebar
const MOBILE_BREAKPOINT = 768;

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile;
}

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser() || { name: 'User', role: 'STUDENT' };
  const role = user.role || 'STUDENT';
  const navItems = NAV_ITEMS[role] || NAV_ITEMS.STUDENT;
  const isMobile = useIsMobile();
  const navbarWidth = collapsed ? 64 : 250;

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close mobile sidebar on escape key + keyboard navigation for sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape closes mobile sidebar
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
        return;
      }

      // Arrow key navigation for sidebar items
      const sidebarLinks = document.querySelectorAll('.sidebar-nav-item');
      if (!sidebarLinks.length) return;

      const focused = document.activeElement;
      const currentIndex = Array.from(sidebarLinks).indexOf(focused);

      if (e.key === 'ArrowDown' || (e.key === 'j' && e.altKey)) {
        e.preventDefault();
        const next = currentIndex < sidebarLinks.length - 1 ? currentIndex + 1 : 0;
        sidebarLinks[next]?.focus();
      } else if (e.key === 'ArrowUp' || (e.key === 'k' && e.altKey)) {
        e.preventDefault();
        const prev = currentIndex > 0 ? currentIndex - 1 : sidebarLinks.length - 1;
        sidebarLinks[prev]?.focus();
      } else if (e.key === 'Enter' && focused?.classList.contains('sidebar-nav-item')) {
        // Let the Link handle navigation
      }

      // Ctrl+K to open global search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
        return;
      }

      // Ctrl+Shift+M to toggle mobile sidebar
      if (e.ctrlKey && e.shiftKey && e.key === 'M') {
        e.preventDefault();
        setMobileOpen(prev => !prev);
      }

      // Ctrl+B to collapse/expand sidebar
      if (e.ctrlKey && e.key === 'b' && !e.shiftKey) {
        e.preventDefault();
        setCollapsed(prev => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, searchOpen]);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (mobileOpen && isMobile) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen, isMobile]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (role === 'FACULTY') return '/faculty/dashboard';
    if (role === 'ADMIN') return '/admin/dashboard';
    if (role === 'PARENT') return '/parent/dashboard';
    return '/student/dashboard';
  };

  const SidebarContent = ({ isCollapsed, onNavClick }) => (
    <>
      {/* User info section */}
      {!isCollapsed && (
        <Box p="md" style={{ backgroundColor: '#1a242a', borderBottom: '1px solid #2c3e42' }}>
          <Group spacing="sm">
            <Avatar size={36} radius="xl" color={ROLE_COLORS[role]}>{user.name?.charAt(0)}</Avatar>
            <div style={{ overflow: 'hidden' }}>
              <Text size="sm" fw={600} color="white" truncate>{user.name}</Text>
              <Text size="xs" style={{ color: '#6d7a80' }} truncate>{ROLE_LABELS[role]}</Text>
            </div>
          </Group>
        </Box>
      )}

      <ScrollArea h={isMobile ? 'calc(100vh - 120px)' : 'calc(100vh - 140px)'}>
        <Stack spacing={0} pt={8}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="sidebar-nav-item"
                tabIndex={0}
                role="menuitem"
                aria-label={item.label}
                style={{ textDecoration: 'none', outline: 'none' }}
                onClick={onNavClick}
                onFocus={(e) => { e.currentTarget.style.backgroundColor = '#1e282c'; }}
                onBlur={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Group
                  px={isCollapsed ? 'xs' : 'md'}
                  py={10}
                  spacing="sm"
                  style={{
                    backgroundColor: isActive ? '#1e282c' : 'transparent',
                    borderLeft: isActive ? '3px solid #3c8dbc' : '3px solid transparent',
                    transition: 'all 0.15s',
                    cursor: 'pointer',
                  }}
                >
                  <ThemeIcon variant="subtle" color="gray" size={28} radius={0} style={{ backgroundColor: 'transparent' }}>
                    <Icon size={18} color={isActive ? '#fff' : '#b8c7ce'} />
                  </ThemeIcon>
                  {!isCollapsed && (
                    <Text size="sm" fw={isActive ? 600 : 400} color={isActive ? '#fff' : '#b8c7ce'} truncate>
                      {item.label}
                    </Text>
                  )}
                </Group>
              </Link>
            );
          })}
        </Stack>

        <Divider my="md" style={{ borderColor: '#2c3e42' }} />

        {/* Sidebar Sign Out Button */}
        <Stack spacing={0}>
          <Box
            px={isCollapsed ? 'xs' : 'md'}
            py={10}
            style={{ cursor: 'pointer', transition: 'all 0.15s' }}
            onClick={handleLogout}
          >
            <Group spacing="sm">
              <ThemeIcon variant="subtle" color="red" size={28} radius={0} style={{ backgroundColor: 'transparent' }}>
                <IconLogout size={18} color="#b8c7ce" />
              </ThemeIcon>
              {!isCollapsed && (
                <Text size="sm" color="#b8c7ce">Sign Out</Text>
              )}
            </Group>
          </Box>
        </Stack>

        <Divider my="md" style={{ borderColor: '#2c3e42' }} />

        {!isCollapsed && (
          <Box px="md" pb="md">
            <Text size="xs" style={{ color: '#4b5d67' }}>ETLab ERP v1.0</Text>
            <Text size={9} style={{ color: '#3a4a52' }}>Powered by Etuwa Concepts</Text>
          </Box>
        )}
      </ScrollArea>

      {!isMobile && (
        <Box
          p="xs"
          style={{ borderTop: '1px solid #1a242a', textAlign: 'center', cursor: 'pointer' }}
          onClick={() => setCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <IconChevronRight size={16} color="#4b5d67" /> : <IconChevronLeft size={16} color="#4b5d67" />}
        </Box>
      )}
    </>
  );

  return (
    <>
      {/* ─── MOBILE OVERLAY ─── */}
      {isMobile && mobileOpen && (
        <Box
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 9998,
            transition: 'opacity 0.3s',
          }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ─── MOBILE SIDEBAR ─── */}
      {isMobile && (
        <Box
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: 260,
            height: '100%',
            backgroundColor: '#222d32',
            zIndex: 9999,
            transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 0.3s ease',
            overflow: 'hidden',
          }}
        >
          <SidebarContent isCollapsed={false} onNavClick={() => setMobileOpen(false)} />
        </Box>
      )}

      <AppShell
        navbar={!isMobile ? { width: navbarWidth, breakpoint: 'sm', collapsed: { mobile: false } } : undefined}
        header={{ height: 50 }}
        padding={0}
        style={{ minHeight: '100vh' }}
      >
        {/* ─── HEADER ─── */}
        <AppShell.Header className="etlab-topbar" style={{ background: 'linear-gradient(#3b3b3b, #1d1d1d)', border: 'none', zIndex: 100 }}>
          <Group h="100%" px="md" justify="space-between">
            <Group spacing="sm">
              {/* Mobile hamburger */}
              {isMobile ? (
                <ActionIcon variant="subtle" color="white" onClick={() => setMobileOpen(true)} size="lg">
                  <IconMenu2 size={20} />
                </ActionIcon>
              ) : (
                <ActionIcon variant="subtle" color="white" onClick={() => setCollapsed(!collapsed)} size="lg">
                  <IconMenu2 size={20} />
                </ActionIcon>
              )}
              <Link to={getDashboardLink()} style={{ textDecoration: 'none' }}>
                <Group spacing={8}>
                  <div className="etlab-logo-mark" style={{
                    width: 42, height: 34, borderRadius: 0,
                    background: 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontSize: 16, fontWeight: 'bold',
                  }}>◔</div>
                  <div>
                    <Text fw={400} size="xl" color="white" style={{ letterSpacing: '1px', lineHeight: 1.1 }}>
                      <span style={{ color: '#44b6dd' }}>et</span>lab
                    </Text>
                    <Text size={9} color="white" opacity={0.7} style={{ lineHeight: 1 }} visibleFrom="sm">
                      Govt. Engineering College, Sreekrishnapuram
                    </Text>
                  </div>
                </Group>
              </Link>
            </Group>

            <Group spacing={isMobile ? 'xs' : 'md'}>
              {/* Search button */}
              <ActionIcon variant="subtle" color="white" size="lg" onClick={() => setSearchOpen(true)} title="Search (Ctrl+K)">
                <IconSearch size={20} />
              </ActionIcon>

              {/* Messages dropdown */}
              <Menu shadow="md" width={200} position="bottom-end" trigger="click">
                <Menu.Target>
                  <ActionIcon variant="subtle" color="white" size="lg">
                    <IconMessage size={20} />
                  </ActionIcon>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>Messages</Menu.Label>
                  <Menu.Item icon={<IconMessage size={14} />} onClick={() => navigate('/student/messages')}>Inbox</Menu.Item>
                  <Menu.Item icon={<IconFileUpload size={14} />} onClick={() => navigate('/student/messages')}>Sent Items</Menu.Item>
                </Menu.Dropdown>
              </Menu>

              {/* Notification bell */}
              {/* Theme switcher */}
              <ThemeSwitcher />

              {/* Notification bell */}
              <ActionIcon variant="subtle" color="white" size="lg">
                <IconBell size={20} />
              </ActionIcon>

              {/* User menu */}
              <Menu shadow="md" width={220} position="bottom-end" trigger="click">
                <Menu.Target>
                  <UnstyledButton>
                    <Group spacing="sm" style={{ cursor: 'pointer' }}>
                      <Badge size="xs" variant="filled" color={ROLE_COLORS[role]} style={{ color: 'white' }} visibleFrom="sm">
                        {ROLE_LABELS[role]}
                      </Badge>
                      <Avatar size={32} radius="xl" color={ROLE_COLORS[role]}>
                        {user.name?.charAt(0) || 'U'}
                      </Avatar>
                      <Text size="sm" color="white" fw={500} visibleFrom="md">
                        {user.name}
                      </Text>
                    </Group>
                  </UnstyledButton>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>
                    <Group spacing="sm">
                      <Avatar size={28} radius="xl" color={ROLE_COLORS[role]}>{user.name?.charAt(0)}</Avatar>
                      <div>
                        <Text size="sm" fw={600}>{user.name}</Text>
                        <Text size="xs" color="dimmed">{user.email}</Text>
                      </div>
                    </Group>
                  </Menu.Label>
                  <Menu.Divider />
                  <Menu.Item icon={<IconUser size={14} />} onClick={() => navigate(role === 'STUDENT' ? '/student/profile' : getDashboardLink())}>
                    My Profile
                  </Menu.Item>
                  <Menu.Item icon={<IconSettings size={14} />} onClick={() => navigate('/student/change-password')}>
                    Change Password
                  </Menu.Item>
                  <Menu.Divider />
                  <Menu.Item
                    icon={<IconLogout size={14} />}
                    color="red"
                    onClick={handleLogout}
                    fw={600}
                  >
                    Sign Out
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            </Group>
          </Group>
        </AppShell.Header>

        {/* ─── DESKTOP SIDEBAR ─── */}
        {!isMobile && (
          <AppShell.Navbar
            p={0}
            className="etlab-sidebar"
            style={{ backgroundColor: '#444', borderRight: 'none', overflow: 'hidden', transition: 'width 200ms ease' }}
          >
            <SidebarContent isCollapsed={collapsed} />
          </AppShell.Navbar>
        )}

        {/* ─── MAIN CONTENT ─── */}
        <AppShell.Main className="etlab-main" style={{ backgroundColor: '#ededed', overflow: 'auto' }}>
          <Box className="etlab-breadcrumb">
            <IconHome size={15} color="#888" />
            <Text size="xs" color="#666">Home</Text>
            <IconChevronRight size={14} color="#aaa" />
            <Text size="xs" fw={700} color="#333">
              {navItems.find((item) => item.to === location.pathname)?.label || 'Dashboard'}
            </Text>
          </Box>
          {children}
        </AppShell.Main>
      </AppShell>
      <HelpCenter />
      <GlobalSearch opened={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
