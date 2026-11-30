/* Minimal syntax highlighter for ABAP, CDS DDL, BDEF (BDL), HTTP/OData and JSON.
   Produces escaped HTML with <span class="tk-*"> tokens. No external dependency. */
(function () {
  'use strict';
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  function words(s) { var o = {}; s.split(/\s+/).forEach(function (w) { if (w) o[w.toLowerCase()] = 1; }); return o; }

  var ABAP = words('abstract add aliases and append as assigning at authority-check begin by call case cast catch changing class cleanup clear collect commit concatenate cond condense constants continue conv convert corresponding create data deep default define definition delete describe do else elseif end endcase endclass endif endloop endmethod endtry endwhile endselect entities entity event events exceptions exit exporting false field fields field-symbol filter final for format from function group if implementation importing in include inheriting initial insert interface interfaces into is key let line line_exists lines local loop me method methods mode modify move new not of on or order others outer private protected public raise raising read receiving redefinition ref reference report request response result returning rollback select set single sort structure switch table tables then to try type types up update value when where while with wait write xsdbool abap_true abap_false abap_bool failed mapped reported late early permissions features authorization instance global keys requested_authorizations requested_features order range ranges rows offset up_to execute action actions by_association via association create_by_association all distinct count sum avg max min having inner join left right exists like between escape');
  var CDS = words('define view entity root composition association to parent child of as select from projection on provider contract transactional_query transactional_interface analytical_query redirected redefine key virtual cast case when then else end and or not is null where group by having union all inner left outer join exposing with parameters abstract custom extend annotate metadata extension table function implemented by method returns distinct coalesce concat dats_days_between tstmp_current_utctimestamp localized hierarchy transient');
  var BDL = words('managed unmanaged projection interface abstract strict implementation in class unique define behavior for alias persistent table draft lock master dependent by authorization global instance none etag total create update delete read association field readonly mandatory features numbering early late in place determination validation on modify save action function static factory internal repeatable parameter result selective entity determine prepare edit activate optimized discard resume with additional cleanup full data mapping corresponding side effects affects permissions messages event use precheck query extensible use cardinality default deep hierarchy control not trigger notrigger warn suppress setting cascading self $self executed collaborative changedocuments');
  var HTTP = words('get post patch put delete merge http host accept content-type if-match x-csrf-token batch changeset');

  var RX = {
    abap: /("[^\n]*|^\*[^\n]*)|('(?:[^'\n]|'')*'|`(?:[^`\n]|``)*`|\|(?:[^|\\\n]|\\.)*\|)|(%[a-z_][a-z0-9_]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_\/][A-Za-z0-9_\-\/~]*)/gim,
    cds: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\n]|'')*')|(@[A-Za-z_][A-Za-z0-9_.]*|#[A-Z_][A-Z0-9_]*)|(\b\d+(?:\.\d+)?\b)|(\$?[A-Za-z_][A-Za-z0-9_]*)/gm,
    bdef: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\n]|'')*')|(@[A-Za-z_][A-Za-z0-9_.]*)|(\b\d+(?:\.\d+)?\b)|(\$?[A-Za-z_][A-Za-z0-9_]*)/gm,
    http: /(#[^\n]*)|("(?:[^"\\\n]|\\.)*")|(\$[a-z]+|@odata\.[A-Za-z]+|__next|__count)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_\-]*)/gm,
    json: /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"(?=\s*:))|("(?:[^"\\\n]|\\.)*")|(\b-?\d+(?:\.\d+)?\b|\btrue\b|\bfalse\b|\bnull\b)|()/gm
  };
  var KW = { abap: ABAP, cds: CDS, bdef: BDL, http: HTTP, json: {} };

  function hl(src, lang) {
    lang = (lang || '').toLowerCase();
    if (lang === 'ddl') lang = 'cds';
    if (lang === 'bdl') lang = 'bdef';
    if (lang === 'odata') lang = 'http';
    var rx = RX[lang];
    if (!rx) return esc(src);
    var kw = KW[lang], out = '', last = 0, m;
    rx.lastIndex = 0;
    while ((m = rx.exec(src))) {
      if (m[0] === '') { rx.lastIndex++; continue; }
      out += esc(src.slice(last, m.index));
      var t = m[0], cls = '';
      if (lang === 'json') {
        if (m[1]) cls = 'c'; else if (m[2]) cls = 'a'; else if (m[3]) cls = 's'; else if (m[4]) cls = 'n';
      } else if (m[1]) cls = 'c';
      else if (m[2]) cls = 's';
      else if (m[3]) cls = lang === 'abap' ? 't' : 'a';
      else if (m[4]) cls = 'n';
      else if (m[5]) {
        var w = t.toLowerCase();
        if (kw[w]) cls = 'k';
        else if (lang === 'abap' && /^(if_|cl_|cx_|zcl_|zif_|lhc_|lsc_|lcl_)/i.test(t)) cls = 't';
      }
      out += cls ? '<span class="tk-' + cls + '">' + esc(t) + '</span>' : esc(t);
      last = m.index + t.length;
    }
    return out + esc(src.slice(last));
  }
  window.HL = { hl: hl, esc: esc };
})();
