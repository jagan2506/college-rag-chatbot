import React from 'react';
import { useCustomCursor } from '../../hooks/useCustomCursor';
import { CustomCursor } from '../Animation/CustomCursor';
import { LandingNavbar } from './LandingNavbar';
import { HeroSection } from './HeroSection';
import { StatsCounter } from './StatsCounter';
import { RolePortalDashboard } from './RolePortalDashboard';
import { FeaturesSection } from './FeaturesSection';
import { ChatPreviewSection } from './ChatPreviewSection';
import { StickyMobileCTA } from './StickyMobileCTA';
import { LandingFooter } from './LandingFooter';

export function LandingPage({
  onLaunchApp,
  onLaunchStudent,
  onLaunchAdmin,
  onOpenAuth,
  onOpenAuthWithRole,
  onAdminClick
}) {
  const {
    isEnabled,
    cursorRef,
    ringRef,
    cursorState,
    particles,
    setCursorType,
    resetCursor,
  } = useCustomCursor();

  const handleExplorePortalClick = () => {
    const el = document.getElementById('login-portal');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 selection:bg-indigo-500/30 selection:text-cyan-200 overflow-x-hidden font-sans relative">
      
      {/* Desktop Custom Animated Cursor */}
      <CustomCursor
        isEnabled={isEnabled}
        cursorRef={cursorRef}
        ringRef={ringRef}
        cursorState={cursorState}
        particles={particles}
      />

      {/* Top Navbar */}
      <LandingNavbar
        onLaunchApp={onLaunchStudent || onLaunchApp}
        onOpenAuth={onOpenAuth}
        onAdminClick={onLaunchAdmin || onAdminClick}
        setCursorType={setCursorType}
        resetCursor={resetCursor}
      />

      {/* Main Content Sections */}
      <main>
        {/* Hero Section */}
        <HeroSection
          onLaunchApp={onLaunchStudent || onLaunchApp}
          onLaunchAdmin={onLaunchAdmin || onAdminClick}
          onExploreClick={handleExplorePortalClick}
          setCursorType={setCursorType}
          resetCursor={resetCursor}
        />

        {/* Quick Access Role Portal Dashboard (Admin vs Student) */}
        <RolePortalDashboard
          onLaunchStudent={onLaunchStudent || onLaunchApp}
          onLaunchAdmin={onLaunchAdmin || onAdminClick}
          onOpenAuthWithRole={onOpenAuthWithRole}
          setCursorType={setCursorType}
          resetCursor={resetCursor}
        />

        {/* Stats Counter */}
        <StatsCounter
          setCursorType={setCursorType}
          resetCursor={resetCursor}
        />

        {/* Features & Guardrails Section */}
        <FeaturesSection
          setCursorType={setCursorType}
          resetCursor={resetCursor}
        />

        {/* Live Chat Preview */}
        <ChatPreviewSection
          onLaunchApp={onLaunchStudent || onLaunchApp}
          setCursorType={setCursorType}
          resetCursor={resetCursor}
        />
      </main>

      {/* Mobile Sticky Bottom CTA */}
      <StickyMobileCTA onLaunchApp={onLaunchStudent || onLaunchApp} />

      {/* Footer */}
      <LandingFooter
        onLaunchApp={onLaunchStudent || onLaunchApp}
        onAdminClick={onLaunchAdmin || onAdminClick}
        setCursorType={setCursorType}
        resetCursor={resetCursor}
      />

    </div>
  );
}
