import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout({ pageTitle, pageSubtitle, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#fcf7f8] text-obsidian-900 transition-colors duration-300 dark:bg-obsidian-950 dark:text-rose-50">
      {/* Subtle Ambient Background Gradients */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-crimson-500/10 blur-3xl dark:bg-crimson-600/15" />
        <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-rose-500/10 blur-3xl dark:bg-rose-600/10" />
      </div>

      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`relative flex min-h-screen flex-col transition-all duration-300 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-[16.5rem]'
        }`}
      >
        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl page-enter">{children}</div>
        </main>
      </div>
    </div>
  );
}
