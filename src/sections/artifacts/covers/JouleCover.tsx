import type { CSSProperties } from "react";

/**
 * Joule Studio Exam Prep: the readiness dashboard (sections, readiness ring, module
 * checks) with a mock-exam question and the two labs floating above it.
 */
const nav = ["Overview", "Learn", "Build lab", "n8n lab", "Mock exam", "Get certified"];

const modules: Array<[string, "done" | "now" | "todo"]> = [
  ["The SAP Business AI Platform", "done"],
  ["Building solutions with Joule Studio", "done"],
  ["How agent extensions work", "done"],
  ["MCP and A2A", "now"],
  ["Testing, monitoring and diagnosis", "todo"],
];

const JouleCover = () => (
  <div className="cv" aria-hidden="true">
    <div className="cv-panel jc">
      <div className="cv-side">
        <span className="cv-strong">Joule Studio Exam Prep</span>
        <span className="cv-muted jc__tag">Independent study tool</span>
        {nav.map((n, i) => (
          <span key={n} className={`cv-item jc__nav ${i === 1 ? "is-on" : ""}`}>
            <i className="jc__dot" />
            {n}
          </span>
        ))}
      </div>

      <div className="cv-main">
        <div className="jc__top">
          <span className="cv-ring cv-ring--lg" style={{ "--v": "72%" } as CSSProperties}>
            <b>72%</b>
          </span>
          <span className="jc__ready">
            <span className="cv-muted">Overall readiness</span>
            <span className="cv-title">9 of 12 modules</span>
            <span className="cv-muted">Weighted across six areas</span>
          </span>
        </div>
        <ul className="jc__mods">
          {modules.map(([m, s]) => (
            <li key={m} className={`jc__mod jc__mod--${s}`}>
              <i />
              {m}
            </li>
          ))}
        </ul>
      </div>
    </div>

    <div className="cv-float jc__exam">
      <span className="cv-muted cv-mono">
        <b className="cv-accent">Mock exam</b> · 3 of 20
      </span>
      <span className="cv-bar">
        <i style={{ width: "15%" }} />
      </span>
      <span className="cv-strong">
        Which tools or MCP servers does this agent call? Why each one, and what happens when one fails?
      </span>
    </div>

    <div className="cv-chip">
      <span className="cv-pip" />
      Build lab · n8n lab
    </div>
  </div>
);

export default JouleCover;
