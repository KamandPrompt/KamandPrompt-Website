import React, { lazy } from 'react';
import HeroSection from '../components/hero';
import LazySection from '../components/LazySection';

const EventsSection = lazy(() => import('../components/EventsSection'));
const InstituteApp = lazy(() => import('../components/InstituteApp'));
const ProjectsShowcase = lazy(() => import('../components/ProjectsShowcase'));
const EatCodeRepeat = lazy(() => import('../components/EatCodeRepeat'));

const Home = () => (
  <main className="min-h-screen font-mono relative">
    <HeroSection />

    <LazySection minHeight="100vh"><EventsSection /></LazySection>
    <div className="border-t border-white/20" />
    <LazySection minHeight="30rem"><InstituteApp /></LazySection>
    <LazySection minHeight="100vh"><ProjectsShowcase /></LazySection>
    <div className="border-t border-white/20" />
    <LazySection minHeight="24rem"><EatCodeRepeat /></LazySection>
  </main>
);

export default Home;
