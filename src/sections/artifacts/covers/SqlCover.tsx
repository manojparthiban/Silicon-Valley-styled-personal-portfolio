/**
 * ABAP SQL for Production Planning: the "shop floor" bar with order statuses, the
 * six-table join chain from operation 0090 and its query, with the dispatch list it
 * returns floating above.
 */
const chain: Array<[string, boolean?]> = [
  ["AUFK"],
  ["AFKO"],
  ["AFPO"],
  ["AFVC"],
  ["MAKT", true],
  ["CRHD", true],
];

const rows = [
  ["ASSY-01", "1000001", "0020", "Assemble rotor"],
  ["MACH-02", "1000001", "0010", "Machine housing"],
  ["PAINT-01", "1000001", "0030", "Paint"],
];

const SqlCover = () => (
  <div className="cv" aria-hidden="true">
    <div className="cv-panel cv-panel--solo sq">
      <div className="sq__bar">
        <b>ABAP SQL shop floor</b>
        {["CRTD", "REL", "PCNF", "CNF", "TECO"].map((s) => (
          <i key={s} className={s === "REL" ? "is-on" : ""}>
            {s}
          </i>
        ))}
      </div>
      <div className="sq__body">
        <span className="cv-mono cv-muted">0090 · Level 6</span>
        <span className="cv-title">Six tables, adding the work center</span>
        <span className="sq__chain">
          {chain.map(([t, outer], i) => (
            <span key={t} className="sq__link">
              {i > 0 && <span className={`sq__join ${outer ? "is-outer" : ""}`} />}
              <i className={outer ? "is-outer" : ""}>{t}</i>
            </span>
          ))}
        </span>
        <pre className="cv-code">
          <span className="k">SELECT</span> k~aufnr, i~matnr, t~maktx, o~vornr, w~arbpl{"\n"}
          {"  "}<span className="k">FROM</span> aufk <span className="k">AS</span> k{"\n"}
          {"  "}<span className="k">INNER JOIN</span> afko <span className="k">AS</span> h <span className="k">ON</span> h~aufnr = k~aufnr{"\n"}
          {"  "}<span className="k">INNER JOIN</span> afvc <span className="k">AS</span> o <span className="k">ON</span> o~aufpl = h~aufpl{"\n"}
          {"  "}<span className="k">LEFT OUTER JOIN</span> crhd <span className="k">AS</span> w <span className="k">ON</span> w~objty = <span className="s">'A'</span>{"\n"}
          {"  "}<span className="k">INTO TABLE</span> @<span className="k">DATA</span>(lt_dispatch).
        </pre>
      </div>
    </div>

    <div className="cv-float sq__result">
      <span className="cv-mono cv-muted">lt_dispatch · 15 rows</span>
      <table>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="cv-chip">
      <span className="cv-pip" />
      19 operations · 0 of 19 confirmed
    </div>
  </div>
);

export default SqlCover;
