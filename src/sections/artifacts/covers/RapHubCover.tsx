import type { CSSProperties } from "react";

/**
 * SAP RAP Knowledge Hub: the hub's docs shell (chapter index, reading column with a
 * BDEF snippet) with one of its interview questions and a reading-progress chip above it.
 */
const chapters = [
  ["01", "RAP Architecture"],
  ["07", "Behavior Definitions"],
  ["12", "Transactional Lifecycle"],
  ["19", "Draft Architecture"],
  ["20", "EML"],
  ["26", "RAP Debugging"],
];

const RapHubCover = () => (
  <div className="cv" aria-hidden="true">
    <div className="cv-panel rh">
      <div className="cv-side">
        <span className="rh__search">Search the hub</span>
        <span className="cv-eyebrow">Behavior &amp; Pool</span>
        {chapters.map(([n, t]) => (
          <span key={n} className={`cv-item ${n === "07" ? "is-on" : ""}`}>
            <i>{n}</i>
            {t}
          </span>
        ))}
      </div>

      <div className="cv-main">
        <span className="cv-muted">Behavior Definition &amp; Pool / 07</span>
        <span className="cv-title">Behavior Definitions</span>
        <pre className="cv-code">
          <span className="k">managed</span> <span className="k">implementation in class</span> zbp_i_travel <span className="k">unique</span>;{"\n"}
          <span className="k">strict</span> ( <span className="n">2</span> );{"\n"}
          <span className="k">with draft</span>;{"\n"}
          {"\n"}
          <span className="k">define behavior for</span> ZI_Travel <span className="k">alias</span> Travel{"\n"}
          {"  "}<span className="k">lock master</span> <span className="k">total etag</span> LastChangedAt{"\n"}
          {"{"}{"\n"}
          {"  "}<span className="k">create</span>; <span className="k">update</span>; <span className="k">delete</span>;{"\n"}
          {"  "}<span className="k">determination</span> setStatus <span className="k">on modify</span> {"{ create; }"}{"\n"}
          {"  "}<span className="k">validation</span> validateDates <span className="k">on save</span> {"{ create; }"}{"\n"}
          {"}"}
        </pre>
      </div>
    </div>

    <div className="cv-float rh__quiz">
      <span className="cv-muted cv-mono">
        <b className="cv-accent">Interview</b> · 514 questions · <em className="cv-good">Easy</em>
      </span>
      <span className="cv-strong">What does strict ( 2 ) in a BDEF do?</span>
      <span className="cv-btns">
        <i className="is-on">Reveal answer</i>
        <i>Bookmark</i>
      </span>
    </div>

    <div className="cv-chip">
      <span className="cv-ring" style={{ "--v": "64%" } as CSSProperties} />
      Chapter 07 · 64% read
    </div>
  </div>
);

export default RapHubCover;
