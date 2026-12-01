import React from "react";
import { ArrowUpRight } from "lucide-react";
import TiltCard from "@/components/common/TiltCard";

export interface Artifact {
  id: string;
  title: string;
  description: string;
  /** Where the artifact lives, served from /public */
  url: string;
  /** e.g. "SAP · RAP" */
  topic: string;
  kind: string;
  updated: string;
  stats: Array<{ value: string; label: string }>;
  tags: string[];
  /** The artifact's own brand colour as an HSL triple ("224 76% 48%"); tints its cover */
  accent: string;
  /** Decorative cover drawn for this artifact */
  Preview: React.ComponentType;
}

/**
 * A knowledge artifact: a window onto the artifact's own UI with layers that lift
 * apart on hover, beside its stats and topics. The whole card opens the artifact
 * in a new tab. The first card in the grid gets the wide, side-by-side layout.
 */
const ArtifactCard = React.memo(({ artifact }: { artifact: Artifact }) => {
  const { title, description, url, topic, kind, updated, stats, tags, accent, Preview } = artifact;

  return (
    <TiltCard
      className="bento-card art"
      href={url}
      max={5}
      pointerVars
      style={{ "--a": accent } as React.CSSProperties}
      aria-label={`${title}, opens in a new tab`}
    >
      <div className="art__frame">
        <div className="proj__chrome" aria-hidden="true">
          <span className="proj__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="proj__url">manojparthiban.vercel.app{url.replace(/index\.html$/, "")}</span>
        </div>
        <div className="art__stage">
          <Preview />
        </div>
      </div>

      <div className="art__body">
        <p className="art__meta">
          <span className="art__topic">{topic}</span>
          <span>{kind}</span>
          <span className="art__updated">Updated {updated}</span>
        </p>
        <h3 className="art__title">{title}</h3>
        <p className="art__desc">{description}</p>

        <dl className="art__stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>

        <ul className="proj__tags art__tags" aria-label="Topics">
          {tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <span className="art__cta">
          Open artifact
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
    </TiltCard>
  );
});

ArtifactCard.displayName = "ArtifactCard";

export default ArtifactCard;
