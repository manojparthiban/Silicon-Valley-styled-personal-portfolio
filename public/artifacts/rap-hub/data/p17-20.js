/* Pages 17-20: numbering, authorization and feature control, draft, EML. */
(function () {
  var KD = HUBSRC.KD;

  /* ------------------------------------------------------------------ 17 */
  HUB.page('numbering', function () {
    return {
      n: '17', title: 'Numbering Concepts', group: 'Business Logic',
      intro: 'How keys get their values: external numbering, managed UUIDs, early numbering with your own method, and late numbering where final keys are drawn in adjust_numbers. Includes %pid, %tmp, %pre, key mapping and parent-child numbering.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'Late numbering is a favourite senior question.', df: 4, dfNote: '',
      takeaways: ['Early numbering: final key known in the interaction phase (external, numbering:managed, or early numbering method).', 'Late numbering: final key drawn in adjust_numbers, after the point of no return; gap-free numbers are possible.', '%pid identifies new instances until then; %tky includes it.', 'Consumers get final keys from MAPPED LATE (COMMIT ENTITIES BEGIN/END + CONVERT KEY).', 'Late numbering on a parent requires late numbering on its direct children; draft tables then need a DRAFTUUID key field.'],
      concepts: ['%pid', '%tmp', '%pre', 'adjust_numbers', 'MAPPED LATE', 'CONVERT KEY', 'numbering:managed'],
      related: ['luw-save-sequence', 'behavior-definition', 'unmanaged-rap', 'managed-unmanaged-save', 'eml', 'draft'],
      keywords: ['early numbering', 'late numbering', 'numbering : managed', 'earlynumbering_create', 'adjust_numbers', '%pid', '%tmp', '%pre', '%pky', 'MAPPED LATE', 'CONVERT KEY', 'COMMIT ENTITIES BEGIN', 'DRAFTUUID'],
      sources: [['ABAP Keyword Docs: late numbering', KD + 'ABENBDL_LATE_NUMBERING.html'], ['ABAP Keyword Docs: early numbering', KD + 'ABENBDL_EARLY_NUMBERING.html'], ['ABAP Keyword Docs: %pid', KD + 'ABAPDERIVED_TYPES_PID.html'], ['ABAP Keyword Docs: %pre', KD + 'ABAPDERIVED_TYPES_PRE.html'], ['ABAP Keyword Docs: CONVERT KEY', KD + 'ABAPCONVERT_KEY.html'], ['ABAP Keyword Docs: keys and identifiers in a nutshell', KD + 'ABAPDERIVED_TYPES_KEYS_IDENTIFIERS.html']],
      sections: [
        { id: 'options', t: 'Options', h: `${D('early-num')}
${T(['Option', 'BDEF', 'Who sets the key', 'When', 'Gap-free?'],
  [['External', 'key field not readonly', 'Consumer', 'In CREATE', 'Consumer decides'],
   ['Managed UUID', '<code>field ( readonly, numbering : managed ) Uuid;</code>', 'Framework', 'At create', 'n/a'],
   ['Early numbering', '<code>early numbering</code>', 'Your FOR NUMBERING method', 'At create', 'No: abandoned drafts burn numbers'],
   ['Late numbering', '<code>late numbering</code>', 'Your adjust_numbers', 'Late save phase', 'Yes, if drawn there']])}` },
        { id: 'early', t: 'Early numbering method', h: `
${C('abap', `
METHOD earlynumbering_create.
  DATA(new) = entities.
  DELETE new WHERE SalesOrderUUID IS NOT INITIAL.     " supplied already (e.g. copy, draft resume)
  LOOP AT new INTO DATA(e).
    TRY.
        APPEND VALUE #( %cid = e-%cid  %is_draft = e-%is_draft
                        SalesOrderUUID = cl_system_uuid=>create_uuid_x16_static( ) ) TO mapped-salesorder.
      CATCH cx_uuid_error.
        APPEND VALUE #( %cid = e-%cid  %is_draft = e-%is_draft ) TO failed-salesorder.
    ENDTRY.
  ENDLOOP.
ENDMETHOD.`, 'earlynumbering_create filling mapped')}
${UL(['Always copy <code>%is_draft</code> into mapped, otherwise draft creates fail.', 'Instances that already carry a key must not get a new one.', 'For cba: <code>earlynumbering_cba_Item FOR NUMBERING IMPORTING entities FOR CREATE SalesOrder\\_Item</code> loops over <code>entities-%target</code>.'])}` },
        { id: 'late', t: 'Late numbering flow', h: `${D('late-num')}
${C('bdef', `
managed implementation in class zbp_r_journalreq unique;
strict ( 2 );

define behavior for ZR_JournalReq alias JournalReq
persistent table zjr_head
lock master
authorization master ( instance )
late numbering
{
  create;
  update;
  delete;
  field ( readonly ) DocumentNo;
  association _Line { create; }
}

define behavior for ZR_JournalReqLine alias Line
persistent table zjr_line
lock dependent by _Header
authorization dependent by _Header
late numbering
{
  update;
  delete;
  field ( readonly ) DocumentNo, LineNo;
  association _Header;
}`, 'Managed BO with late numbering on parent and child')}` },
        { id: 'adjust', t: 'adjust_numbers implementation', h: `
${C('abap', `
" Managed BO: the framework pre-fills mapped with %pre for every new instance.
METHOD adjust_numbers.
  LOOP AT mapped-journalreq ASSIGNING FIELD-SYMBOL(<h>).
    cl_numberrange_runtime=>number_get( EXPORTING nr_range_nr = '01' object = 'ZJR'
                                        IMPORTING number = DATA(nr) ).
    <h>-DocumentNo = CONV #( nr+10 ).
  ENDLOOP.

  LOOP AT mapped-line ASSIGNING FIELD-SYMBOL(<l>).
    " child: take the parent's new number; number lines per parent
    " (read the parent %pid via READ ENTITIES ... BY \\_Header IN LOCAL MODE, then map)
  ENDLOOP.
ENDMETHOD.`, 'Managed: assign final keys in the pre-filled mapped table')}
${C('abap', `
" Unmanaged BO: you append the mapping yourself.
METHOD adjust_numbers.
  LOOP AT lcl_buffer=>headers ASSIGNING FIELD-SYMBOL(<b>) WHERE is_new = abap_true.
    DATA(final) = lcl_numbers=>next( ).
    APPEND VALUE #( %pre = VALUE #( %pid = <b>-pid  %tmp-DocumentNo = <b>-tmp_no )
                    %key-DocumentNo = final ) TO mapped-journalreq.
    <b>-data-document_no = final.
  ENDLOOP.
ENDMETHOD.`, 'Unmanaged: %pre to %key mapping (pattern from the keyword documentation)')}
${CO('obs', 'Managed pre-filled mapped', `<p>The pre-filled <code>mapped</code> in managed late numbering is how SAP's flight reference scenario implements it. ${E('obs')} The unmanaged %pre/%key pattern is taken from the keyword documentation. ${E('doc')}</p>`)}
${CO('warn', 'Number range exceptions in adjust_numbers', `<p>adjust_numbers has no <code>failed</code> parameter with CL_ABAP_BEHAVIOR_SAVER. A number range error here is a runtime error by design: check the number range in finalize/check_before_save, or use CL_ABAP_BEHAVIOR_SAVER_FAILED if it can fail legitimately. ${E('doc')}</p>`)}` },
        { id: 'consumer', t: 'Getting the final key as a consumer', h: `
${C('abap', `
MODIFY ENTITIES OF zr_journalreq
  ENTITY JournalReq CREATE FIELDS ( CompanyCode ) WITH VALUE #( ( %cid = 'J1' CompanyCode = '1010' ) )
  MAPPED DATA(mapped_early).

COMMIT ENTITIES BEGIN RESPONSE OF zr_journalreq FAILED DATA(failed_late) REPORTED DATA(reported_late).
  LOOP AT mapped_early-journalreq ASSIGNING FIELD-SYMBOL(<m>).
    CONVERT KEY OF zr_journalreq FROM <m>-%pid TO DATA(final_key).
    " final_key-DocumentNo is the drawn number
  ENDLOOP.
COMMIT ENTITIES END.`, 'COMMIT ENTITIES BEGIN ... CONVERT KEY ... END')}
<p>Outside behavior implementations, CONVERT KEY is only allowed between COMMIT ENTITIES BEGIN and END. Inside saver methods of another BO, use it in save/save_modified. With <code>%pre</code>-based preliminary keys use <code>FROM TEMPORARY</code>. ${E('doc')}</p>` },
        { id: 'keys', t: 'Key components cheat sheet', h: `
${T(['Component', 'Contains', 'Where'],
  [['%key', 'Primary key fields', 'Everywhere'],
   ['%pid', 'Preliminary ID (ABP_BEHV_PID)', 'Only with late numbering'],
   ['%tmp', 'Preliminary key field values', 'MAPPED LATE, CONVERT KEY TEMPORARY'],
   ['%pre', '%pid + %tmp', 'mapped in adjust_numbers'],
   ['%pky', '%pid + %key', 'Late numbering, non-draft'],
   ['%tky', '%is_draft + %pid + %key (what applies)', 'Handler methods: always use this']])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Late numbering on the parent but not on the child: syntax error. ' + E('doc'), 'Draft + late numbering without DRAFTUUID in the draft table. ' + E('doc'), 'Drawing a number in finalize and expecting no gaps: a failed check_before_save loses it.', 'Using SELECT MAX( ) + 1 for numbers: race conditions between parallel users. Use a number range object.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 18 */
  HUB.page('authorization-feature-control', function () {
    return {
      n: '18', title: 'Authorization and Feature Control', group: 'Business Logic',
      intro: 'Who may do what (authorization) and what is possible right now (feature control). Global vs instance checks, master/dependent entities, draft specifics, static and dynamic field control, and how Fiori reflects the results.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: '', df: 3, dfNote: '',
      takeaways: ['Global authorization: create, cba, update, delete, static and instance actions; no instance data needed.', 'Instance authorization: cba, update, delete, instance actions; never create.', 'Dependent entities: update/delete/cba are checked as update of the master.', 'Draft: Edit and Resume check create authorization; Activate, Discard and Prepare call no authorization method.', 'Feature control decides enabled/disabled and readonly/mandatory; Fiori uses it for buttons and fields.'],
      concepts: ['authorization master', 'global authorization', 'instance authorization', 'feature control', 'IN LOCAL MODE', 'DCL'],
      related: ['behavior-definition', 'validations', 'actions-functions', 'draft', 'cds-architecture', 'debugging'],
      keywords: ['authorization master', 'authorization dependent', 'FOR GLOBAL AUTHORIZATION', 'FOR INSTANCE AUTHORIZATION', 'requested_authorizations', 'if_abap_behv=>auth-allowed', 'if_abap_behv=>auth-unauthorized', 'features : instance', 'features : global', 'FOR INSTANCE FEATURES', 'FOR GLOBAL FEATURES', 'if_abap_behv=>fc-o-disabled', 'if_abap_behv=>fc-f-read_only', 'GET PERMISSIONS', 'with managed instance filter'],
      sources: [['ABAP Keyword Docs: authorization', KD + 'ABENBDL_AUTHORIZATION.html'], ['ABAP Keyword Docs: FOR INSTANCE AUTHORIZATION', KD + 'ABAPHANDLER_METH_AUTH.html'], ['ABAP Keyword Docs: FOR GLOBAL AUTHORIZATION', KD + 'ABAPHANDLER_METH_GLOBAL_AUTH.html'], ['ABAP Keyword Docs: FOR FEATURES', KD + 'ABAPHANDLER_METH_FEATURES.html'], ['ABAP Keyword Docs: GET PERMISSIONS', KD + 'ABAPGET_PERMISSIONS.html'], ['ABAP Keyword Docs: with managed instance filter', KD + 'ABENBDL_MNGD_INSTANCE_CHECK_PROJ.html']],
      sections: [
        { id: 'flow', t: 'Check order', h: D('auth-flow') },
        { id: 'matrix', t: 'Which check covers which operation', h: `
${T(['Operation', 'global', 'instance', 'Notes'],
  [['create', 'y:yes', 'n:no', 'No instance exists yet'],
   ['create-by-association', 'y:yes', 'y:yes', 'Instance = the parent'],
   ['update / delete', 'y:yes', 'y:yes', ''],
   ['static action', 'y:yes', 'n:no', ''],
   ['instance action', 'y:yes', 'y:yes', ''],
   ['read', 'n:—', 'n:—', 'Reads are protected by DCL, not by RAP authorization'],
   ['draft Edit / Resume', 'm:create auth', 'm:create auth', 'Framework checks the authorization control for create ' + E('doc')],
   ['draft Activate / Discard / Prepare', 'n:not called', 'n:not called', 'Use a validation (Prepare) ' + E('doc')]])}
${CO('bad', 'Unmanaged non-draft', `<p>The framework does not call the instance authorization method in unmanaged non-draft BOs. Check instance authorization in each modify method yourself. ${E('doc')}</p>`)}` },
        { id: 'global', t: 'Global authorization', h: `
${C('abap', `
METHOD get_global_authorizations.
  IF requested_authorizations-%create = if_abap_behv=>mk-on.
    AUTHORITY-CHECK OBJECT 'ZSO_AUTH' ID 'ACTVT' FIELD '01'.
    result-%create = COND #( WHEN sy-subrc = 0 THEN if_abap_behv=>auth-allowed ELSE if_abap_behv=>auth-unauthorized ).
  ENDIF.
  IF requested_authorizations-%update = if_abap_behv=>mk-on OR requested_authorizations-%action-release = if_abap_behv=>mk-on.
    AUTHORITY-CHECK OBJECT 'ZSO_AUTH' ID 'ACTVT' FIELD '02'.
    DATA(upd) = COND #( WHEN sy-subrc = 0 THEN if_abap_behv=>auth-allowed ELSE if_abap_behv=>auth-unauthorized ).
    result-%update = upd.
    result-%action-release = upd.
  ENDIF.
  IF requested_authorizations-%delete = if_abap_behv=>mk-on.
    AUTHORITY-CHECK OBJECT 'ZSO_AUTH' ID 'ACTVT' FIELD '06'.
    result-%delete = COND #( WHEN sy-subrc = 0 THEN if_abap_behv=>auth-allowed ELSE if_abap_behv=>auth-unauthorized ).
  ENDIF.
ENDMETHOD.`, 'Activity-based global check')}
${CO('note', 'AUTHORITY-CHECK without fields', `<p>Omitting an ID field (here VKORG) checks that the user has any value for it ("dummy" semantics only if you write <code>ID 'VKORG' DUMMY</code>). Be explicit with DUMMY when you mean it. ${E('rec')}</p>`)}` },
        { id: 'instance', t: 'Instance authorization', h: `
${C('abap', `
METHOD get_instance_authorizations.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder FIELDS ( SalesOrganization ) WITH CORRESPONDING #( keys )
    RESULT DATA(orders) FAILED failed.

  LOOP AT orders INTO DATA(o).
    AUTHORITY-CHECK OBJECT 'ZSO_AUTH' ID 'VKORG' FIELD o-SalesOrganization ID 'ACTVT' FIELD '02'.
    DATA(auth) = COND #( WHEN sy-subrc = 0 THEN if_abap_behv=>auth-allowed ELSE if_abap_behv=>auth-unauthorized ).
    APPEND VALUE #( %tky = o-%tky
                    %update = auth  %delete = auth  %action-release = auth  %assoc-_Item = auth ) TO result.
    IF auth = if_abap_behv=>auth-unauthorized.
      APPEND VALUE #( %tky = o-%tky
                      %msg = new_message_with_text( text = |No authorization for sales organization { o-SalesOrganization }| ) )
        TO reported-salesorder.
    ENDIF.
  ENDLOOP.
ENDMETHOD.`, 'Per-instance check on the organizational unit')}
${UL(['The framework puts unauthorized keys into failed with %fail-cause unauthorized; you add the message.', 'Read with IN LOCAL MODE: otherwise the read itself would run authorization checks again.'])}` },
        { id: 'features', t: 'Feature control', h: `
${T(['Kind', 'BDEF', 'Values'],
  [['Static field', '<code>field ( readonly ) F;</code>', 'Fixed'],
   ['Instance field', '<code>field ( features : instance ) F;</code>', '<code>%field-F = if_abap_behv=>fc-f-read_only | fc-f-mandatory | fc-f-unrestricted</code>'],
   ['Instance operation', '<code>update ( features : instance );</code>', '<code>%update = fc-o-enabled | fc-o-disabled</code>'],
   ['Instance action', '<code>action ( features : instance ) release ...</code>', '<code>%action-release</code>'],
   ['cba', '<code>association _Item { create ( features : instance ); }</code>', '<code>%assoc-_Item</code>'],
   ['Global', '<code>( features : global )</code>', 'get_global_features: same for all instances']])}
${C('abap', `
METHOD get_instance_features.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder FIELDS ( OverallStatus ) WITH CORRESPONDING #( keys )
    RESULT DATA(orders) FAILED failed.
  result = VALUE #( FOR o IN orders
    ( %tky = o-%tky
      %field-SoldToParty = COND #( WHEN o-OverallStatus = 'N' THEN if_abap_behv=>fc-f-mandatory ELSE if_abap_behv=>fc-f-read_only )
      %action-release    = COND #( WHEN o-OverallStatus = 'N' THEN if_abap_behv=>fc-o-enabled  ELSE if_abap_behv=>fc-o-disabled ) ) ).
ENDMETHOD.`, 'Field and action control by status')}` },
        { id: 'dcl', t: 'Read protection and the projection WHERE clause', h: `
${UL(['Use DCL (CDS access control) for read authorization. Draft queries are filtered too.', 'A WHERE clause in a transactional projection view is ignored by default for modify operations and GET PERMISSIONS. Instances outside the projection result set can be modified. ' + E('doc'), 'Use <code>with managed instance filter</code> in the projection BDEF to enforce the WHERE clause. ' + E('doc') + ' ' + E('rel')])}` },
        { id: 'permissions', t: 'GET PERMISSIONS for consumers', h: `
${C('abap', `
GET PERMISSIONS OF zr_salesorder
  ENTITY SalesOrder
  FROM VALUE #( ( %tky = so_key ) )
  REQUEST VALUE #( %update = if_abap_behv=>mk-on  %action-release = if_abap_behv=>mk-on )
  RESULT DATA(perm)
  FAILED DATA(f) REPORTED DATA(r).
" perm-instances, perm-global: merged result of features and authorization`, 'Asking the BO in advance (long form)')}
<p>Variants with an only-clause restrict the query to global/instance and features/authorization. ${E('doc')}</p>` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Expecting instance authorization for create.', 'Relying on a disabled button as security: the API can still call the operation unless authorization says no.', 'No validation for Activate in draft, so a user who lost authorization can still activate a draft.', 'Reading without IN LOCAL MODE inside the auth method.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 19 */
  HUB.page('draft', function () {
    return {
      n: '19', title: 'Draft Architecture', group: 'Runtime & Transaction',
      intro: 'Draft lets users save unfinished work on the server and continue later, with exclusive locking and validations deferred to Activate. Draft tables, draft actions, Prepare, total ETag, the lifecycle, and draft in managed and unmanaged BOs.',
      env: [E('doc'), E('rel', 'draft for unmanaged and some actions are release-dependent')],
      ir: 5, irNote: '', df: 4, dfNote: '',
      takeaways: ['<code>with draft;</code> enables draft for the whole BO; every entity needs a draft table and draft-enabled associations.', '<code>total etag</code> on the lock master is mandatory.', 'Draft actions Edit, Activate, Discard, Resume, Prepare live on the lock master; Activate runs Prepare.', 'Draft handling is always done by the framework, also in unmanaged BOs (your code then runs for active instances).', 'Use %tky everywhere: it contains %is_draft.'],
      concepts: ['draft table', 'total etag', 'Edit', 'Activate', 'Prepare', 'Resume', 'Discard', '%is_draft'],
      related: ['transactional-lifecycle', 'validations', 'determinations', 'authorization-feature-control', 'fiori-elements', 'numbering'],
      keywords: ['with draft', 'draft table', 'total etag', 'draft action', 'Edit', 'Activate optimized', 'Discard', 'Resume', 'draft determine action Prepare', '%is_draft', 'with additional implementation', 'AdditionalSave'],
      sources: [['ABAP Keyword Docs: with draft', KD + 'ABENBDL_WITH_DRAFT.html'], ['ABAP Keyword Docs: draft actions', KD + 'ABENBDL_DRAFT_ACTION.html'], ['ABAP Keyword Docs: draft table', KD + 'ABENBDL_DRAFT_TABLE.html'], ['ABAP Keyword Docs: total etag', KD + 'ABENBDL_ETAG.html'], ['ABAP Keyword Docs: authorization in draft', KD + 'ABENBDL_AUTHORIZATION.html']],
      sections: [
        { id: 'lifecycle', t: 'Lifecycle', h: D('draft-lifecycle') },
        { id: 'requirements', t: 'What draft needs', h: `
${T(['Element', 'Where', 'Why'],
  [['<code>with draft;</code>', 'BDEF header', 'Enables draft for all entities'],
   ['<code>draft table</code>', 'Every entity', 'Stores draft instances; generated via quick fix with the draft admin include'],
   ['<code>total etag</code>', 'Lock master', 'Detects changes to the active instance while a draft exists'],
   ['<code>{ with draft; }</code> on associations', 'Every exposed association', 'Navigates draft-to-draft and active-to-active'],
   ['Draft actions', 'Lock master (implicit, or explicit)', 'Edit, Activate, Discard, Resume, Prepare'],
   ['<code>use draft;</code>', 'Projection BDEF', 'Reuse draft in the service'],
   ['Admin fields', 'Interface view', 'lastChangedAt for total etag, localInstanceLastChangedAt for etag master']])}
${C('bdef', `
draft action Edit;
draft action Activate optimized;
draft action Discard;
draft action Resume with additional implementation;
draft determine action Prepare
{
  validation validateCustomer;
  validation Item~validateQuantity;
  determination drawSalesOrderNo;
}`, 'Explicit draft actions')}
${UL(['Only validations and on-save determinations can be assigned to Prepare. ' + E('doc'), '<code>optimized</code> on Activate is recommended. ' + E('doc'), '<code>with additional implementation</code> lets you add code to Edit, Activate, Discard and Resume.'])}` },
        { id: 'tables', t: 'Draft tables', h: `
${C('cds', `
@EndUserText.label : 'Draft table for ZR_SalesOrder'
@AbapCatalog.tableCategory : #TRANSPARENT
@AbapCatalog.deliveryClass : #A
@AbapCatalog.dataMaintenance : #RESTRICTED
define table zso_head_d {
  key mandt          : mandt not null;
  key salesorderuuid : sysuuid_x16 not null;
  salesorder         : vbeln;
  soldtoparty        : kunnr;
  netamount          : abap.curr(15,2);
  currencycode       : waers;
  overallstatus      : abap.char(1);
  locallastchangedat : abp_locinst_lastchange_tstmpl;
  lastchangedat      : abp_lastchange_tstmpl;
  "%admin"           : include sych_bdl_draft_admin_inc;
}`, 'Draft table as generated (field names follow CDS element names)')}
${UL(['Field names follow the CDS element names, not the active table. Regenerate via quick fix after adding fields to the view.', 'The include <code>sych_bdl_draft_admin_inc</code> holds draft UUID, creation/change user and time, and in-process flags.', 'With late numbering, the draft table needs an extra DRAFTUUID raw(16) key field. ' + E('doc')])}` },
        { id: 'auth', t: 'Authorization in draft', h: `
${CO('fix', '"Activate checks update authorization"', `<p>For Edit and Resume the framework checks the authorization control for <b>create</b>. For Activate, Discard and Prepare the authorization methods are <b>not called</b>. Block activation by an authorization check in a validation assigned to Prepare. ${E('doc')}</p>`)}` },
        { id: 'unmanaged', t: 'Draft in unmanaged BOs', h: `
<p>Draft handling is in all scenarios managed by the RAP transactional engine. In an unmanaged draft BO, your behavior pool implements the business logic for active instances only; draft instances are read, written and locked by the framework. ${E('doc')} Determinations and validations become available because the BO is draft-enabled.</p>` },
        { id: 'eml', t: 'Draft with EML', h: `
${C('abap', `
" create a new draft
MODIFY ENTITIES OF zr_salesorder
  ENTITY SalesOrder CREATE FIELDS ( SoldToParty CurrencyCode )
  WITH VALUE #( ( %cid = 'D1' %is_draft = if_abap_behv=>mk-on SoldToParty = '0000100001' CurrencyCode = 'EUR' ) )
  MAPPED DATA(m).

" edit an active instance -> draft
MODIFY ENTITIES OF zr_salesorder
  ENTITY SalesOrder EXECUTE Edit FROM VALUE #( ( %key-SalesOrderUUID = active_uuid  %param-preserve_changes = abap_true ) )
  MAPPED DATA(m2) FAILED DATA(f2).

" activate
MODIFY ENTITIES OF zr_salesorder
  ENTITY SalesOrder EXECUTE Activate FROM VALUE #( ( %key-SalesOrderUUID = active_uuid ) )
  MAPPED DATA(m3) FAILED DATA(f3) REPORTED DATA(r3).
COMMIT ENTITIES.`, 'Draft operations from ABAP')}
${CO('warn', 'Edit parameter', `<p>The Edit action has a parameter <code>preserve_changes</code>: true keeps an existing draft instead of failing/overwriting. Check the Edit signature in your release. ${E('rel')}</p>`)}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Forgetting %is_draft in mapped or %tky → "instance not found" for drafts.', 'Total ETag field not updated on item changes → conflicts not detected. Annotate it lastChangedAt on the root.', 'Drawing document numbers on modify → numbers burned by discarded drafts.', 'Expecting validations on every PATCH in draft. They run on Activate/Prepare.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 20 */
  HUB.page('eml', function () {
    return {
      n: '20', title: 'EML (Entity Manipulation Language)', group: 'Runtime & Transaction',
      intro: 'EML is how ABAP code reads and changes RAP BOs: in behavior implementations, in other BOs, in reports, tests and background jobs. Long and short forms, responses, commit handling, dynamic EML and the rules for using it inside a BO.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: '', df: 3, dfNote: '',
      takeaways: ['MODIFY ENTITIES / READ ENTITIES work on the transactional buffer; COMMIT ENTITIES triggers the save sequence.', 'Inside a behavior implementation: IN LOCAL MODE for your own BO, never COMMIT or ROLLBACK ENTITIES.', 'Always evaluate FAILED and REPORTED; check sy-subrc after COMMIT ENTITIES.', 'Do not run EML in loops: one statement for all keys.', 'Dynamic EML (OPERATIONS) for generic tools.'],
      concepts: ['MODIFY ENTITIES', 'READ ENTITIES', 'COMMIT ENTITIES', 'ROLLBACK ENTITIES', 'IN LOCAL MODE', 'PRIVILEGED', 'SET LOCKS'],
      related: ['rap-fundamentals', 'transactional-lifecycle', 'numbering', 'testing', 'error-handling'],
      keywords: ['MODIFY ENTITIES', 'MODIFY ENTITY', 'READ ENTITIES', 'READ ENTITY', 'COMMIT ENTITIES', 'ROLLBACK ENTITIES', 'RESPONSE OF', 'IN LOCAL MODE', 'PRIVILEGED', 'AUGMENTING', 'SET LOCKS', 'GET PERMISSIONS', 'OPERATIONS', 'EXECUTE', 'BY \\_assoc', 'LINK'],
      sources: [['ABAP Keyword Docs: ABAP EML', KD + 'ABENEML.html'], ['ABAP Keyword Docs: MODIFY ENTITIES', KD + 'ABAPMODIFY_ENTITY_ENTITIES.html'], ['ABAP Keyword Docs: READ ENTITIES', KD + 'ABAPREAD_ENTITY_ENTITIES.html'], ['ABAP Keyword Docs: COMMIT ENTITIES', KD + 'ABAPCOMMIT_ENTITIES.html'], ['ABAP cheat sheet: ABAP EML in RAP', 'https://github.com/SAP-samples/abap-cheat-sheets/blob/main/08_EML_ABAP_for_RAP.md']],
      sections: [
        { id: 'flow', t: 'Round trip', h: D('eml-flow') },
        { id: 'read', t: 'READ', h: `
${C('abap', `
READ ENTITIES OF zr_salesorder
  ENTITY SalesOrder
    ALL FIELDS WITH VALUE #( ( SalesOrderUUID = key1 ) ( SalesOrderUUID = key2 ) )
    RESULT DATA(orders)
  ENTITY SalesOrder BY \\_Item
    FIELDS ( Product Quantity ) WITH VALUE #( ( SalesOrderUUID = key1 ) )
    RESULT DATA(items) LINK DATA(links)
  FAILED DATA(failed)
  REPORTED DATA(reported).

" short form for one entity
READ ENTITY zr_salesorder FIELDS ( OverallStatus ) WITH VALUE #( ( SalesOrderUUID = key1 ) ) RESULT DATA(st).`, 'Long and short form')}` },
        { id: 'modify', t: 'MODIFY', h: `
${C('abap', `
MODIFY ENTITIES OF zr_salesorder
  ENTITY SalesOrder
    UPDATE FIELDS ( SoldToParty ) WITH VALUE #( ( SalesOrderUUID = key1 SoldToParty = '0000100002' ) )
    EXECUTE release FROM VALUE #( ( SalesOrderUUID = key2 ) )
    DELETE FROM VALUE #( ( SalesOrderUUID = key3 ) )
  ENTITY Item
    UPDATE SET FIELDS WITH VALUE #( ( ItemUUID = item1 Quantity = 5 ) )   " SET FIELDS: all non-initial values
  MAPPED DATA(mapped) FAILED DATA(failed) REPORTED DATA(reported).

IF failed IS INITIAL.
  COMMIT ENTITIES RESPONSE OF zr_salesorder FAILED DATA(cf) REPORTED DATA(cr).
  IF sy-subrc <> 0.
    " save rejected (validations / check_before_save); messages in cr
  ENDIF.
ELSE.
  ROLLBACK ENTITIES.
ENDIF.`, 'Several operations in one statement')}
${T(['Field selection', 'Meaning'],
  [['<code>FIELDS ( a b )</code>', 'Only these fields (sets %control)'],
   ['<code>SET FIELDS WITH</code>', 'All fields with non-initial values'],
   ['<code>FROM itab</code>', 'You fill %control yourself'],
   ['<code>ALL FIELDS</code> (read)', 'All fields']])}` },
        { id: 'inside', t: 'EML inside a behavior implementation', h: `
${UL(['Use <code>IN LOCAL MODE</code> for your own BO: no authorization/feature checks, readonly fields writable.', 'Never COMMIT ENTITIES / ROLLBACK ENTITIES in handler or saver methods.', 'No MODIFY in validations, features, authorization or functions.', 'Cross-BO MODIFY in determinations/actions is allowed (no IN LOCAL MODE for the other BO); the other BO is saved in the same transaction.', 'In saver methods: READ only in managed BOs with IN LOCAL MODE during adjust_numbers/save. ' + E('doc')])}` },
        { id: 'commit', t: 'COMMIT ENTITIES variants', h: `
${T(['Variant', 'Use'],
  [['<code>COMMIT ENTITIES.</code>', 'Save everything, check sy-subrc'],
   ['<code>COMMIT ENTITIES RESPONSE OF bdef FAILED f REPORTED r.</code>', 'Get late responses per BO'],
   ['<code>COMMIT ENTITIES RESPONSES FAILED f REPORTED r.</code>', 'Generic responses for all BOs'],
   ['<code>COMMIT ENTITIES BEGIN ... CONVERT KEY ... COMMIT ENTITIES END.</code>', 'Late numbering: final keys'],
   ['<code>COMMIT ENTITIES IN SIMULATION MODE</code>', 'Run the early save phase only (checks) ' + E('rel')]])}
${CO('warn', 'sy-subrc after COMMIT ENTITIES', `<p>0 = saved. A non-zero value means the save was rejected (for example by a validation); with CL_ABAP_BEHAVIOR_SAVER_FAILED, a failure in the late phase gives 8 and you must call ROLLBACK ENTITIES. ${E('doc')}</p>`)}` },
        { id: 'locks', t: 'SET LOCKS and GET PERMISSIONS', h: `
${C('abap', `
SET LOCKS OF zr_salesorder
  ENTITY SalesOrder FROM VALUE #( ( SalesOrderUUID = key1 ) )
  FAILED DATA(lock_failed).`, 'Lock instances before a long operation')}
<p>GET PERMISSIONS: see ${L('authorization-feature-control')}.</p>` },
        { id: 'dynamic', t: 'Dynamic EML', h: `
${C('abap', `
DATA ops TYPE abp_behv_changes_tab.
DATA upd TYPE TABLE FOR UPDATE zr_salesorder.
upd = VALUE #( ( SalesOrderUUID = key1  OverallStatus = 'N'  %control-OverallStatus = if_abap_behv=>mk-on ) ).
ops = VALUE #( ( op = if_abap_behv=>op-m-update  entity_name = 'ZR_SALESORDER'  instances = REF #( upd ) ) ).
MODIFY ENTITIES OPERATIONS ops FAILED DATA(f) REPORTED DATA(r).`, 'MODIFY ENTITIES OPERATIONS')}` },
        { id: 'bgpf', t: 'EML after the save: background processing', h: `
<p>Follow-up work that must run after commit (send mail, call a slow API, post to another system) belongs in the background processing framework (bgPF), registered in the late save phase. CL_BGMC_PROCESS_FACTORY is released (Level A). ${E('doc', 'Checked: Cloudification Repository')} ${E('rel')}</p>` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['EML inside LOOP AT keys: N buffer round trips. Build one table.', 'Ignoring FAILED after MODIFY and committing anyway.', 'COMMIT WORK after COMMIT ENTITIES (redundant) or instead of it (does not run the save sequence of RAP BOs).', 'Using EML from a classic report on a draft BO without %is_draft: you touch the active instance.'])}` }
      ]
    };
  });
})();
