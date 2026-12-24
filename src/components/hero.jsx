import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Terminal, Code2, Users, Trophy } from 'lucide-react';
import MagneticButton from './MagneticButton';
import { getGsoc, getProjects, getTeam } from '../api';
import { GITHUB_URL, INSTAGRAM_URL } from '../siteConfig';
import { countGsocSelections, countMembers } from '../stats';

// Counter animation for stats
const AnimatedCounter = ({ value }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isVisible && value !== null) {
      const duration = 800;
      const startTime = performance.now();

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        setCount(Math.floor(easeProgress * value));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }
  }, [isVisible, value]);

  return <span ref={ref}>{value === null ? '–' : count}</span>;
};

const HeroSection = () => {
  const orbsRef = useRef(null);

  // The two soft glows drift slightly with the cursor
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 60;
      const y = (e.clientY / window.innerHeight - 0.5) * 60;
      const [first, second] = orbsRef.current.children;
      first.style.transform = `translate(${x}px, ${y}px)`;
      second.style.transform = `translate(${-x / 2}px, ${-y / 2}px)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // null until loaded, or if the data can't be reached
  const [counts, setCounts] = useState({ members: null, gsoc: null, projects: null });

  useEffect(() => {
    const load = (key, request, count) =>
      request
        .then((data) => setCounts((prev) => ({ ...prev, [key]: count(data) })))
        .catch(() => {}); // already logged by the API layer

    load('members', getTeam(), countMembers);
    load('gsoc', getGsoc(), countGsocSelections);
    load('projects', getProjects(), (projects) => projects.length);
  }, []);

  const stats = [
    { icon: Users, value: counts.members, label: 'MEMBERS' },
    { icon: Trophy, value: counts.gsoc, label: 'GSOC' },
    { icon: Code2, value: counts.projects, label: 'PROJECTS' },
  ];

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* Animated Gradient Orbs */}
      <div ref={orbsRef} aria-hidden="true">
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl transition-transform duration-1000 ease-out"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-15 blur-3xl transition-transform duration-1000 ease-out"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)' }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Terminal Prompt */}
        <div
          style={{ animationDelay: '0.1s' }}
          className="rise inline-flex items-center gap-2 px-4 py-2 border border-white/20 mb-8 font-mono text-sm text-white/60 bg-black"
        >
          <Terminal className="w-4 h-4" />
          <span>$ cd /iit-mandi/programming-club</span>
          <span className="animate-pulse">█</span>
        </div>

        {/* Main Title */}
        <div className="mb-8">
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] font-bold text-white uppercase tracking-tighter leading-none">
            KAMAND
          </h1>
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] font-bold text-white uppercase tracking-tighter leading-none">
            PROMPT
          </h1>
        </div>

        {/* Subtitle */}
        <p
          style={{ animationDelay: '0.3s' }}
          className="rise text-lg sm:text-xl md:text-2xl text-white/50 max-w-2xl mx-auto mb-12 font-mono"
        >
          THE PROGRAMMING CLUB @ IIT MANDI
        </p>

        {/* CTA Buttons */}
        <div
          style={{ animationDelay: '0.5s' }}
          className="rise flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          role="group"
          aria-label="Call to action buttons"
        >
          <MagneticButton
            onClick={() => window.open(INSTAGRAM_URL, '_blank')}
            className="group px-8 py-4 bg-white text-black font-bold uppercase tracking-wider hover:bg-white/90 transition-colors flex items-center gap-2"
            aria-label="Join Kamand Prompt on Instagram"
          >
            $ ./join.sh
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </MagneticButton>
          <MagneticButton
            onClick={() => window.open(GITHUB_URL, '_blank')}
            className="px-8 py-4 border-2 border-white/50 bg-black text-white font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-all"
            aria-label="View projects on GitHub"
          >
            $ cat projects
          </MagneticButton>
        </div>

        {/* Stats */}
        <div
          style={{ animationDelay: '0.7s' }}
          className="rise grid grid-cols-3 gap-4 sm:gap-8 max-w-2xl mx-auto"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="border border-white/20 hover:border-white/80 hover:scale-105 bg-black p-4 sm:p-6 transition-all duration-300 group cursor-default"
            >
              <stat.icon className="w-6 h-6 mx-auto mb-2 text-white/40 group-hover:text-white transition-colors" />
              <div className="text-2xl sm:text-4xl font-bold text-white mb-1 font-mono">
                <AnimatedCounter value={stat.value} />
              </div>
              <div className="text-xs sm:text-sm text-white/40 uppercase tracking-wider">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>


    </section>
  );
};

export default HeroSection;
