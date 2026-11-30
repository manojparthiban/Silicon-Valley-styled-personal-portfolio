/* Pages 01-06: architecture, fundamentals, CDS data model. */
(function () {
  var KD = 'https://help.sap.com/doc/abapdocu_latest_index_htm/latest/en-US/';
  var RAPDG = 'https://help.sap.com/docs/abap-cloud/abap-rap/abap-restful-application-programming-model';
  window.HUBSRC = { KD: KD, RAPDG: RAPDG };

  /* ------------------------------------------------------------------ 01 */
  HUB.page('rap-architecture', function () {
    return {
      n: '01', title: 'RAP Architecture', group: 'Foundations',
      intro: 'How the ABAP RESTful Application Programming Model is layered: a CDS data model, a behavior definition with its behavior pool, a projection layer per service, and the service definition and binding that turn it into an OData endpoint.',
      env: [E('all', 'S/4HANA on-premise, Private Cloud, Public Cloud, BTP ABAP Environment'), E('rel', 'feature set differs by release')],
      ir: 5, irNote: 'Opening question in almost every RAP interview.', df: 2, dfNote: 'Concepts, few syntax traps.',
      takeaways: ['A RAP business object is <b>CDS entities + BDEF + behavior pool</b>. The service layer only exposes it.', 'Behavior sits <i>beside</i> the CDS view, not on top: the BDEF has the same name as the root view.', 'Projection views and projection BDEFs shape one service; the base BO stays reusable.', 'Implementation types: managed, unmanaged, managed with additional/unmanaged save, plus projection and interface BDEFs.', 'Reads go through the SADL query engine; modifications go through the behavior runtime.'],
      concepts: ['business object', 'behavior pool', 'projection', 'service binding', 'SADL', 'transactional buffer'],
      related: ['rap-fundamentals', 'cds-architecture', 'behavior-definition', 'managed-rap', 'service-binding', 'odata-v2-v4'],
      keywords: ['architecture', 'layers', 'RAP BO', 'implementation type', 'SADL'],
      sources: [['ABAP Keyword Docs: ABAP RAP', KD + 'ABENABAP_RAP.html'], ['ABAP Keyword Docs: RAP BDL implementation types', KD + 'ABENBDL_IMPL_TYPE.html'], ['RAP Development Guide (SAP Help)', RAPDG]],
      sections: [
        { id: 'definition', t: 'Definition and purpose', h: `
<p>RAP is the programming model SAP recommends for transactional apps and Web APIs on the ABAP stack. It replaces the BOPF-based model and the SEGW-based Gateway development for new development. A <b>RAP business object (BO)</b> combines three things:</p>
${UL(['a tree of CDS entities (the <b>data model</b>), starting at a <code>define root view entity</code>;', 'a <b>behavior definition (BDEF)</b>, written in BDL, that declares which operations, checks and features the entities have;', 'an <b>ABAP behavior pool (ABP)</b>, a global class with local handler and saver classes that implement what the BDEF declares.'])}
<p>The BO is then <b>projected</b> for a specific use (a Fiori app or an API), listed in a <b>service definition</b>, and bound to a protocol in a <b>service binding</b>. ${E('doc')}</p>
${D('arch')}` },
        { id: 'layers', t: 'Layers and artifacts', h: `
${T(['Layer', 'Artifact', 'Typical name', 'What it contains', 'Your code?'],
  [['Database', 'Tables (active, draft)', 'ZSO_HEAD, ZSO_HEAD_D', 'Persistent data; draft table generated from the BDEF quick fix', 'Definition only'],
   ['Data model', 'Interface / root view entity', 'ZR_SalesOrder', 'Keys, associations, compositions, semantic annotations', 'CDS'],
   ['Behavior', 'BDEF', 'ZR_SalesOrder', 'Operations, lock, auth, etag, numbering, draft, determinations, validations, actions', 'BDL'],
   ['Behavior', 'Behavior pool', 'ZBP_R_SalesOrder', 'Handler classes (lhc_*), saver class (lsc_*)', 'ABAP'],
   ['Projection', 'Projection view + projection BDEF', 'ZC_SalesOrder', 'Service-specific fields, search, text, value help, use create / use action', 'CDS + BDL'],
   ['UI', 'Metadata extension', 'ZC_SalesOrder', '@UI annotations', 'CDS'],
   ['Service', 'Service definition', 'ZUI_SalesOrder', 'expose ... as ...', 'CDS'],
   ['Service', 'Service binding', 'ZUI_SalesOrder_O4', 'OData V2/V4, UI or Web API', 'Form editor']])}
${CO('note', 'Naming used in this hub', `<p>The examples follow the common VDM-style prefixes: <code>ZR_</code> for the BO root layer, <code>ZI_</code> for reusable interface views, <code>ZC_</code> for projections, <code>ZBP_</code> for behavior pools, <code>ZUI_</code> / <code>ZAPI_</code> for services. ${E('rec', 'Recommendation')} These are conventions, not syntax.</p>`)}` },
        { id: 'implementation-types', t: 'Implementation types', h: `
<p>The first line of a BDEF fixes the implementation type. ${E('doc')}</p>
${T(['Type', 'BDEF header', 'Framework provides', 'You implement', 'Use when'],
  [['Managed', '<code>managed implementation in class ... unique;</code>', 'Buffer, CRUD, locking, ETag check, SQL save, draft handling', 'Auth, features, determinations, validations, actions', 'Greenfield: new tables you own'],
   ['Managed + additional save', '<code>with additional save</code>', 'Same, plus your save_modified runs after the managed save', 'save_modified for side effects (change documents, events, outbound calls)', 'Extra persistence or events next to managed save'],
   ['Managed + unmanaged save', '<code>with unmanaged save</code>', 'Buffer, CRUD, locking, determinations, validations', 'save_modified replaces SQL save', 'Persist through a BAPI or legacy function module'],
   ['Unmanaged', '<code>unmanaged implementation in class ... unique;</code>', 'Orchestration only', 'All operations, lock, buffer, all saver methods', 'Existing application logic with its own buffer (brownfield)'],
   ['Projection', '<code>projection;</code>', 'Delegates to the base BO', 'Only projection-specific actions', 'Each service on top of a BO'],
   ['Interface', '<code>interface;</code>', 'Stable released interface to a BO', 'Nothing', 'Expose a BO to other developers (released API)'],
   ['Abstract', '<code>abstract;</code>', 'Type definitions only', 'Nothing', 'Deep action parameters, event payloads']])}
${CO('warn', 'Abstract BDEF is not a BO', `<p>An abstract BDEF has no runtime behavior. It only defines a hierarchical type (for deep parameters or event payloads). ${E('doc')}</p>`)}` },
        { id: 'request-path', t: 'Where a request goes', h: `
${D('odata-req')}
<p>Two paths matter for debugging and performance:</p>
${UL(['<b>Query path:</b> GET requests are translated by the SADL query engine into one SQL statement on the projection view. $filter, $orderby, $top, $skip are pushed down. Your behavior pool is not involved, except for virtual elements, unmanaged queries (custom entities) and DCL evaluation.', '<b>Transactional path:</b> POST, PATCH, DELETE and action calls run the behavior runtime: authorization, feature control, lock, modify, determinations, then the save sequence at the end of the change set.'])}
${CO('obs', 'Observation from projects', `<p>Most "RAP is slow" tickets are on the query path (missing indexes, heavy CDS joins, virtual elements calculated per row), not in the behavior pool. ${E('obs')}</p>`)}` },
        { id: 'choose', t: 'Choosing an implementation type', h: `
${T(['Situation', 'Choose', 'Why'],
  [['New custom app, new tables', 'Managed (+ draft for Fiori)', 'Least code; framework handles buffer, SQL, lock, ETag'],
   ['New tables but must write change documents or raise events', 'Managed with additional save', 'Keep managed SQL, add side effects in save_modified'],
   ['Data must be posted with BAPI_* or a released API', 'Managed with unmanaged save', 'Framework buffer and checks, your persistence'],
   ['Existing code already has its own buffer and save (e.g. a legacy document API with CHECK/SAVE)', 'Unmanaged', 'Reuse the buffer, avoid double buffering'],
   ['Read-only list from an external API or complex calculation', 'Custom entity + unmanaged query', 'No BO needed; implement IF_RAP_QUERY_PROVIDER'],
   ['Offer the same BO to two apps with different fields/actions', 'Two projections', 'One BO, two projection views/BDEFs, two services']])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Putting @UI annotations into the root view entity. They belong in the projection layer (metadata extension), otherwise every service inherits them.', 'Exposing the root view (ZR_) directly in the service definition. You lose the projection layer and every BO change becomes a service change.', 'Choosing unmanaged because the persistence is a BAPI. Managed with unmanaged save usually fits better: you keep the framework buffer, determinations and validations.', 'Treating the service binding as the place for logic. It contains none.'])}` },
        { id: 'best-practices', t: 'Best practices', h: `
${UL(['Use <code>strict(2)</code> in every new BDEF. ' + E('rel', 'strict(2) needs a recent release'), 'Keep one BO per business document; reuse master data through associations, not compositions.', 'Separate UI service (OData V4 UI) and API service (OData V4 Web API) through separate projections.', 'Plan draft early: adding draft later needs a draft table, total etag and admin fields.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 02 */
  HUB.page('rap-fundamentals', function () {
    return {
      n: '02', title: 'RAP Fundamentals', group: 'Foundations',
      intro: 'The vocabulary every RAP developer must use precisely: BO entities and operations, the transactional buffer, derived types, the %-components and the FAILED / MAPPED / REPORTED response structures.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'Follow-up questions on %tky, %cid and failed/reported are standard.', df: 3, dfNote: 'Many derived-type details.',
      takeaways: ['Every handler method works on <b>derived types</b> (TYPE TABLE FOR UPDATE ...), never on table types you define.', '<code>%tky</code> is the transactional key: %key plus %is_draft (draft) plus %pid (late numbering).', '<code>%cid</code> identifies an instance created in the same request before it has a key.', '<b>FAILED</b> lists rejected keys with %fail-cause, <b>REPORTED</b> carries messages, <b>MAPPED</b> maps %cid/%pid to keys.', '<code>%control</code> tells you which fields the consumer actually supplied.'],
      concepts: ['%tky', '%cid', '%control', 'FAILED', 'REPORTED', 'MAPPED', 'derived types'],
      related: ['rap-architecture', 'behavior-implementation', 'eml', 'numbering', 'error-handling'],
      keywords: ['%tky', '%key', '%cid', '%cid_ref', '%control', '%data', '%is_draft', '%pid', '%fail', '%msg', '%element', '%state_area', 'failed', 'mapped', 'reported'],
      sources: [['ABAP Keyword Docs: Components of BDEF derived types', KD + 'ABAPDERIVED_TYPES_COMP.html'], ['ABAP Keyword Docs: BDEF derived types', KD + 'ABENRPM_DERIVED_TYPES.html'], ['ABAP Keyword Docs: RAP response parameters', KD + 'ABAPEML_RESPONSE.html']],
      sections: [
        { id: 'bo-terms', t: 'BO, entity, instance, operation', h: `
${KV([['RAP BO', 'Tree of CDS entities with one root, plus behavior. Identified by the root entity name.'], ['Entity', 'One node of the tree (header, item, schedule line). Each has its own entity behavior definition in the BDEF.'], ['Instance', 'One row of an entity, identified by its key (or %pid with late numbering).'], ['Standard operations', 'create, update, delete, read, create-by-association (cba), read-by-association (rba), lock.'], ['Non-standard operations', 'Actions (modify) and functions (read only), determinations and validations (internal).'], ['Transactional buffer', 'In-memory state of all BO instances changed in the current RAP transaction.'], ['RAP BO consumer', 'OData client via the RAP runtime, or ABAP code via EML.']])}` },
        { id: 'derived-types', t: 'Derived types', h: `
<p>The compiler derives types from the BDEF. You use them in method signatures and EML. ${E('doc')}</p>
${C('abap', `
DATA lt_create TYPE TABLE FOR CREATE zr_salesorder.           " create input
DATA lt_update TYPE TABLE FOR UPDATE zr_salesorderitem.        " update of the item entity
DATA lt_items  TYPE TABLE FOR CREATE zr_salesorder\\_Item.     " create-by-association input
DATA lt_keys   TYPE TABLE FOR READ IMPORT zr_salesorder.       " read keys
DATA lt_result TYPE TABLE FOR READ RESULT zr_salesorder.       " read result
DATA ls_failed   TYPE RESPONSE FOR FAILED zr_salesorder.
DATA ls_reported TYPE RESPONSE FOR REPORTED zr_salesorder.
DATA ls_mapped   TYPE RESPONSE FOR MAPPED zr_salesorder.
DATA lt_act_in TYPE TABLE FOR ACTION IMPORT zr_salesorder~release.
DATA lt_act_out TYPE TABLE FOR ACTION RESULT zr_salesorder~release.`, 'Derived types for a sales order BO')}
${CO('note', 'Read the backslash carefully', `<p><code>zr_salesorder\\_Item</code> means "the association _Item of entity zr_salesorder": that is the type for create-by-association (<code>TABLE FOR CREATE</code>). A plain update of items uses the item entity itself: <code>TABLE FOR UPDATE zr_salesorderitem</code>. ${E('doc')}</p>`)}` },
        { id: 'components', t: '%-components you must know', h: `
${T(['Component', 'Meaning', 'Typical use'],
  [['<code>%cid</code>', 'Content ID, a string chosen by the consumer for an instance that has no key yet', 'Create root and child in one request; map result in MAPPED'],
   ['<code>%cid_ref</code>', 'Reference to a %cid in the same request', 'cba on a root created in the same MODIFY'],
   ['<code>%key</code>', 'Primary key fields of the entity', 'Read, update by key'],
   ['<code>%tky</code>', 'Transactional key: %key + %is_draft + %pid where applicable', 'Always use in handler methods; correct for draft and late numbering'],
   ['<code>%pky</code>', '%pid + %key', 'Late numbering without draft'],
   ['<code>%is_draft</code>', '00 active, 01 draft (if_abap_behv=>mk-on)', 'Distinguish draft and active instances'],
   ['<code>%pid</code>', 'Preliminary ID, only with late numbering', 'Identify instances until adjust_numbers'],
   ['<code>%control</code>', 'Flags per field: was it supplied?', 'Update only supplied fields; set in EML UPDATE FIELDS'],
   ['<code>%data</code>', 'All non-key fields as a group', 'Move field data in one go'],
   ['<code>%param</code>', 'Action/function parameter or result', 'Action input and result'],
   ['<code>%fail-cause</code>', 'Reason in FAILED: not_found, unauthorized, locked, conflict, disabled, readonly, unspecific', 'Tell the consumer why'],
   ['<code>%msg</code>', 'Message object (IF_ABAP_BEHV_MESSAGE)', 'Message in REPORTED'],
   ['<code>%element</code>', 'Field flags to highlight fields in the UI', 'Point the user to the wrong field'],
   ['<code>%state_area</code>', 'Groups state messages so they can be cleared', 'Validations'],
   ['<code>%global</code>', 'Message without instance', 'Global auth or static action messages'],
   ['<code>%op</code>', 'Operation flags in REPORTED/FAILED and in requested features', 'Which operation failed']])}
${CO('warn', 'Use %tky, not %key', `<p>In a draft-enabled BO, <code>%key</code> alone cannot distinguish the draft from the active instance. Code written with <code>%key</code> works until draft is switched on, then reads the wrong version. ${E('doc')}</p>`)}` },
        { id: 'responses', t: 'FAILED, MAPPED, REPORTED', h: `
<p>Every modify and most read operations return response structures, one component per entity (by alias). ${E('doc')}</p>
${C('abap', `
MODIFY ENTITIES OF zr_salesorder
  ENTITY SalesOrder
    CREATE FIELDS ( SoldToParty CurrencyCode )
    WITH VALUE #( ( %cid = 'SO1' SoldToParty = '0000100001' CurrencyCode = 'EUR' ) )
    CREATE BY \\_Item FIELDS ( Product Quantity QuantityUnit )
    WITH VALUE #( ( %cid_ref = 'SO1'
                    %target  = VALUE #( ( %cid = 'IT1' Product = 'TG11' Quantity = 2 QuantityUnit = 'PC' ) ) ) )
  MAPPED   DATA(mapped)
  FAILED   DATA(failed)
  REPORTED DATA(reported).

IF failed IS NOT INITIAL.
  " failed-salesorder[ 1 ]-%fail-cause tells why; reported-salesorder holds messages
  ROLLBACK ENTITIES.
  RETURN.
ENDIF.
" mapped-salesorder[ %cid = 'SO1' ]-SalesOrderUUID is the key (early numbering)
COMMIT ENTITIES RESPONSE OF zr_salesorder
  FAILED   DATA(failed_late)
  REPORTED DATA(reported_late).`, 'Deep create with %cid / %cid_ref and the three responses')}
${CO('tip', 'In handler methods the responses are parameters', `<p>Inside the behavior pool you do not declare them. They are CHANGING parameters of the handler method (<code>failed</code>, <code>reported</code>, <code>mapped</code>), and in the saver they appear as <code>failed</code>/<code>reported</code> of the LATE kind. Append to them; do not CLEAR them.</p>`)}` },
        { id: 'strict', t: 'Strict mode', h: `
<p><code>strict</code> or <code>strict(2)</code> in the BDEF header activates additional syntax checks that turn outdated or risky patterns into errors. It is placed directly after the implementation type line. ${E('doc')}</p>
${UL(['A projection or interface BDEF must use the same strict version as its base BDEF.', 'strict(2) is the version you want for new development, and it is a prerequisite for releasing a BO interface for C0 contract use. ' + E('rel'), 'Strict mode does not change runtime behavior of correct code; it rejects code that would rely on implicit defaults.'])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Clearing <code>failed</code> or <code>reported</code> inside a handler method. Other methods may already have filled them.', 'Reading with <code>%key</code> in a draft BO (see above).', 'Forgetting <code>%control</code> semantics in EML UPDATE with <code>FROM</code>: without FIELDS ( ... ) or %control set, nothing is updated.', 'Assuming %cid is unique across requests. It is only unique inside one MODIFY statement / one change set.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 03 */
  HUB.page('cds-architecture', function () {
    return {
      n: '03', title: 'CDS Architecture', group: 'CDS Data Model',
      intro: 'CDS view entities are the data model of every RAP BO. This page covers the view types, the virtual data model (VDM) categories, what ROOT really means, and how access control and annotations fit in.',
      env: [E('doc'), E('rel', 'view entities replace DDIC-based CDS views')],
      ir: 4, irNote: 'Expect "root vs composite vs composition" traps.', df: 3, dfNote: 'Naming collisions confuse many candidates.',
      takeaways: ['Use <b>CDS view entities</b> (<code>define view entity</code>); DDIC-based views (<code>define view</code> with @AbapCatalog.sqlViewName) are obsolete for new work.', '<b>ROOT</b> marks the top node of a BO composition tree. It is not a VDM category.', '<b>COMPOSITE</b> (VDM) and <b>COMPOSITION</b> (BO relationship) are unrelated.', 'Access control (DCL) protects reads; RAP authorization protects modifications.', 'A RAP BO needs exactly one root entity; every other entity is reached by compositions.'],
      concepts: ['view entity', 'root', 'VDM', '@VDM.viewType', 'DCL', 'annotation'],
      related: ['interface-views', 'projection-views', 'associations-compositions', 'metadata-extensions', 'performance'],
      keywords: ['define root view entity', 'VDM', 'BASIC', 'COMPOSITE', 'CONSUMPTION', 'TRANSACTIONAL', 'DCL', 'access control', '@AccessControl.authorizationCheck'],
      sources: [['ABAP Keyword Docs: CDS view entities', KD + 'ABENCDS_V2_VIEWS.html'], ['ABAP Keyword Docs: CDS root entity', KD + 'ABENCDS_ROOT_ENTITY_GLOSRY.html'], ['ABAP Keyword Docs: CDS DCL', KD + 'ABENCDS_ACCESS_CONTROL.html'], ['SAP Help: Virtual Data Model and CDS views in S/4HANA', 'https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/ee6ff9b281d8448f96b4fe6c89f2bdc8/8573b810511948c8a99c0672abc159aa.html', 'VDM view types']],
      sections: [
        { id: 'view-types', t: 'CDS entity types used in RAP', h: `
${T(['Entity type', 'Syntax', 'RAP use'],
  [['View entity', '<code>define [root] view entity ... as select from</code>', 'Interface/root layer of a BO'],
   ['Projection view', '<code>define [root] view entity ... provider contract ... as projection on</code>', 'Service-specific layer'],
   ['Custom entity', '<code>define [root] custom entity</code>', 'Data from ABAP (unmanaged query, IF_RAP_QUERY_PROVIDER)'],
   ['Abstract entity', '<code>define [root] abstract entity</code>', 'Action/function parameters, event payloads'],
   ['Table entity', '<code>define table entity</code>', 'Newer alternative to DDIC table + view ' + E('rel', 'newest releases only')],
   ['DDIC-based view', '<code>define view</code> + sqlViewName', 'Obsolete; do not use for new RAP BOs']])}
${CO('warn', 'Release check', `<p>Table entities and some projection features are only available in recent releases. Check the keyword documentation of your release before using them. ${E('rel')}</p>`)}` },
        { id: 'root', t: 'What ROOT means', h: `
${D('composition')}
<p><code>define root view entity</code> marks the entity as the <b>root of a composition tree</b>. In the sales order example:</p>
${UL(['<b>SalesOrder</b> is the root. It has no parent, it is the lock master and authorization master, and draft actions are defined for it.', '<b>SalesOrderItem</b> is a composition child: <code>composition [0..*] of ZR_SalesOrderItem as _Item</code> in the root, <code>association to parent ZR_SalesOrder as _Header</code> in the item.', '<b>Product</b> is an association target. It has its own lifecycle and is not part of the BO.'])}
<p>Rules: a BO has exactly one root; every non-root entity has exactly one parent; root cannot be the child of another entity. ${E('doc')}</p>` },
        { id: 'vdm', t: 'VDM categories vs BO structure', h: `
${D('vdm')}
${T(['@VDM.viewType', 'Purpose', 'Typical prefix', 'In RAP'],
  [['#BASIC', 'One entity, close to the table, semantic names', 'I_', 'Reusable building block'],
   ['#COMPOSITE', 'Combines basic views for reuse', 'I_', 'Reusable; not app specific'],
   ['#TRANSACTIONAL', 'Interface layer used for transactional processing', 'R_ / I_ ... TP', 'The views a BDEF is defined on'],
   ['#CONSUMPTION', 'Shaped for one app or API', 'C_', 'Usually the projection views']])}
${CO('fix', 'COMPOSITE is not COMPOSITION', `<p>A frequent wrong answer: "a composite view is the parent of a composition". <b>COMPOSITE</b> is a VDM classification annotation describing reuse. <b>COMPOSITION</b> is a CDS keyword that creates a parent-child relationship inside a BO, with lifecycle dependency. A BASIC view can be a composition child, and a COMPOSITE view can be the root of nothing at all.</p>`)}
${CO('note', 'VDM annotations are SAP conventions', `<p>@VDM.viewType is an annotation SAP uses in its own content. The compiler does not enforce the layering for custom views. ${E('obs')}</p>`)}` },
        { id: 'access-control', t: 'Access control (DCL) vs RAP authorization', h: `
${C('cds', `
@EndUserText.label: 'Sales orders by sales organization'
@MappingRole: true
define role ZR_SalesOrder {
  grant select on ZR_SalesOrder
    where ( SalesOrganization ) = aspect pfcg_auth( V_VBAK_VKO, VKORG, ACTVT = '03' );
}`, 'DCL role restricting reads on the root view')}
${T(['', 'DCL access control', 'RAP authorization'], [['Protects', 'Reads (SELECT, OData GET, READ ENTITIES unless privileged)', 'Modify operations and actions'], ['Defined in', 'DCL role (define role)', 'BDEF authorization master + ABP methods'], ['Inheritance', 'Projection views inherit when annotated #CHECK / inherited', 'Projection BO inherits from base'], ['Annotation', '@AccessControl.authorizationCheck: #CHECK', 'n/a']])}
${CO('warn', 'Draft and DCL', `<p>DCL also filters the draft query. A user who can edit but not read a sales organization will not see their own drafts. Keep read and modify authorization consistent. ${E('obs')}</p>`)}` },
        { id: 'annotations', t: 'Annotation families you will meet', h: `
${T(['Family', 'Examples', 'Where'],
  [['@Semantics', 'amount.currencyCode, quantity.unitOfMeasure, user.createdBy, systemDateTime.localInstanceLastChangedAt', 'Interface view: enables ETag and admin field handling'],
   ['@ObjectModel', 'text.element, semanticKey, representativeKey, virtualElementCalculatedBy, query.implementedBy', 'Interface/projection'],
   ['@Consumption', 'valueHelpDefinition, filter, hidden', 'Projection'],
   ['@Search', 'searchable, defaultSearchElement, fuzzinessThreshold', 'Projection'],
   ['@UI', 'lineItem, identification, facet, headerInfo, selectionField', 'Metadata extension'],
   ['@AccessControl', 'authorizationCheck', 'Every view'],
   ['@Metadata', 'allowExtensions, ignorePropagatedAnnotations', 'View that allows MDEs']])}` },
        { id: 'performance', t: 'Performance notes for the data model', h: `
${UL(['Every association used in a projection field list becomes a join when the field is requested. Expose associations instead of flattening them when the UI does not always need the data.', 'Avoid calculated fields that prevent index use in WHERE conditions (e.g. CONCAT on key fields).', 'Text associations with <code>@ObjectModel.text.association</code> and language filter keep joins small.', 'Check the generated SQL in ST05 or with the SQL console in ADT (Data Preview → SQL).'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 04 */
  HUB.page('interface-views', function () {
    return {
      n: '04', title: 'Interface View Entities', group: 'CDS Data Model',
      intro: 'The interface (root) layer defines the BO structure: keys, compositions, admin fields and the semantic annotations RAP relies on for ETag, timestamps and amounts. A complete sales order example with items.',
      env: [E('doc'), E('all')],
      ir: 4, irNote: 'Asked as "write the root view".', df: 3, dfNote: 'Annotation details matter.',
      takeaways: ['The root view must be <code>define root view entity</code>; children declare <code>association to parent</code>.', 'Admin fields with @Semantics annotations let the managed framework fill created/changed data and support ETag.', '<code>localInstanceLastChangedAt</code> is the per-instance ETag field; <code>lastChangedAt</code> the total ETag for draft.', 'Keep the interface layer UI-free and service-neutral.', 'A BO interface (provider contract transactional_interface) is the stable, releasable layer for other developers.'],
      concepts: ['root view entity', 'association to parent', '@Semantics', 'ETag field', 'BO interface'],
      related: ['cds-architecture', 'associations-compositions', 'projection-views', 'behavior-definition', 'draft'],
      keywords: ['define root view entity', 'composition', 'association to parent', '@Semantics.systemDateTime.localInstanceLastChangedAt', '@Semantics.user.createdBy', 'transactional_interface'],
      sources: [['ABAP Keyword Docs: CDS DDL view entity', KD + 'ABENCDS_DEFINE_VIEW_ENTITY.html'], ['ABAP Keyword Docs: Composition', KD + 'ABENCDS_COMPOSITION_V2.html'], ['ABAP Keyword Docs: To-parent association', KD + 'ABENCDS_TO_PARENT_ASSOC_V2.html'], ['ABAP Keyword Docs: BDEF etag', KD + 'ABENBDL_ETAG.html']],
      sections: [
        { id: 'tables', t: 'Persistent tables', h: `
${C('cds', `
@EndUserText.label : 'Sales order header'
@AbapCatalog.enhancement.category : #NOT_EXTENSIBLE
@AbapCatalog.tableCategory : #TRANSPARENT
@AbapCatalog.deliveryClass : #A
@AbapCatalog.dataMaintenance : #RESTRICTED
define table zso_head {
  key client            : abap.clnt not null;
  key so_uuid           : sysuuid_x16 not null;
  sales_order           : vbeln;
  sold_to_party         : kunnr;
  sales_organization    : vkorg;
  @Semantics.amount.currencyCode : 'zso_head.currency_code'
  net_amount            : abap.curr(15,2);
  currency_code         : waers;
  overall_status        : abap.char(1);
  created_by            : abp_creation_user;
  created_at            : abp_creation_tstmpl;
  local_last_changed_by : abp_locinst_lastchange_user;
  local_last_changed_at : abp_locinst_lastchange_tstmpl;
  last_changed_at       : abp_lastchange_tstmpl;
}`, 'Header table with RAP admin fields (DDIC table source)')}
<p>The <code>abp_*</code> data elements are the SAP-delivered types for RAP admin fields. ${E('rel', 'check availability in your release')}</p>` },
        { id: 'root-view', t: 'Root view entity', h: `
${C('cds', `
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'Sales order'
define root view entity ZR_SalesOrder
  as select from zso_head
  composition [0..*] of ZR_SalesOrderItem as _Item
  association [0..1] to I_Customer as _Customer on $projection.SoldToParty = _Customer.Customer
  association [0..1] to I_Currency as _Currency on $projection.CurrencyCode = _Currency.Currency
{
  key so_uuid               as SalesOrderUUID,
      sales_order           as SalesOrder,
      sold_to_party         as SoldToParty,
      sales_organization    as SalesOrganization,
      @Semantics.amount.currencyCode: 'CurrencyCode'
      net_amount            as NetAmount,
      currency_code         as CurrencyCode,
      overall_status        as OverallStatus,
      @Semantics.user.createdBy: true
      created_by            as CreatedBy,
      @Semantics.systemDateTime.createdAt: true
      created_at            as CreatedAt,
      @Semantics.user.localInstanceLastChangedBy: true
      local_last_changed_by as LocalLastChangedBy,
      @Semantics.systemDateTime.localInstanceLastChangedAt: true
      local_last_changed_at as LocalLastChangedAt,
      @Semantics.systemDateTime.lastChangedAt: true
      last_changed_at       as LastChangedAt,

      _Item,
      _Customer,
      _Currency
}`, 'ZR_SalesOrder: root view entity')}
${CO('note', 'Released master data views', `<p>I_Customer, I_Product and I_Currency are released (Clean Core level A) in the S/4HANA Cloud Public Edition dataset of the Cloudification Repository. ${E('doc', 'Checked: Cloudification Repository')} On-premise, check the release state in your system (ADT: Properties → API State).</p>`)}` },
        { id: 'child-view', t: 'Child view entity', h: `
${C('cds', `
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'Sales order item'
define view entity ZR_SalesOrderItem
  as select from zso_item
  association to parent ZR_SalesOrder as _Header on $projection.SalesOrderUUID = _Header.SalesOrderUUID
  association [1..1] to I_Product as _Product on $projection.Product = _Product.Product
{
  key item_uuid             as ItemUUID,
      so_uuid               as SalesOrderUUID,
      item_no               as ItemNo,
      product               as Product,
      @Semantics.quantity.unitOfMeasure: 'QuantityUnit'
      quantity              as Quantity,
      quantity_unit         as QuantityUnit,
      @Semantics.amount.currencyCode: 'CurrencyCode'
      net_amount            as NetAmount,
      currency_code         as CurrencyCode,
      @Semantics.systemDateTime.localInstanceLastChangedAt: true
      local_last_changed_at as LocalLastChangedAt,

      _Header,
      _Product
}`, 'ZR_SalesOrderItem: composition child')}
${UL(['The child carries the parent key (SalesOrderUUID) so the to-parent association can be defined on it.', 'Each child has its own <code>localInstanceLastChangedAt</code> if it should have its own ETag; otherwise it can be <code>etag dependent by _Header</code>.'])}` },
        { id: 'semantics', t: 'Admin field annotations and what RAP does with them', h: `
${T(['Annotation', 'Managed RAP fills it', 'Used for'],
  [['@Semantics.user.createdBy', 'On create', 'Audit'],
   ['@Semantics.systemDateTime.createdAt', 'On create', 'Audit'],
   ['@Semantics.user.localInstanceLastChangedBy', 'On every change of the instance', 'Audit'],
   ['@Semantics.systemDateTime.localInstanceLastChangedAt', 'On every change of the instance', '<code>etag master</code> field'],
   ['@Semantics.systemDateTime.lastChangedAt', 'On every change of the BO (any entity)', '<code>total etag</code> for draft']])}
${CO('tip', 'Managed fills, unmanaged does not', `<p>The automatic filling is a managed runtime service. In unmanaged BOs you set these fields yourself in create/update. ${E('obs')}</p>`)}` },
        { id: 'bo-interface', t: 'BO interface layer', h: `
<p>A <b>RAP BO interface</b> is a projection with <code>provider contract transactional_interface</code> plus an interface BDEF. It gives other developers (or other software components) a stable contract, and it is what SAP releases as an API (for example the <code>I_..TP</code> BO interfaces). ${E('doc')}</p>
${C('cds', `
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'Sales order - BO interface'
define root view entity ZI_SalesOrderTP
  provider contract transactional_interface
  as projection on ZR_SalesOrder
{
  key SalesOrderUUID,
      SalesOrder,
      SoldToParty,
      NetAmount,
      CurrencyCode,
      OverallStatus,
      LocalLastChangedAt,
      _Item : redirected to composition child ZI_SalesOrderItemTP
}`, 'BO interface projection')}
${C('bdef', `
interface;

define behavior for ZI_SalesOrderTP alias SalesOrder
{
  use create;
  use update;
  use delete;
  use action release;
  use association _Item { create; }
}`, 'Interface BDEF')}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Using a DDIC-based view as root. RAP requires CDS view entities for new BOs.', 'Forgetting the parent key in the child: the to-parent ON condition cannot be built.', 'Putting @UI annotations here. Every service on top then inherits them.', 'Using the per-instance field (localInstanceLastChangedAt) as <code>total etag</code>. The total ETag must change when any entity of the BO changes; use a separate root field annotated @Semantics.systemDateTime.lastChangedAt.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 05 */
  HUB.page('projection-views', function () {
    return {
      n: '05', title: 'Projection and Consumption Views', group: 'CDS Data Model',
      intro: 'Projection views shape one service on top of a BO: provider contract, redirected compositions, text and value help, search, virtual elements, and the projection BDEF that decides which operations the service exposes.',
      env: [E('doc'), E('rel', 'projection features grow with releases')],
      ir: 4, irNote: 'Redirected associations and provider contracts are common.', df: 3, dfNote: '',
      takeaways: ['<code>provider contract transactional_query</code> for UI and Web API services on a BO; it is the default if none is specified.', 'Only three provider contracts exist: TRANSACTIONAL_QUERY, TRANSACTIONAL_INTERFACE, ANALYTICAL_QUERY.', 'Compositions must be redirected: <code>redirected to composition child</code> and <code>redirected to parent</code>.', 'A projection view can only select fields of its base (plus virtual elements and new associations); it cannot add joins.', 'The projection BDEF uses <code>use create</code>, <code>use action</code> etc. to expose base operations.'],
      concepts: ['provider contract', 'redirected to', 'virtual element', 'value help', '@Search', 'use action'],
      related: ['interface-views', 'behavior-definition', 'metadata-extensions', 'service-definition', 'advanced-concepts'],
      keywords: ['provider contract', 'transactional_query', 'transactional_interface', 'analytical_query', 'redirected to composition child', 'redirected to parent', 'virtual', '@ObjectModel.virtualElementCalculatedBy', 'use create', 'use action'],
      sources: [['ABAP Keyword Docs: CDS projection views', KD + 'ABENCDS_PV.html'], ['ABAP Keyword Docs: provider contract', KD + 'ABENCDS_PV_PROVIDER_CONTRACT.html'], ['ABAP Keyword Docs: Projection BDEF', KD + 'ABENBDL_PROJECTION_BO.html'], ['ABAP Keyword Docs: Virtual elements', KD + 'ABENCDS_PV_ELEMENT_VIRTUAL.html']],
      sections: [
        { id: 'contracts', t: 'Provider contracts', h: `
${T(['Contract', 'Use', 'Notes'],
  [['<code>transactional_query</code>', 'UI services and Web APIs on a transactional BO', 'Default when no contract is specified for a transactional projection'],
   ['<code>transactional_interface</code>', 'RAP BO interface (stable layer for other developers)', 'Fewer features allowed (no UI-specific additions)'],
   ['<code>analytical_query</code>', 'Analytical queries (successor for @Analytics.query views)', 'Not for transactional RAP']])}
${CO('fix', 'There is no "provider contract transactional"', `<p>Candidates often say "provider contract transactional". The valid values are exactly the three above. Child projection entities inherit the contract from the root projection and must not specify one. ${E('doc')}</p>`)}` },
        { id: 'example', t: 'Complete projection example', h: `
${C('cds', `
@AccessControl.authorizationCheck: #CHECK
@Metadata.allowExtensions: true
@Search.searchable: true
@EndUserText.label: 'Sales order (UI)'
define root view entity ZC_SalesOrder
  provider contract transactional_query
  as projection on ZR_SalesOrder
{
  key SalesOrderUUID,
      @Search.defaultSearchElement: true
      SalesOrder,
      @Consumption.valueHelpDefinition: [{ entity: { name: 'I_Customer', element: 'Customer' } }]
      @ObjectModel.text.element: ['CustomerName']
      @Search.defaultSearchElement: true
      SoldToParty,
      _Customer.CustomerName as CustomerName,
      SalesOrganization,
      NetAmount,
      @Consumption.valueHelpDefinition: [{ entity: { name: 'I_Currency', element: 'Currency' } }]
      CurrencyCode,
      OverallStatus,
      @ObjectModel.virtualElementCalculatedBy: 'ABAP:ZCL_SO_VIRTUAL_ELEMENTS'
      virtual StatusCriticality : abap.int1,
      LocalLastChangedAt,

      _Item : redirected to composition child ZC_SalesOrderItem,
      _Customer
}`, 'ZC_SalesOrder: UI projection')}
${C('cds', `
@AccessControl.authorizationCheck: #CHECK
@Metadata.allowExtensions: true
@EndUserText.label: 'Sales order item (UI)'
define view entity ZC_SalesOrderItem
  as projection on ZR_SalesOrderItem
{
  key ItemUUID,
      SalesOrderUUID,
      ItemNo,
      @Consumption.valueHelpDefinition: [{ entity: { name: 'I_Product', element: 'Product' } }]
      Product,
      Quantity,
      QuantityUnit,
      NetAmount,
      CurrencyCode,
      LocalLastChangedAt,

      _Header : redirected to parent ZC_SalesOrder,
      _Product
}`, 'ZC_SalesOrderItem: child projection (no provider contract)')}` },
        { id: 'redirect', t: 'Redirected associations', h: `
${T(['Syntax', 'Meaning'],
  [['<code>_Item : redirected to composition child ZC_SalesOrderItem</code>', 'The composition now points to the projection of the child'],
   ['<code>_Header : redirected to parent ZC_SalesOrder</code>', 'The to-parent association points to the projection of the parent'],
   ['<code>_Product : redirected to ZC_Product</code>', 'A normal association now targets another projection']])}
${CO('warn', 'Why redirection is mandatory for compositions', `<p>If the projection kept <code>_Item</code> pointing at ZR_SalesOrderItem, the service would expose an entity outside the projection layer and the composition tree of the projected BO would be incomplete. The compiler requires the redirection for compositions and to-parent associations that are exposed. ${E('doc')}</p>`)}` },
        { id: 'virtual', t: 'Virtual elements', h: `
${C('abap', `
CLASS zcl_so_virtual_elements DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_sadl_exit_calc_element_read.
ENDCLASS.

CLASS zcl_so_virtual_elements IMPLEMENTATION.
  METHOD if_sadl_exit_calc_element_read~get_calculation_info.
    " tell SADL which real fields are needed to calculate the virtual one
    IF iv_entity = 'ZC_SALESORDER'.
      LOOP AT it_requested_calc_elements ASSIGNING FIELD-SYMBOL(<lv_elem>).
        IF <lv_elem> = 'STATUSCRITICALITY'.
          INSERT CONV #( 'OVERALLSTATUS' ) INTO TABLE et_requested_orig_elements.
        ENDIF.
      ENDLOOP.
    ENDIF.
  ENDMETHOD.

  METHOD if_sadl_exit_calc_element_read~calculate.
    DATA lt_so TYPE STANDARD TABLE OF zc_salesorder WITH DEFAULT KEY.
    lt_so = CORRESPONDING #( it_original_data ).
    LOOP AT lt_so ASSIGNING FIELD-SYMBOL(<ls_so>).
      <ls_so>-StatusCriticality = SWITCH #( <ls_so>-OverallStatus
                                    WHEN 'R' THEN 3    " released: positive
                                    WHEN 'B' THEN 1    " blocked: negative
                                    ELSE 2 ).
    ENDLOOP.
    ct_calculated_data = CORRESPONDING #( lt_so ).
  ENDMETHOD.
ENDCLASS.`, 'Virtual element calculation class')}
${CO('warn', 'Virtual elements cost performance', `<p>The calculation runs in ABAP after the SQL read, for every row of every page. You cannot filter or sort on a virtual element in the database. Prefer a CDS expression (CASE) when the logic allows it. ${E('obs')}</p>`)}` },
        { id: 'projection-bdef', t: 'Projection BDEF', h: `
${C('bdef', `
projection;
strict ( 2 );
use draft;
use side effects;

define behavior for ZC_SalesOrder alias SalesOrder
{
  use create;
  use update;
  use delete;

  use action release;
  use action Edit;
  use action Activate;
  use action Discard;
  use action Resume;
  use action Prepare;

  use association _Item { create; with draft; }
}

define behavior for ZC_SalesOrderItem alias Item
{
  use update;
  use delete;

  use association _Header { with draft; }
}`, 'Projection BDEF exposing a subset of the base behavior')}
${UL(['An operation not listed with <code>use</code> is not available in this service, even if the base BO has it.', 'A projection can define its own actions and functions (implemented in a projection behavior pool) and augmentation, and can restrict field properties further.', 'Authorization is inherited from the base BO; new projection actions need their own authorization control.'])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Specifying a provider contract on a child projection: syntax error.', 'Forgetting <code>@Metadata.allowExtensions: true</code> on the projection view: a metadata extension for that view cannot be activated.', 'Forgetting <code>use association _Item { create; }</code> in the projection BDEF: the Create button for items disappears in Fiori.', 'Joining in a projection view: not possible. Add the association in the interface view and expose a field via path.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 06 */
  HUB.page('associations-compositions', function () {
    return {
      n: '06', title: 'Associations and Compositions', group: 'CDS Data Model',
      intro: 'Compositions define what belongs to the business object and share its lifecycle. Associations point to independent data. The difference drives deep insert, cascading delete, locking and draft.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'Classic: "when composition, when association?"', df: 3, dfNote: '',
      takeaways: ['Composition = lifecycle dependency: the child cannot exist without the parent; deleting the parent deletes the children.', 'Every composition child needs <code>association to parent</code>, and the BDEF must enable create for the composition (<code>association _Item { create; }</code>) for deep create.', 'Associations to other BOs or master data are read-only paths: navigation and $expand, no deep create through them.', 'Cross-BO associations can be create-enabled only with explicit authorization methods.', 'Deep levels need a path to the lock master for <code>lock dependent by</code>.'],
      concepts: ['composition', 'association to parent', 'cba', 'rba', 'deep insert', 'cascading delete'],
      related: ['interface-views', 'behavior-definition', 'eml', 'draft', 'odata-v2-v4'],
      keywords: ['composition', 'association to parent', 'create by association', 'read by association', 'deep insert', 'cascading delete', 'cardinality', 'cross-BO association'],
      sources: [['ABAP Keyword Docs: CDS composition', KD + 'ABENCDS_COMPOSITION_V2.html'], ['ABAP Keyword Docs: BDEF association', KD + 'ABENBDL_ASSOCIATION.html'], ['ABAP Keyword Docs: create-by-association operation', KD + 'ABENRAP_CBA_OPERATION_GLOSRY.html']],
      sections: [
        { id: 'compare', t: 'Composition vs association', h: `
${T(['Aspect', 'Composition', 'Association'],
  [['Meaning', 'Part of the BO; parent-child', 'Reference to independent data'],
   ['CDS syntax', '<code>composition [0..*] of Child as _Child</code> + <code>association to parent</code> in child', '<code>association [0..1] to Target as _T on ...</code>'],
   ['Lifecycle', 'Child created via parent (cba), deleted with parent', 'Independent'],
   ['Deep create (OData deep insert / EML cba)', 'Yes, when create-enabled in BDEF', 'No (except create-enabled cross-BO associations)'],
   ['Delete of parent', 'Children deleted by the framework (managed)', 'Target untouched'],
   ['Locking', 'Child usually <code>lock dependent by _Parent</code>', 'Separate BO with own locks'],
   ['Draft', 'Children are in the same draft', 'Not part of the draft'],
   ['Cardinality', 'Typically [0..*] or [0..1]', 'Any; [0..1]/[1..1] for master data']])}` },
        { id: 'syntax', t: 'BDEF side of a composition', h: `
${C('bdef', `
managed implementation in class zbp_r_salesorder unique;
strict ( 2 );

define behavior for ZR_SalesOrder alias SalesOrder
persistent table zso_head
lock master
authorization master ( instance )
etag master LocalLastChangedAt
{
  create;
  update;
  delete;
  association _Item { create; }
}

define behavior for ZR_SalesOrderItem alias Item
persistent table zso_item
lock dependent by _Header
authorization dependent by _Header
etag master LocalLastChangedAt
{
  update;
  delete;
  field ( readonly ) SalesOrderUUID;
  association _Header;
}`, 'Composition enabled for create-by-association')}
${UL(['<code>association _Item { create; }</code> enables cba (create item through header). Items have no own <code>create</code>: they can only be created through the parent.', '<code>association _Header;</code> in the child is needed so lock/authorization dependency can follow it.', 'The parent key field in the child is readonly: the framework fills it from the parent during cba.'])}` },
        { id: 'deep-insert', t: 'Deep insert', h: `
<p><b>OData V4</b>: a POST on the root with the composition inline creates root and children in one request.</p>
${C('http', `
POST /sap/opu/odata4/sap/zui_salesorder_o4/srvd/sap/zui_salesorder/0001/SalesOrder
Content-Type: application/json

{
  "SoldToParty": "0000100001",
  "CurrencyCode": "EUR",
  "_Item": [
    { "Product": "TG11", "Quantity": 2, "QuantityUnit": "PC" },
    { "Product": "TG12", "Quantity": 1, "QuantityUnit": "PC" }
  ]
}`, 'OData V4 deep insert (non-draft service)')}
<p><b>EML</b>: CREATE plus CREATE BY \\_Item with <code>%cid_ref</code> in the same MODIFY (see ${L('rap-fundamentals', 'Fundamentals')}). The runtime calls create for the root and cba for the items within one RAP transaction.</p>
${CO('warn', 'Draft services', `<p>In a draft-enabled service, Fiori Elements does not use deep insert: it creates the root draft, then items one by one via cba on the draft. Deep insert still works for API clients if the request targets drafts correctly, but check your binding and scenario. ${E('obs')}</p>`)}` },
        { id: 'delete', t: 'Cascading delete', h: `
${UL(['Managed: deleting the root deletes all composition children (and their children) in the buffer and the database. You do not code this.', 'Unmanaged: you must delete children yourself in the root delete method or the save.', 'If a child must block the deletion (e.g. an item already delivered), check it in a validation on the root triggered by delete or with instance feature control on <code>%delete</code>.'])}
${CO('note', 'Delete triggers', `<p>A validation can use <code>delete</code> as trigger operation (<code>validation CheckDeletion on save { delete; }</code>). ${E('doc')} ${E('rel', 'check older releases')} Instance feature control on <code>%delete</code> blocks the delete earlier, in the interaction phase, and greys out the Delete button.</p>`)}` },
        { id: 'examples', t: 'Seven business examples', h: `
${T(['Scenario', 'Composition', 'Association', 'Reason'],
  [['Sales order → items', 'Items', 'Customer, Product', 'Items have no meaning without the order'],
   ['Purchase requisition → items → account assignments', 'Items, account assignments (3 levels)', 'Supplier, Material, Cost center', 'Account assignment belongs to the item'],
   ['Travel → bookings → supplements', 'Bookings, supplements', 'Agency, Customer, Flight', 'Classic /DMO/ flight reference scenario'],
   ['Maintenance order → operations → components', 'Operations, components', 'Equipment, Work center', 'Operations are created with the order'],
   ['Journal entry request → line items', 'Line items', 'G/L account, Company code', 'Items must balance with the header'],
   ['Vendor change request → bank details', 'Bank detail lines', 'Supplier (master)', 'The request owns its proposed changes; the supplier is the target'],
   ['Approval rule → conditions', 'Condition rows', 'Users, Plants', 'Conditions only exist inside the rule']])}` },
        { id: 'deep-levels', t: 'Three levels and the to-root path', h: `
${C('bdef', `
define behavior for ZR_ScheduleLine alias ScheduleLine
persistent table zso_schedl
lock dependent by _SalesOrder
authorization dependent by _SalesOrder
etag master LocalLastChangedAt
{
  update;
  delete;
  field ( readonly ) SalesOrderUUID, ItemUUID;
  association _Item;
  association _SalesOrder;
}`, 'Grandchild depending on the root via a to-root association')}
<p>The grandchild view needs an additional association to the root (<code>_SalesOrder</code>) because the lock master is not its parent. ${E('doc')}</p>` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Modelling master data as a composition child ("product as child of order"): deleting the order would delete the product.', 'Missing <code>{ create; }</code> on the association in the BDEF, then wondering why cba fails with "operation not enabled".', 'Child BDEF has its own <code>create;</code>: not allowed for composition children in strict mode; create goes through the parent.', 'Forgetting the redirect in the projection (see page 05).'])}` }
      ]
    };
  });
})();
