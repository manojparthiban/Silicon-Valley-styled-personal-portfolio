/**
 * SAP RAP Cookbook: a recipe card from the recipe index with its BDEF line, and the
 * "kitchen layout" layer stack floating above it.
 */
const layers: Array<[string, string]> = [
  ["svc", "ZMP_UI_SO_O4"],
  ["proj", "ZMP_C_SalesOrderTP"],
  ["bo", "ZMP_R_SalesOrderTP"],
  ["db", "Database table"],
];

const CookbookCover = () => (
  <div className="cv" aria-hidden="true">
    <div className="cv-panel cv-panel--solo cb">
      <div className="cb__head">
        <span className="cv-mono cv-accent">Recipe 03 / 19</span>
        <span className="cv-mono cv-muted">Behaviour · Level 1</span>
      </div>
      <span className="cb__title">Validate input with field-level messages</span>
      <span className="cb__touch">
        <span className="cv-muted">Touches</span>
        <i>BDEF</i>
        <i>Behaviour pool</i>
        <i>Message class</i>
      </span>
      <pre className="cv-code">
        <span className="k">define behavior for</span> ZMP_R_SalesOrderTP <span className="k">alias</span> SalesOrder{"\n"}
        {"{"}{"\n"}
        {"  "}<span className="k">create</span>; <span className="k">update</span>; <span className="k">delete</span>;{"\n"}
        {"  "}<span className="k">validation</span> validateCustomer <span className="k">on save</span>{"\n"}
        {"    "}{"{ "}<span className="k">create</span>; <span className="k">field</span> SoldToParty; {"}"}{"\n"}
        {"\n"}
        {"  "}<span className="k">draft action</span> Activate <span className="k">optimized</span>;{"\n"}
        {"}"}
      </pre>
    </div>

    <div className="cv-float cb__stack">
      <span className="cv-mono cv-muted">Kitchen layout</span>
      {layers.map(([k, name]) => (
        <span key={k} className={`cb__layer cb__layer--${k}`}>
          {name}
        </span>
      ))}
    </div>

    <div className="cv-chip">
      <span className="cv-pip" />
      managed · draft · OData V4
    </div>
  </div>
);

export default CookbookCover;
