import {useEffect, useMemo, useState} from 'react';
import {Outlet, useLocation} from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import {getAlertsForDomains} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {cyberApi} from '../services/api';
import type {SecurityAlert} from '../types/cyber';

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {allowedDomains} = useAuth();
  const location = useLocation();
  const [scopedAlerts, setScopedAlerts] = useState<SecurityAlert[]>(() =>
    getAlertsForDomains(allowedDomains),
  );

  useEffect(() => {
    let active = true;
    cyberApi
      .getAlerts()
      .then(({alerts}) => {
        if (active) setScopedAlerts(alerts);
      })
      .catch(() => {
        if (active) setScopedAlerts(getAlertsForDomains(allowedDomains));
      });
    return () => {
      active = false;
    };
  }, [allowedDomains, location.pathname]);

  const newAlertsCount = useMemo(
    () => scopedAlerts.filter((a) => a.status === 'New').length,
    [scopedAlerts],
  );

  return (
    <div className="bg-navy-canvas flex min-h-screen text-slate-100">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        newAlertsCount={newAlertsCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          recentAlerts={scopedAlerts}
        />
        <main className="flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
