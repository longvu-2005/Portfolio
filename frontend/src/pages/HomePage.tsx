import React, { useEffect, useMemo, useState } from 'react';
import { projectApi } from '../api/projectApi';
import { settingsApi } from '../api/settingsApi';
import { timelineApi } from '../api/timelineApi';
import { AmbientMusicPlayer } from '../components/effects/AmbientMusicPlayer';
import { FestiveOverlay } from '../components/effects/FestiveOverlay';
import { AboutSection } from '../components/gallery/AboutSection';
import { HeroSection } from '../components/gallery/HeroSection';
import { MomentsOrbit } from '../components/gallery/MomentsOrbit';
import { ProjectDetailModal } from '../components/gallery/ProjectDetailModal';
import { ProjectsStatsSection } from '../components/gallery/ProjectsStatsSection';
import { CareerTimeline } from '../components/home/CareerTimeline';
import { GuestbookSection } from '../components/home/GuestbookSection';
import { SignatureOrbit3D } from '../components/home/SignatureOrbit3D';
import { DividerGlow } from '../components/layout/DividerGlow';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Project, TimelineItem } from '../types';

const LIKED_STORAGE_KEY = 'portfolio_liked_projects';

export const HomePage: React.FC = () => {
  const [items, setItems] = useState<Project[]>([]);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [likedIds, setLikedIds] = useState<Set<number>>(() => {
    try {
      const raw = localStorage.getItem(LIKED_STORAGE_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw) as number[]);
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    Promise.all([
      projectApi.getAll().catch(() => []),
      timelineApi.getAll().catch(() => []),
      settingsApi.getCvInfo().catch(() => ({ url: null, fileName: null })),
    ])
      .then(([projectList, timelineList, cvInfo]) => {
        setItems(projectList);
        setTimelineItems(timelineList);
        setCvUrl(cvInfo.url);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      setScrollProgress(progress);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLikeProject = async (projectId: number) => {
    if (likedIds.has(projectId)) return;

    const nextLiked = new Set(likedIds);
    nextLiked.add(projectId);
    setLikedIds(nextLiked);
    try {
      localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(Array.from(nextLiked)));
    } catch {
      // Ignore storage quota errors
    }

    try {
      const res = await projectApi.like(projectId);
      setItems((prev) =>
        prev.map((p) => (p.Id === projectId ? { ...p, LikeCount: res.likeCount } : p))
      );
      setSelectedProject((prev) =>
        prev && prev.Id === projectId ? { ...prev, LikeCount: res.likeCount } : prev
      );
    } catch {
      // Keep optimistic lock or ignore network failure
    }
  };

  const showreelItems = useMemo(
    () => items.filter((p) => p.MediaType === 'video' || p.IsShowreel),
    [items]
  );

  const momentPhotoItems = useMemo(
    () =>
      items.filter(
        (p) =>
          p.MediaType === 'image' &&
          !p.IsShowreel &&
          p.CategorySlug !== 'du-an-code' &&
          !p.ProjectLink
      ),
    [items]
  );

  const projectItems = useMemo(
    () =>
      items.filter(
        (p) =>
          p.MediaType !== 'video' &&
          !p.IsShowreel &&
          (p.CategorySlug === 'du-an-code' || Boolean(p.ProjectLink))
      ),
    [items]
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent text-[#fbfaff]">
      {/* Scroll Progress Bar (#bar) */}
      <div id="bar" style={{ width: `${scrollProgress}%` }} />

      <FestiveOverlay />
      <AmbientMusicPlayer />

      <Navbar />

      <main>
        <HeroSection
          projects={showreelItems}
          cvUrl={cvUrl}
          onSelectProject={setSelectedProject}
        />

        <DividerGlow />

        <AboutSection />

        <DividerGlow />

        <CareerTimeline items={timelineItems} />

        <DividerGlow />

        <MomentsOrbit projects={momentPhotoItems} onSelectProject={setSelectedProject} />

        <DividerGlow />

        <SignatureOrbit3D
          projects={momentPhotoItems}
          likedIds={likedIds}
          onLikeProject={handleLikeProject}
          onSelectProject={setSelectedProject}
        />

        <DividerGlow />

        <ProjectsStatsSection
          projects={projectItems}
          loading={loading}
          onSelectProject={setSelectedProject}
        />

        <DividerGlow />

        <GuestbookSection />
      </main>

      <Footer />

      <ProjectDetailModal
        project={selectedProject}
        relatedProjects={momentPhotoItems}
        likedIds={likedIds}
        onLikeProject={handleLikeProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};
