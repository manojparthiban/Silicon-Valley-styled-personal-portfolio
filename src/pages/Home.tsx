import { useEffect } from "react";
import Navigation from "@/components/layout/Navigation";
import HeroSection from "@/sections/hero/HeroSection";
import AboutSection from "@/sections/about/AboutSection";
import SkillsSection from "@/sections/skills/SkillsSection";
import ProjectsSection from "@/sections/projects/ProjectsSection";
import ArtifactsSection from "@/sections/artifacts/ArtifactsSection";
import BlogSection from "@/sections/blog/BlogSection";
import ContactSection from "@/sections/contact/ContactSection";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import AmbientBackdrop from "@/components/layout/AmbientBackdrop";

const SECTION_IDS = ["hero", "about", "skills", "projects", "artifacts", "blogs", "contact"];

/**
 * Freezes looping animations in sections that are off screen. CSS loops (orbit
 * rings, pulses, the hero grid floor) are paused via `data-offscreen`, and SVG
 * SMIL animations (the journey traveller), which run on the main thread, are
 * paused through the SVG API. The margin wakes a section just before it scrolls in.
 */
const usePauseOffscreen = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute("data-offscreen", !isIntersecting);
          target.querySelectorAll("svg").forEach((svg) => {
            if (typeof svg.pauseAnimations !== "function") return;
            if (isIntersecting) svg.unpauseAnimations();
            else svg.pauseAnimations();
          });
        }
      },
      { rootMargin: "200px 0px" },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
};

const Home = () => {
  usePauseOffscreen();

  return (
    <div className="relative">
      <AmbientBackdrop />
      <ScrollToTop />
      <Navigation />
      <div id="hero">
        <HeroSection
          name="Manoj Parthiban"
          description="I turn complex business problems into clean, dependable systems, from SAP back-ends and integrations to the tools around them. Always learning, always shipping."
        />
      </div>

      <div id="about">
        <AboutSection />
      </div>

      <div id="skills">
        <SkillsSection />
      </div>

      <div id="projects">
        <ProjectsSection />
      </div>

      <div id="artifacts">
        <ArtifactsSection />
      </div>

      <div id="blogs">
        <BlogSection />
      </div>

      <div id="contact">
        <ContactSection
          socialLinks={{
            github: "https://github.com/manojparthiban",
            linkedin: "https://www.linkedin.com/in/manoj-parthi31/",
            twitter: "https://twitter.com/ImMj31",
            email: "mailto:manojparthiban2002@gmail.com",
          }}
        />
      </div>
    </div>
  );
};

export default Home;
