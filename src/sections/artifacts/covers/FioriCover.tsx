/**
 * Fiori End-to-End Playbook: the playbook's project-file explorer with manifest.json
 * open, the finished launchpad tile floating above it, and the six stages as a chip.
 */
const files: Array<[number, string, boolean?]> = [
  [0, "package.json"],
  [0, "ui5.yaml"],
  [0, "ui5-deploy.yaml"],
  [0, "webapp/"],
  [1, "manifest.json", true],
  [1, "Component.js"],
  [1, "annotations/annotation.xml"],
  [1, "i18n/i18n.properties"],
  [1, "ext/controller/"],
];

const FioriCover = () => (
  <div className="cv" aria-hidden="true">
    <div className="cv-panel fc">
      <div className="cv-side">
        <span className="cv-eyebrow">Explorer · zmp.salesorder</span>
        {files.map(([depth, name, on]) => (
          <span key={name} className={`cv-item fc__file ${on ? "is-on" : ""}`} style={{ paddingLeft: `${0.5 + depth * 1.1}em` }}>
            <i className={name.endsWith("/") ? "fc__dir" : "fc__doc"} />
            {name}
          </span>
        ))}
      </div>

      <div className="cv-main">
        <span className="cv-muted cv-mono">webapp/manifest.json</span>
        <span className="cv-title">The app descriptor</span>
        <span className="fc__desc">
          The single most important file: it tells UI5 and the launchpad what the app is, which service it uses,
          which libraries it needs and how it navigates.
        </span>
        <span className="fc__tags">
          <i className="fc__tag--fe">Fiori elements</i>
          <i className="fc__tag--fs">Freestyle</i>
          <i className="fc__tag--btp">BTP</i>
        </span>
      </div>
    </div>

    <div className="cv-float fc__tile">
      <span className="cv-strong">Manage sales orders</span>
      <span className="cv-muted">ZMP_2026</span>
      <span className="fc__icon">
        <i />
        <i />
        <i />
        <i />
      </span>
    </div>

    <div className="cv-chip fc__stages">
      {["fe", "fe", "fe", "be", "pf", "pf"].map((k, i) => (
        <i key={i} className={`fc__stage fc__stage--${k}`} />
      ))}
      VS Code → launchpad
    </div>
  </div>
);

export default FioriCover;
