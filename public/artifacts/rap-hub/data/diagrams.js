/* Original interactive diagrams. Node: [id,x,y,w,h,label,tip,link,kind]. Edge: [from,to,label,kind,via]. */
(function () {
  var d = HUB.diag;

  d('arch', {
    title: 'RAP architecture: from table to Fiori app', w: 900, h: 400,
    sub: 'Read bottom-up for the data model, top-down for a request. The behavior layer sits beside the CDS layer, not on top of it.',
    zones: [[10, 10, 880, 92, 'Consume'], [10, 112, 880, 92, 'Business service provisioning'], [10, 214, 880, 176, 'Business object']],
    nodes: [
      ['ui', 30, 40, 180, 50, 'Fiori Elements app\n~or Web API client', 'Consumer. Reads $metadata and annotations, sends OData V4 requests (often $batch).', 'fiori-elements', 'ui'],
      ['ep', 250, 40, 200, 50, 'OData endpoint\n~/sap/opu/odata4/...', 'Created when the service binding is published. Protocol layer handled by the SADL/RAP runtime, not by your code.', 'service-binding', 'fw'],
      ['sb', 250, 140, 200, 50, 'Service binding\n~OData V2/V4, UI or Web API', 'Binds the service definition to a protocol and binding type. One definition can have several bindings.', 'service-binding', 'dev'],
      ['sd', 490, 140, 190, 50, 'Service definition\n~expose ... as ...', 'Lists which projection entities are exposed and under which alias. No logic.', 'service-definition', 'dev'],
      ['mde', 720, 140, 160, 50, 'Metadata extension\n~@UI annotations', 'UI annotations kept outside the view. Needs @Metadata.allowExtensions: true on the projection view.', 'metadata-extensions', 'dev'],
      ['pv', 490, 236, 190, 50, 'Projection view\n~provider contract', 'Service-specific projection. Redirects compositions, adds UI/search annotations and virtual elements.', 'projection-views', 'dev'],
      ['pb', 720, 236, 160, 50, 'Projection BDEF\n~use create, use action', 'Selects which base operations the service exposes. Can add projection-only actions and augmentation.', 'behavior-definition', 'dev'],
      ['iv', 490, 320, 190, 50, 'Interface / root view\n~define root view entity', 'Data model of the BO: keys, associations, compositions, semantic annotations.', 'interface-views', 'dev'],
      ['bd', 720, 320, 160, 50, 'Behavior definition\n~managed | unmanaged', 'Declares operations, locking, ETag, authorization, numbering, draft, determinations, validations, actions.', 'behavior-definition', 'dev'],
      ['bp', 250, 320, 200, 50, 'Behavior pool\n~ABAP class, local types', 'Handler classes (interaction phase) and the saver class (save sequence).', 'behavior-implementation', 'dev'],
      ['db', 30, 320, 180, 50, 'Database tables\n~active + draft', 'Persistent table (managed) or legacy API/tables (unmanaged). Draft tables when draft is enabled.', 'managed-rap', 'db']
    ],
    edges: [['ui', 'ep', 'HTTP'], ['ep', 'sb', ''], ['sb', 'sd', ''], ['sd', 'pv', 'exposes'], ['mde', 'pv', 'annotates', 'dash'], ['pb', 'pv', 'behaviour of', 'dash'], ['pv', 'iv', 'projection on'], ['bd', 'iv', 'behaviour of', 'dash'], ['pb', 'bd', 'reuses'], ['bd', 'bp', 'implementation in class'], ['bp', 'db', 'save'], ['iv', 'db', 'select from', 'dash', [[585, 385], [120, 385]]]]
  });

  d('vdm', {
    title: 'VDM categories vs BO composition', w: 900, h: 300,
    sub: 'COMPOSITE is a VDM view type (@VDM.viewType). COMPOSITION is a parent-child relationship inside a business object. They are unrelated concepts.',
    zones: [[10, 10, 520, 280, 'VDM view types (@VDM.viewType)'], [545, 10, 345, 280, 'BO structure (CDS keywords)']],
    nodes: [
      ['c', 30, 40, 220, 46, 'CONSUMPTION\n~C_ views, app specific', 'Top layer, shaped for one app or API. In RAP usually the projection view.', 'projection-views', 'ui'],
      ['t', 290, 40, 220, 46, 'TRANSACTIONAL\n~R_ / I_ views with BDEF', 'View type used for transactional processing: the interface layer a BDEF is defined on.', 'interface-views', 'fw'],
      ['co', 30, 130, 220, 46, 'COMPOSITE\n~I_ views combining basics', 'Combines BASIC views via associations/joins. Reusable, not app specific.', 'cds-architecture', 'fw'],
      ['b', 30, 220, 220, 46, 'BASIC\n~I_ views on one table', 'Close to the table, one entity per view, semantic names and keys.', 'cds-architecture', 'db'],
      ['r', 580, 40, 280, 46, 'Root entity\n~define root view entity', 'Top node of the composition tree; carries lock master and usually the draft actions.', 'associations-compositions', 'dev'],
      ['ch', 580, 130, 280, 46, 'Child entity\n~association to parent', 'Lifecycle depends on the root. Deleting the root deletes it. Created by create-by-association.', 'associations-compositions', 'dev'],
      ['as', 580, 220, 280, 46, 'Associated entity\n~association [0..1] to Product', 'Independent lifecycle. Read via association only; no deep create through it.', 'associations-compositions', 'db']
    ],
    edges: [['c', 't', 'built on'], ['t', 'co', 'uses', 'dash'], ['co', 'b', 'combines'], ['r', 'ch', 'composition [0..*]'], ['ch', 'as', 'association', 'dash']]
  });

  d('composition', {
    title: 'Sales order composition tree', w: 900, h: 330,
    sub: 'The composition tree defines the BO. Associations to Product and Customer point outside it.',
    zones: [[10, 10, 560, 310, 'Business object ZR_SalesOrder']],
    nodes: [
      ['so', 30, 40, 240, 56, 'SalesOrder (root)\n~lock master, total etag, draft', 'Root view entity. Lock and authorization master. Draft actions are defined here.', 'associations-compositions', 'dev'],
      ['it', 30, 140, 240, 56, 'SalesOrderItem (child)\n~lock/auth dependent by _Header', 'composition [0..*] of from the root. Must declare association to parent.', 'associations-compositions', 'dev'],
      ['sl', 30, 240, 240, 56, 'ScheduleLine (grandchild)\n~association _Header for lock', 'Deeper levels need a path to the lock master (to-root association) for lock dependent.', 'associations-compositions', 'dev'],
      ['tx', 310, 140, 240, 56, 'SalesOrderText (child)\n~composition [0..*]', 'A second child under the same root. Siblings are independent of each other.', 'associations-compositions', 'dev'],
      ['pr', 640, 140, 220, 56, 'Product\n~separate BO / master data', 'Association [1..1] from the item. Reading via $expand works; creating a product through it does not.', 'associations-compositions', 'db'],
      ['cu', 640, 40, 220, 56, 'Customer\n~separate BO / master data', 'Association from the root. Validate the reference in a validation, not via composition.', 'validations', 'db']
    ],
    edges: [['so', 'it', 'composition [0..*]'], ['it', 'sl', 'composition [0..*]'], ['so', 'tx', 'composition', '', [[430, 68]]], ['it', 'pr', 'association [1..1]', 'dash', [[300, 168], [300, 120], [600, 120], [600, 168]]], ['so', 'cu', 'association [1..1]', 'dash']]
  });

  d('managed-flow', {
    title: 'Managed BO: who does what', w: 900, h: 360,
    sub: 'Green boxes are the only code you write in a pure managed BO. The framework owns the buffer, locking (with lock master), and the SQL.',
    zones: [[10, 10, 880, 165, 'Interaction phase'], [10, 185, 880, 165, 'Save sequence (COMMIT ENTITIES / end of OData request)']],
    nodes: [
      ['rq', 30, 50, 150, 50, 'Request\n~OData or EML', 'MODIFY/READ arrive via OData (SADL) or EML in ABAP.', 'eml', 'ui'],
      ['au', 210, 50, 160, 50, 'Auth + features\n~your methods', 'get_global_authorizations / get_instance_authorizations / get_instance_features, if declared.', 'authorization-feature-control', 'dev'],
      ['cr', 400, 50, 170, 50, 'Framework CRUD\n~lock, read, modify buffer', 'Create, update, delete, read, lock and rba/cba are provided by the framework.', 'managed-rap', 'fw'],
      ['dm', 600, 50, 270, 50, 'Determinations on modify\n~your methods', 'Run after the triggering modification, still in interaction phase.', 'determinations', 'dev'],
      ['fz', 30, 230, 160, 50, 'finalize\n~on-save determinations', 'Framework calls your on-save determinations here. Can still modify the buffer.', 'luw-save-sequence', 'fw'],
      ['cb', 220, 230, 170, 50, 'check_before_save\n~validations', 'Framework calls your validations here. Any failed key stops the save.', 'validations', 'fw'],
      ['an', 420, 230, 150, 50, 'adjust_numbers\n~late numbering only', 'Only if late numbering is declared. Final keys are drawn here.', 'numbering', 'dev'],
      ['sv', 600, 230, 140, 50, 'save\n~framework SQL', 'Framework writes the persistent and draft tables.', 'managed-rap', 'fw'],
      ['db', 770, 230, 100, 50, 'DB', 'Active tables written in the same DB LUW.', 'luw-save-sequence', 'db']
    ],
    edges: [['rq', 'au', ''], ['au', 'cr', ''], ['cr', 'dm', 'triggers'], ['dm', 'fz', 'COMMIT', 'dash', [[735, 140], [110, 140]]], ['fz', 'cb', ''], ['cb', 'an', ''], ['an', 'sv', ''], ['sv', 'db', '']]
  });

  d('unmanaged-flow', {
    title: 'Unmanaged BO: you own buffer and persistence', w: 900, h: 360,
    sub: 'In unmanaged non-draft BOs the framework calls no determinations or validations, and does not call the instance authorization method.',
    zones: [[10, 10, 880, 165, 'Interaction phase: your handler class(es)'], [10, 185, 880, 165, 'Save sequence: your saver class']],
    nodes: [
      ['rq', 30, 50, 140, 50, 'Request\n~OData or EML', 'The RAP runtime dispatches each operation to your handler methods.', 'eml', 'ui'],
      ['lk', 200, 50, 140, 50, 'lock\n~your method', 'Called for modifying operations on the lock master. Typically wraps an ENQUEUE function module.', 'unmanaged-rap', 'dev'],
      ['md', 370, 50, 200, 50, 'create / update / delete\n~rba / cba / actions', 'You write the instance data into your own transactional buffer (often a static table in a buffer class).', 'unmanaged-rap', 'dev'],
      ['bf', 600, 50, 270, 50, 'Your transactional buffer\n~static tables / legacy buffer', 'Must survive across handler calls in one request and be reset in cleanup.', 'unmanaged-rap', 'db'],
      ['fz', 30, 230, 140, 50, 'finalize\n~optional', 'Last chance to derive data before checks. Optional in unmanaged.', 'luw-save-sequence', 'dev'],
      ['cb', 200, 230, 160, 50, 'check_before_save\n~optional', 'Put consistency checks here; report failed and reported keys.', 'luw-save-sequence', 'dev'],
      ['an', 390, 230, 150, 50, 'adjust_numbers\n~if late numbering', 'Mandatory with late numbering. Fill mapped with the final keys.', 'numbering', 'dev'],
      ['sv', 570, 230, 150, 50, 'save\n~mandatory', 'Call the legacy API or write the tables. No COMMIT WORK.', 'unmanaged-rap', 'dev'],
      ['cl', 750, 230, 120, 50, 'cleanup\n~reset buffer', 'Called at the end of the save sequence and after ROLLBACK ENTITIES.', 'luw-save-sequence', 'dev']
    ],
    edges: [['rq', 'lk', ''], ['lk', 'md', ''], ['md', 'bf', 'writes'], ['bf', 'fz', 'COMMIT', 'dash', [[735, 140], [100, 140]]], ['fz', 'cb', ''], ['cb', 'an', ''], ['an', 'sv', ''], ['sv', 'cl', '']]
  });

  d('mus-flow', {
    title: 'Managed with unmanaged save', w: 900, h: 300,
    sub: 'The framework keeps the buffer, locking and determinations/validations. You replace only the persistence step with save_modified.',
    nodes: [
      ['rq', 20, 40, 150, 50, 'Request', 'OData or EML modify requests.', 'eml', 'ui'],
      ['fb', 200, 40, 200, 50, 'Framework buffer\n~managed CRUD', 'Managed runtime handles create/update/delete in its buffer.', 'managed-rap', 'fw'],
      ['dv', 430, 40, 220, 50, 'Determinations, validations\n~your methods', 'Same timing as pure managed: on modify, finalize, check_before_save.', 'determinations', 'dev'],
      ['an', 680, 40, 200, 50, 'adjust_numbers\n~only with late numbering', 'With late numbering, draw final keys here. If a BAPI creates the document, call it here.', 'numbering', 'dev'],
      ['sm', 200, 180, 260, 60, 'save_modified\n~create / update / delete parameters', 'Receives the changed instances. By default only keys and changed fields; with full data passes all fields.', 'managed-unmanaged-save', 'dev'],
      ['api', 520, 180, 170, 60, 'BAPI / FM / UPDATE TASK\n~legacy persistence', 'Allowed here: the late save phase. Never COMMIT WORK.', 'luw-save-sequence', 'db'],
      ['cu', 720, 180, 160, 60, 'cleanup\n~only with "and cleanup"', 'Optional method, only when the BDEF says with unmanaged save and cleanup.', 'managed-unmanaged-save', 'dev']
    ],
    edges: [['rq', 'fb', ''], ['fb', 'dv', ''], ['dv', 'an', ''], ['an', 'sm', 'late save', 'dash', [[780, 140], [330, 140]]], ['sm', 'api', 'calls'], ['api', 'cu', '']]
  });

  d('save-seq', {
    title: 'RAP save sequence (unmanaged saver view)', w: 900, h: 330,
    sub: 'Early save phase: finalize, check_before_save (and cleanup_finalize on failure). Late save phase: adjust_numbers, save. Then cleanup. After the late phase starts there is no way back.',
    zones: [[10, 10, 400, 200, 'Early save phase (can fail)'], [425, 10, 465, 200, 'Late save phase (must not fail)']],
    nodes: [
      ['ce', 30, 240, 180, 50, 'COMMIT ENTITIES\n~or end of OData request', 'Starts the save sequence for every BO with changes in the buffer.', 'eml', 'ui'],
      ['fz', 30, 50, 160, 54, 'finalize\n~derive, may modify buffer', 'First saver method. Managed: on-save determinations run here. Has failed and reported (LATE).', 'luw-save-sequence', 'fw'],
      ['cb', 220, 50, 170, 54, 'check_before_save\n~validate, no changes', 'Managed: validations run here. Any failed entry cancels the save.', 'validations', 'fw'],
      ['cf', 120, 140, 200, 50, 'cleanup_finalize\n~only if early phase failed', 'Called when finalize or check_before_save report failures. No parameters. Undo what finalize did.', 'luw-save-sequence', 'err'],
      ['an', 445, 50, 170, 54, 'adjust_numbers\n~late numbering only', 'Draws final keys, fills mapped with %pre/%tmp. Point of no return already passed.', 'numbering', 'fw'],
      ['sv', 640, 50, 120, 54, 'save\n~write data', 'Writes to DB or calls update FMs. save_modified in managed with additional/unmanaged save.', 'luw-save-sequence', 'fw'],
      ['db', 785, 50, 90, 54, 'DB commit\n~by framework', 'The framework triggers the commit. You never COMMIT WORK in a RAP BO.', 'luw-save-sequence', 'db'],
      ['cl', 640, 150, 235, 50, 'cleanup\n~reset transactional buffer', 'Last method. Also called after ROLLBACK ENTITIES.', 'luw-save-sequence', 'fw'],
      ['ia', 260, 240, 260, 50, 'Back to interaction phase\n~buffer kept, messages returned', 'The buffer is not discarded: the consumer must fix the data or call ROLLBACK ENTITIES.', 'error-handling', 'err']
    ],
    edges: [['ce', 'fz', '', '', [[120, 210]]], ['fz', 'cb', ''], ['cb', 'an', 'no failed'], ['an', 'sv', ''], ['sv', 'db', ''], ['db', 'cl', '', '', [[830, 175]]], ['cb', 'cf', 'failed', 'err'], ['fz', 'cf', 'failed', 'err'], ['cf', 'ia', '', 'err']]
  });

  d('luw', {
    title: 'RAP LUW, SAP LUW and DB LUW', w: 900, h: 300,
    sub: 'One RAP transaction runs inside one SAP LUW. The framework issues the commit; COMMIT WORK and ROLLBACK WORK are forbidden while RAP owns the transaction.',
    zones: [[10, 10, 880, 280, 'SAP LUW (one COMMIT WORK issued by the RAP framework)']],
    nodes: [
      ['m', 40, 60, 360, 70, 'Modify phase\n~interaction + early save phase\n~no DB writes, sRFC/aRFC allowed', 'Controlled SAP LUW modify phase. DB modifications and update task registration are not allowed.', 'luw-save-sequence', 'ph'],
      ['s', 460, 60, 400, 70, 'Save phase = late save phase\n~DB writes, UPDATE TASK, bgRFC, RAISE ENTITY EVENT\n~no COMMIT WORK', 'Only phase where persistence is allowed. Checked by the controlled SAP LUW when the checkpoint is active.', 'luw-save-sequence', 'ph'],
      ['r', 40, 180, 360, 70, 'RAP LUW\n~buffer from first MODIFY to COMMIT/ROLLBACK ENTITIES', 'Starts when data is written to the transactional buffer, ends with COMMIT ENTITIES or ROLLBACK ENTITIES.', 'transactional-lifecycle', 'fw'],
      ['d', 460, 180, 400, 70, 'DB LUW\n~implicit DB commits possible in modify phase,\n~final DB commit with the SAP LUW commit', 'Work processes switch may cause DB commits, which is why no DB writes are allowed before the save phase.', 'luw-save-sequence', 'db']
    ],
    edges: [['m', 's', 'point of no return'], ['r', 'm', '', 'dash'], ['d', 's', '', 'dash']]
  });

  d('late-num', {
    title: 'Late numbering: %pid to final key', w: 900, h: 300,
    sub: 'The consumer only ever sees %pid (or %cid) during the interaction phase. Final keys arrive in MAPPED LATE / via CONVERT KEY after the save.',
    nodes: [
      ['c', 20, 40, 170, 56, 'CREATE with %cid\n~no key supplied', 'Consumer sends %cid. With late numbering the framework/you assign a preliminary %pid.', 'numbering', 'ui'],
      ['b', 220, 40, 200, 56, 'Buffer instance\n~%pid + preliminary key', 'Identified by %pid (type ABP_BEHV_PID) and possibly a preliminary key (%pre).', 'numbering', 'fw'],
      ['ch', 450, 40, 200, 56, 'Child via cba\n~parent %pid', 'With late numbering on the parent, the direct child must also use late numbering.', 'numbering', 'dev'],
      ['an', 220, 170, 200, 60, 'adjust_numbers\n~draw number range', 'Late save phase. Fill mapped: %pre (preliminary) → %key (final). Children follow the parent key.', 'numbering', 'dev'],
      ['ml', 450, 170, 200, 60, 'MAPPED LATE\n~%pre and %tmp', 'COMMIT ENTITIES ... MAPPED LATE or CONVERT KEY OF ... FROM TEMPORARY gives the final key to the consumer.', 'eml', 'fw'],
      ['dr', 690, 100, 190, 60, 'Draft table\n~DRAFTUUID key field', 'With late numbering and draft, the draft table gets a DRAFTUUID raw(16) key field.', 'draft', 'db']
    ],
    edges: [['c', 'b', ''], ['b', 'ch', 'cba'], ['b', 'an', 'COMMIT'], ['an', 'ml', ''], ['ch', 'dr', 'draft?', 'dash']]
  });

  d('early-num', {
    title: 'Early numbering options', w: 900, h: 250,
    sub: 'Early numbering means the final key is known during the interaction phase.',
    nodes: [
      ['ext', 20, 40, 260, 70, 'External numbering\n~consumer passes key in CREATE', 'Key field not readonly. Duplicate keys are rejected by the framework in managed BOs.', 'numbering', 'ui'],
      ['mng', 320, 40, 260, 70, 'numbering : managed\n~UUID keys, managed BO', 'Framework fills a raw(16) UUID key at create. No code.', 'numbering', 'fw'],
      ['ear', 620, 40, 260, 70, 'early numbering\n~method earlynumbering_create', 'You draw the number (number range object) and return it in mapped.', 'numbering', 'dev'],
      ['un', 320, 160, 260, 60, 'Unmanaged create\n~you set the key', 'In unmanaged BOs early numbering is your create method assigning the key.', 'unmanaged-rap', 'dev']
    ],
    edges: [['mng', 'un', 'unmanaged equivalent', 'dash']]
  });

  d('draft-lifecycle', {
    title: 'Draft lifecycle', w: 900, h: 330,
    sub: 'Draft actions are defined on the lock master. Activate runs Prepare implicitly. Activate, Discard and Prepare call no authorization methods.',
    nodes: [
      ['act', 30, 130, 170, 60, 'Active instance\n~active table', 'The persisted version. ETag and lock apply here.', 'draft', 'db'],
      ['new', 30, 20, 170, 50, 'New (create)\n~draft created directly', 'Create on a draft-enabled BO with %is_draft = true creates only a draft.', 'draft', 'ui'],
      ['ed', 250, 130, 140, 60, 'Edit\n~exclusive lock', 'Copies the active instance into the draft table and sets an exclusive lock. The framework checks the authorization control for create (same for Resume).', 'draft', 'fw'],
      ['dr', 440, 130, 170, 60, 'Draft instance\n~draft table, %is_draft', 'Every PATCH writes the draft immediately (draft save per request). Determinations on modify run.', 'draft', 'fw'],
      ['pr', 660, 40, 210, 60, 'Prepare\n~draft determine action', 'Runs the validations and on-save determinations assigned to it on the draft.', 'draft', 'dev'],
      ['ac', 660, 140, 210, 60, 'Activate\n~optimized', 'Runs Prepare, copies draft to active, deletes the draft, triggers the save sequence.', 'draft', 'fw'],
      ['ds', 440, 250, 170, 50, 'Discard\n~delete draft', 'Removes the draft and releases the lock. Active data unchanged.', 'draft', 'err'],
      ['rs', 660, 250, 210, 50, 'Resume\n~after lock expiry', 'Re-acquires the exclusive lock for an existing draft whose lock expired.', 'draft', 'fw']
    ],
    edges: [['new', 'dr', 'create draft', '', [[525, 45]]], ['act', 'ed', ''], ['ed', 'dr', ''], ['dr', 'pr', ''], ['dr', 'ac', ''], ['ac', 'act', 'save', '', [[765, 225], [115, 225]]], ['dr', 'ds', ''], ['rs', 'dr', '', 'dash']]
  });

  d('draft-vs-active', {
    title: 'Draft vs non-draft request handling', w: 900, h: 280,
    sub: 'Without draft each request ends in the save sequence. With draft each request is saved into the draft table, and only Activate reaches the active table.',
    zones: [[10, 10, 430, 260, 'Non-draft'], [460, 10, 430, 260, 'Draft']],
    nodes: [
      ['n1', 30, 50, 190, 50, 'PATCH / POST', 'Each change request is a full RAP transaction.', 'transactional-lifecycle', 'ui'],
      ['n2', 230, 50, 190, 50, 'Save sequence\n~validations, save', 'Validations run per request; errors return immediately.', 'luw-save-sequence', 'fw'],
      ['n3', 130, 170, 200, 50, 'Active table', 'Data persisted at once.', 'managed-rap', 'db'],
      ['d1', 480, 50, 190, 50, 'PATCH on draft', 'Determinations on modify run, no validations (unless side effects / Prepare).', 'draft', 'ui'],
      ['d2', 680, 50, 190, 50, 'Draft table', 'Written per request by the framework.', 'draft', 'db'],
      ['d3', 480, 170, 190, 50, 'Activate\n~Prepare + save', 'Validations and on-save determinations run now.', 'draft', 'fw'],
      ['d4', 680, 170, 190, 50, 'Active table', 'Draft copied to active, draft deleted.', 'draft', 'db']
    ],
    edges: [['n1', 'n2', ''], ['n2', 'n3', ''], ['d1', 'd2', ''], ['d2', 'd3', 'user saves'], ['d3', 'd4', '']]
  });

  d('handler-saver', {
    title: 'Handler classes vs saver class', w: 900, h: 300,
    sub: 'A behavior pool can contain many handler classes (one per entity is common) but only one saver class per BO.',
    nodes: [
      ['bp', 330, 20, 240, 50, 'Behavior pool ZBP_R_SALESORDER\n~global class, FOR BEHAVIOR OF', 'Global class is empty; logic lives in local types (CCIMP).', 'behavior-implementation', 'dev'],
      ['h1', 20, 120, 270, 70, 'lhc_SalesOrder\n~INHERITING FROM cl_abap_behavior_handler\n~auth, features, det, val, actions', 'Interaction phase. Methods declared FOR MODIFY / FOR READ / FOR DETERMINE / FOR VALIDATE / FOR INSTANCE FEATURES ...', 'behavior-implementation', 'dev'],
      ['h2', 315, 120, 270, 70, 'lhc_SalesOrderItem\n~same base class\n~item-level logic', 'Separate handler per entity keeps methods small. Same rules.', 'behavior-implementation', 'dev'],
      ['sv', 610, 120, 270, 70, 'lsc_ZR_SALESORDER\n~INHERITING FROM cl_abap_behavior_saver\n~finalize ... cleanup', 'Save sequence. One per BO. cl_abap_behavior_saver_failed adds failed to late methods.', 'behavior-implementation', 'dev'],
      ['ip', 160, 230, 280, 50, 'Interaction phase\n~buffer may change, errors allowed', 'Errors return failed/reported to the consumer; nothing is saved.', 'transactional-lifecycle', 'ph'],
      ['sp', 470, 230, 280, 50, 'Save sequence\n~triggered by COMMIT ENTITIES', 'Early phase may reject; late phase must succeed.', 'luw-save-sequence', 'ph']
    ],
    edges: [['bp', 'h1', ''], ['bp', 'h2', ''], ['bp', 'sv', ''], ['h1', 'ip', '', 'dash'], ['h2', 'ip', '', 'dash'], ['sv', 'sp', '', 'dash']]
  });

  d('eml-flow', {
    title: 'EML round trip from ABAP', w: 900, h: 300,
    sub: 'Inside a behavior implementation never call COMMIT ENTITIES. Outside (report, class, test, bgPF) you own the commit.',
    nodes: [
      ['m', 20, 40, 220, 60, 'MODIFY ENTITIES OF zr_so\n~CREATE / UPDATE / DELETE / EXECUTE', 'Returns MAPPED, FAILED, REPORTED. Only buffer changes, nothing persisted yet.', 'eml', 'dev'],
      ['r', 20, 170, 220, 60, 'READ ENTITIES OF zr_so\n~RESULT / BY \\_Item', 'Reads from the transactional buffer, including unsaved changes.', 'eml', 'dev'],
      ['buf', 300, 100, 220, 70, 'Transactional buffer\n~per BO, per session', 'Collects all changes of the RAP LUW. Read and modify operate on it.', 'transactional-lifecycle', 'fw'],
      ['c', 580, 40, 300, 60, 'COMMIT ENTITIES\n~RESPONSE OF ... FAILED / REPORTED', 'Runs the save sequence. Check sy-subrc and the responses; sy-subrc 4 means rejected.', 'eml', 'dev'],
      ['rb', 580, 170, 300, 60, 'ROLLBACK ENTITIES\n~discard buffer, cleanup', 'Discards changes of all BOs in the buffer; saver cleanup is called.', 'eml', 'err']
    ],
    edges: [['m', 'buf', 'writes'], ['r', 'buf', 'reads', 'dash'], ['buf', 'c', 'save'], ['buf', 'rb', 'discard', 'err']]
  });

  d('odata-req', {
    title: 'OData V4 request lifecycle in RAP', w: 900, h: 330,
    sub: 'Fiori Elements V4 typically sends a $batch with one change set per save. The RAP runtime maps it to one RAP transaction.',
    nodes: [
      ['fe', 20, 40, 170, 56, 'Fiori Elements\n~OData V4 model', 'Builds requests from annotations, sends $batch, handles ETag (If-Match).', 'fiori-elements', 'ui'],
      ['icf', 220, 40, 170, 56, 'ICF / Gateway V4\n~/sap/opu/odata4/...', 'HTTP entry point, authentication, CSRF token check.', 'service-binding', 'fw'],
      ['sadl', 420, 40, 200, 56, 'SADL / RAP runtime\n~parse, query or transact', 'Read requests go through SADL query push-down; modify requests become EML-like calls.', 'odata-v2-v4', 'fw'],
      ['q', 650, 40, 230, 56, 'Query path\n~CDS select, $filter/$orderby pushed down', 'No behavior pool involved for plain reads (except virtual elements, unmanaged query).', 'performance', 'db'],
      ['bh', 420, 150, 200, 56, 'Behavior handlers\n~auth, lock, modify, det', 'Interaction phase for each operation in the change set.', 'behavior-implementation', 'dev'],
      ['sv', 420, 250, 200, 56, 'Save sequence\n~end of change set', 'Save sequence at the end of the change set; HTTP response built from mapped/failed/reported.', 'luw-save-sequence', 'fw'],
      ['rs', 650, 250, 230, 56, 'Response\n~200/201/204 or error with messages', 'reported messages become sap-messages header or error body.', 'error-handling', 'ui']
    ],
    edges: [['fe', 'icf', '$batch'], ['icf', 'sadl', ''], ['sadl', 'q', 'GET'], ['sadl', 'bh', 'POST/PATCH/DELETE'], ['bh', 'sv', ''], ['sv', 'rs', '']]
  });

  d('service-stack', {
    title: 'From CDS to a published OData V4 endpoint', w: 900, h: 220,
    sub: 'Steps in ADT. Publishing is a separate action on the service binding (on-premise: also needs the service registered/published in the system).',
    nodes: [
      ['a', 10, 70, 150, 60, 'Projection views\n+ projection BDEF', 'Service-specific layer with provider contract transactional_query.', 'projection-views', 'dev'],
      ['b', 190, 70, 150, 60, 'Service definition\n~expose', 'define service ZUI_SALESORDER { expose ZC_SalesOrder as SalesOrder; }', 'service-definition', 'dev'],
      ['c', 370, 70, 150, 60, 'Service binding\n~OData V4 - UI', 'Choose binding type. Activate.', 'service-binding', 'dev'],
      ['d', 550, 70, 150, 60, 'Publish\n~Publish button', 'Registers the service; local publish or via transaction /IWFND/V4_ADMIN depending on release.', 'service-binding', 'fw'],
      ['e', 730, 70, 160, 60, 'Preview / endpoint\n~Fiori Elements preview', 'Test via preview in ADT or call the URL.', 'fiori-elements', 'ui']
    ],
    edges: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', '']]
  });

  d('mde-layers', {
    title: 'Metadata extension layers', w: 900, h: 240,
    sub: 'Higher layers win per annotation. Within one layer, if several extensions annotate the same element, the first one found wins (undefined but stable order). Annotations in the view itself rank below all extensions.',
    nodes: [
      ['cu', 20, 60, 160, 60, 'CUSTOMER\n~highest', 'Customer-specific layer. Overrides everything below.', 'metadata-extensions', 'ui'],
      ['pa', 200, 60, 160, 60, 'PARTNER', 'Partner layer.', 'metadata-extensions', 'ui'],
      ['in', 380, 60, 160, 60, 'INDUSTRY', 'Industry solution layer.', 'metadata-extensions', 'fw'],
      ['lo', 560, 60, 160, 60, 'LOCALIZATION', 'Country/localization layer.', 'metadata-extensions', 'fw'],
      ['co', 740, 60, 140, 60, 'CORE\n~lowest MDE layer', 'Default layer for SAP and most custom development.', 'metadata-extensions', 'fw'],
      ['vw', 740, 160, 140, 50, 'View annotations', 'Element annotations in the CDS view itself are overridden by any extension.', 'metadata-extensions', 'ph']
    ],
    edges: [['cu', 'pa', 'overrides'], ['pa', 'in', 'overrides'], ['in', 'lo', 'overrides'], ['lo', 'co', 'overrides'], ['co', 'vw', 'overrides']]
  });

  d('auth-flow', {
    title: 'Authorization and feature control checks', w: 900, h: 330,
    sub: 'Global checks run before instances are read. Instance checks need the instance. Feature control greys out controls in Fiori and is also enforced at runtime.',
    nodes: [
      ['rq', 20, 40, 150, 56, 'Modify request', 'OData or EML without IN LOCAL MODE.', 'eml', 'ui'],
      ['ga', 200, 40, 200, 56, 'get_global_authorizations\n~create, update, delete, actions', 'authorization master ( global ): no instance needed; good for AUTHORITY-CHECK on activity.', 'authorization-feature-control', 'dev'],
      ['ia', 430, 40, 200, 56, 'get_instance_authorizations\n~update, delete, cba, actions', 'Needs the instance (e.g. company code). Never for create. Not called for unmanaged non-draft.', 'authorization-feature-control', 'dev'],
      ['gf', 660, 40, 220, 56, 'get_global_features\n~features : global', 'Enable or disable an operation for all instances (e.g. by a switch).', 'authorization-feature-control', 'dev'],
      ['if', 660, 140, 220, 56, 'get_instance_features\n~features : instance', 'Per-instance enablement of operations, actions and fields (readonly/mandatory).', 'authorization-feature-control', 'dev'],
      ['op', 430, 140, 200, 56, 'Operation executes\n~lock, modify buffer', 'Only instances not in failed continue.', 'transactional-lifecycle', 'fw'],
      ['fl', 200, 140, 200, 56, 'failed + reported\n~%fail-cause = unauthorized', 'Rejected keys with reason; message shown to the user.', 'error-handling', 'err'],
      ['lm', 200, 240, 430, 56, 'IN LOCAL MODE skips authorization and feature control\n~use inside your own behavior implementation only', 'Lets your actions modify readonly fields. Never use to bypass checks for external callers.', 'eml', 'ph']
    ],
    edges: [['rq', 'ga', ''], ['ga', 'ia', 'ok'], ['ia', 'gf', 'ok'], ['gf', 'if', 'ok'], ['if', 'op', 'ok'], ['ga', 'fl', 'no', 'err'], ['ia', 'fl', 'no', 'err', [[530, 120], [300, 120]]]]
  });

  d('det-val', {
    title: 'When determinations and validations run', w: 900, h: 300,
    sub: 'Triggers are evaluated against what changed in the current transaction. Order between several determinations is not guaranteed.',
    zones: [[10, 10, 420, 280, 'Interaction phase'], [445, 10, 445, 280, 'Save sequence']],
    nodes: [
      ['mo', 30, 50, 180, 56, 'Modify\n~create / update field X', 'The change that matches the trigger.', 'transactional-lifecycle', 'ui'],
      ['dm', 230, 50, 190, 56, 'determination ... on modify\n~runs right after', 'Use for values the user should see immediately (e.g. defaults, totals in draft).', 'determinations', 'dev'],
      ['se', 30, 170, 390, 56, 'Side effects / Prepare (draft)\n~UI asks for re-read; Prepare can run validations early', 'Draft: validations assigned to Prepare give early feedback before Activate.', 'draft', 'fw'],
      ['ds', 465, 50, 200, 56, 'determination ... on save\n~in finalize', 'Use for values needed only when persisting: document numbers, status, audit stamps.', 'determinations', 'dev'],
      ['va', 680, 50, 200, 56, 'validation ... on save\n~in check_before_save', 'Only reads and reports. No modify. Failed keys stop the save.', 'validations', 'dev'],
      ['ok', 560, 170, 240, 56, 'Late save\n~adjust_numbers, save', 'Only reached if all validations pass.', 'luw-save-sequence', 'fw']
    ],
    edges: [['mo', 'dm', ''], ['dm', 'ds', 'COMMIT', 'dash'], ['ds', 'va', ''], ['va', 'ok', 'no failed']]
  });

  d('paging', {
    title: 'Paging: client-driven vs server-driven', w: 900, h: 300,
    sub: 'Client paging uses $top/$skip. Server-driven paging returns a next link the client must follow. No fixed V4 page size is documented as a protocol maximum.',
    nodes: [
      ['cl', 20, 40, 220, 60, 'Client sends\n~$top=100&$skip=200&$count=true', 'Fiori Elements grows tables this way (scrolling or More button).', 'odata-v2-v4', 'ui'],
      ['rt', 280, 40, 220, 60, 'RAP runtime\n~pushes $top/$skip to SQL', 'Managed and CDS-based queries: paging is pushed into the SELECT.', 'performance', 'fw'],
      ['uq', 540, 40, 340, 60, 'Unmanaged query\n~io_request->get_paging( )->get_offset( ) / get_page_size( )', 'You must apply offset and page size yourself; page_size_unlimited means no limit requested.', 'odata-v2-v4', 'dev'],
      ['sd', 280, 160, 220, 60, 'No $top or $top above limit\n~server applies default paging', 'RAP applies a default page size and adds a next link with a skiptoken.', 'odata-v2-v4', 'fw'],
      ['v4', 540, 140, 160, 50, 'V4: @odata.nextLink', 'Client must call the link to get the next page.', 'odata-v2-v4', 'ui'],
      ['v2', 720, 140, 160, 50, 'V2: __next', 'Same idea in V2 JSON format.', 'odata-v2-v4', 'ui'],
      ['ct', 540, 220, 340, 56, '$count / is_total_numb_of_rec_requested\n~set_total_number_of_records', 'Count is separate from the page: compute it without reading all rows.', 'odata-v2-v4', 'dev']
    ],
    edges: [['cl', 'rt', ''], ['rt', 'uq', 'custom entity'], ['rt', 'sd', 'no $top', 'dash'], ['sd', 'v4', ''], ['sd', 'v2', '', '', [[600, 200], [800, 200]]], ['uq', 'ct', '', 'dash']]
  });

  d('fe-integration', {
    title: 'How Fiori Elements builds the UI', w: 900, h: 280,
    sub: 'Fiori Elements has no app-specific code by default: everything comes from $metadata, annotations and the manifest.',
    nodes: [
      ['md', 20, 40, 200, 56, '$metadata\n~entity types, actions', 'Generated from the projection views and projection BDEF.', 'service-binding', 'fw'],
      ['an', 20, 140, 200, 56, 'Annotations\n~@UI, @Consumption, side effects', 'From the views, metadata extensions and the BDEF (side effects, feature control).', 'metadata-extensions', 'dev'],
      ['mf', 20, 230, 200, 40, 'manifest.json', 'Floorplan, routing, variant management, flex settings.', 'fiori-elements', 'ui'],
      ['fe', 300, 120, 220, 70, 'Fiori Elements templates\n~List Report, Object Page', 'Interpret annotations at runtime.', 'fiori-elements', 'ui'],
      ['lr', 600, 40, 280, 56, 'List Report\n~selectionField, lineItem, headerInfo.typeNamePlural', 'Filter bar and table.', 'fiori-elements', 'ui'],
      ['op', 600, 130, 280, 56, 'Object Page\n~headerInfo, facets, fieldGroup, identification', 'Header, sections and forms.', 'fiori-elements', 'ui'],
      ['ac', 600, 220, 280, 50, 'Buttons\n~lineItem/identification type #FOR_ACTION', 'Enablement via feature control from the BDEF.', 'actions-functions', 'ui']
    ],
    edges: [['md', 'fe', ''], ['an', 'fe', ''], ['mf', 'fe', ''], ['fe', 'lr', ''], ['fe', 'op', ''], ['fe', 'ac', '']]
  });

  d('debug-flow', {
    title: 'Debugging decision path', w: 900, h: 360,
    sub: 'Start from the symptom, pick the first breakpoint, then widen. Use an external (user) breakpoint for OData calls from the browser.',
    nodes: [
      ['s', 340, 10, 220, 50, 'Symptom', 'What did the user or test see?', 'debugging', 'ph'],
      ['a', 20, 110, 200, 56, 'Button disabled / field readonly', 'Look at feature control and authorization.', 'authorization-feature-control', 'err'],
      ['b', 240, 110, 200, 56, 'Value not derived', 'Check determination trigger and timing.', 'determinations', 'err'],
      ['c', 460, 110, 200, 56, 'Save rejected / message', 'Validation or check_before_save reported failed.', 'validations', 'err'],
      ['dd', 680, 110, 200, 56, 'Data missing in DB / dump', 'Save, save_modified, adjust_numbers or a forbidden statement.', 'luw-save-sequence', 'err'],
      ['a2', 20, 220, 200, 70, 'Breakpoint:\n~get_instance_features\n~get_instance_authorizations', 'Inspect result-%features / %update / %action-...', 'debugging', 'dev'],
      ['b2', 240, 220, 200, 70, 'Breakpoint:\n~determination method\n~check trigger fields', 'Not hit? The trigger field was not changed, or the create/update trigger combination is wrong.', 'debugging', 'dev'],
      ['c2', 460, 220, 200, 70, 'Breakpoint:\n~validation method\n~inspect failed / reported', 'Check %tky, %state_area, %msg. Is the message a state message?', 'debugging', 'dev'],
      ['d2', 680, 220, 200, 70, 'Breakpoint: save /\n~save_modified, ST22 dump\n~ABAPINVALID_STMTS_IN_TX?', 'COMMIT WORK, CALL TRANSACTION or DB write in wrong phase cause dumps.', 'debugging', 'dev']
    ],
    edges: [['s', 'a', ''], ['s', 'b', ''], ['s', 'c', ''], ['s', 'dd', ''], ['a', 'a2', ''], ['b', 'b2', ''], ['c', 'c2', ''], ['dd', 'd2', '']]
  });

  d('lifecycle', {
    title: 'RAP transactional lifecycle (non-draft)', w: 900, h: 260,
    sub: 'Interaction phase: any number of MODIFY/READ calls against the buffer. Save sequence: triggered once. Then the buffer is cleaned up.',
    nodes: [
      ['st', 20, 90, 140, 60, 'Start\n~empty buffer', 'No changes yet.', 'transactional-lifecycle', 'ph'],
      ['ip', 190, 90, 220, 60, 'Interaction phase\n~MODIFY, READ, actions', 'Auth, features, lock, modify, determinations on modify.', 'transactional-lifecycle', 'fw'],
      ['es', 440, 30, 200, 60, 'Early save\n~finalize, check_before_save', 'Can reject. On rejection the buffer stays.', 'luw-save-sequence', 'fw'],
      ['ls', 670, 30, 210, 60, 'Late save\n~adjust_numbers, save', 'Must not fail.', 'luw-save-sequence', 'fw'],
      ['cu', 670, 160, 210, 60, 'cleanup\n~buffer reset', 'End of the RAP LUW.', 'luw-save-sequence', 'fw'],
      ['rb', 440, 160, 200, 60, 'ROLLBACK ENTITIES', 'Discards the buffer, calls cleanup.', 'eml', 'err']
    ],
    edges: [['st', 'ip', ''], ['ip', 'es', 'COMMIT'], ['es', 'ls', 'ok'], ['ls', 'cu', ''], ['es', 'ip', 'rejected', 'err', [[420, 70]]], ['ip', 'rb', 'rollback', 'err'], ['rb', 'cu', '']]
  });
})();
