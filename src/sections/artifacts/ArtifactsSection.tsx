import React from "react";
import { m } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import ArtifactCard, { Artifact } from "@/sections/artifacts/ArtifactCard";
import RapHubCover from "@/sections/artifacts/covers/RapHubCover";
import JouleCover from "@/sections/artifacts/covers/JouleCover";
import CookbookCover from "@/sections/artifacts/covers/CookbookCover";
import FioriCover from "@/sections/artifacts/covers/FioriCover";
import SqlCover from "@/sections/artifacts/covers/SqlCover";
import { SectionHeader, reveal } from "@/components/common/SectionBits";

/**
 * Learning artifacts. Each one is a self-contained static page under
 * public/artifacts/<slug>/ that loads /artifacts/portfolio-bridge.js; add an entry
 * here to list it. The first entry is featured across the full row.
 */
const artifacts: Artifact[] = [
  {
    id: "rap-hub",
    title: "SAP RAP Developer Knowledge Hub",
    description:
      "A searchable field guide to the ABAP RESTful Application Programming Model, from CDS data models and behavior definitions to draft, EML, debugging and performance. Built for day-to-day reference and interview prep.",
    url: "/artifacts/rap-hub/index.html",
    topic: "SAP · RAP",
    kind: "Interactive guide",
    updated: "Nov 2026",
    stats: [
      { value: "34", label: "Chapters" },
      { value: "514", label: "Interview Qs" },
      { value: "106", label: "Scenarios" },
      { value: "141", label: "Code samples" },
    ],
    tags: ["CDS", "BDEF", "EML", "Draft", "OData V4", "Fiori Elements"],
    accent: "217 73% 42%",
    Preview: RapHubCover,
  },
  {
    id: "joule-studio-exam-prep",
    title: "Joule Studio Exam Prep",
    description:
      "Everything for the SAP Joule Studio Developer certificate in one place: learn the concepts, rehearse the agent build and n8n workflows in hands-on labs, then sit a mock oral exam. Progress is saved in your browser.",
    url: "/artifacts/joule-studio-exam-prep/index.html",
    topic: "SAP · Joule",
    kind: "Exam prep",
    updated: "Nov 2026",
    stats: [
      { value: "12", label: "Modules" },
      { value: "8", label: "Objectives" },
      { value: "2", label: "Hands-on labs" },
      { value: "20", label: "Mock exam Qs" },
    ],
    tags: ["Joule Studio", "AI agents", "MCP", "A2A", "n8n", "Agent Hub"],
    accent: "224 75% 48%",
    Preview: JouleCover,
  },
  {
    id: "rap-cookbook",
    title: "SAP RAP Cookbook",
    description:
      "Recipes for building transactional business objects with ABAP Cloud rules. Every recipe cooks the same dish: a managed, draft-enabled Sales Order served as OData V4 to a Fiori elements app.",
    url: "/artifacts/rap-cookbook/index.html",
    topic: "SAP · RAP",
    kind: "Cookbook",
    updated: "Nov 2026",
    stats: [
      { value: "19", label: "Recipes" },
      { value: "8", label: "Base steps" },
      { value: "9", label: "Layer objects" },
      { value: "6", label: "EML guides" },
    ],
    tags: ["Managed", "Draft", "Actions", "Validations", "EML", "Unit tests"],
    accent: "37 85% 46%",
    Preview: CookbookCover,
  },
  {
    id: "fiori-playbook",
    title: "Fiori End-to-End Playbook",
    description:
      "For ABAP developers moving to the frontend: from an empty VS Code window to a tile on the launchpad. Setup, generation, every project file explained, backend options, deployment and the launchpad.",
    url: "/artifacts/fiori-playbook/index.html",
    topic: "SAP · Fiori",
    kind: "Playbook",
    updated: "Nov 2026",
    stats: [
      { value: "10", label: "Chapters" },
      { value: "27", label: "Files explained" },
      { value: "3", label: "Backend options" },
      { value: "12", label: "Checklist steps" },
    ],
    tags: ["Fiori tools", "SAPUI5", "Annotations", "RAP", "Launchpad", "BTP"],
    accent: "25 89% 40%",
    Preview: FioriCover,
  },
  {
    id: "abap-sql-pp",
    title: "ABAP SQL for Production Planning",
    description:
      "A level-by-level routing through ABAP SQL on real PP tables: from a one-table read to a six-table join, then FOR ALL ENTRIES, subqueries, GROUP BY, internal tables and debugging with SE16H, ST05 and ADT.",
    url: "/artifacts/abap-sql-pp/index.html",
    topic: "ABAP · SQL",
    kind: "Mastery course",
    updated: "Nov 2026",
    stats: [
      { value: "19", label: "Operations" },
      { value: "6", label: "Tables joined" },
      { value: "125", label: "Code examples" },
      { value: "1", label: "Capstone" },
    ],
    tags: ["Joins", "FOR ALL ENTRIES", "GROUP BY", "ST05", "SE16H", "Performance"],
    accent: "150 26% 32%",
    Preview: SqlCover,
  },
];

const ArtifactsSection = React.memo(() => (
  <section className="artifacts relative isolate overflow-hidden px-5 sm:px-8 lg:px-12 pt-14 md:pt-20 pb-2 md:pb-4">
    <div className="sec-backdrop" aria-hidden="true" />

    <div className="relative z-10 max-w-7xl mx-auto">
      <SectionHeader
        index="05"
        name="artifacts"
        title={
          <>
            Knowledge artifacts<span className="text-primary">.</span>
          </>
        }
        sub="Interactive guides I build and share, made to be read, searched and practised with. Each one opens in its own page."
      />

      <ul className="art-grid">
        {artifacts.map((artifact) => (
          <m.li key={artifact.id} {...reveal}>
            <ArtifactCard artifact={artifact} />
          </m.li>
        ))}
      </ul>

      <m.a
        {...reveal}
        href="https://www.linkedin.com/in/manoj-parthi31/"
        target="_blank"
        rel="noopener noreferrer"
        className="art-next"
      >
        <span className="art-next__prompt" aria-hidden="true">
          <span className="text-primary">$</span> ls artifacts/
          <span className="hero-caret hero-caret--code" />
        </span>
        <span className="art-next__text">More artifacts are on the way. Follow on LinkedIn to catch the next one.</span>
        <ArrowUpRight className="art-next__icon w-4 h-4" aria-hidden="true" />
      </m.a>
    </div>
  </section>
));

ArtifactsSection.displayName = "ArtifactsSection";

export default ArtifactsSection;
