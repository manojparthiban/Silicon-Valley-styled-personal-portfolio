/* Pages 12-16: lifecycle, LUW and save sequence, determinations, validations, actions and functions. */
(function () {
  var KD = HUBSRC.KD;

  /* ------------------------------------------------------------------ 12 */
  HUB.page('transactional-lifecycle', function () {
    return {
      n: '12', title: 'RAP Transactional Lifecycle', group: 'Runtime & Transaction',
      intro: 'A RAP transaction runs in two halves: an interaction phase that fills the transactional buffer, and a save sequence that persists it. This page explains where a transaction starts and ends for OData, EML, draft and background processing.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'Basis for every save-sequence question.', df: 3, dfNote: '',
      takeaways: ['Interaction phase: any number of MODIFY/READ calls against the buffer; nothing is persisted.', 'Save sequence: triggered once by COMMIT ENTITIES or by the end of an OData change set.', 'An OData V4 change set is one RAP transaction; each request outside a change set is its own.', 'With draft, every request is saved into the draft table; Activate saves to the active table.', 'The transactional buffer lives for the RAP transaction inside one ABAP session; it is cleaned in cleanup.'],
      concepts: ['interaction phase', 'save sequence', 'transactional buffer', 'change set', 'RAP transaction'],
      related: ['luw-save-sequence', 'eml', 'draft', 'error-handling', 'behavior-implementation'],
      keywords: ['interaction phase', 'save sequence', 'RAP transaction', 'transactional buffer', 'change set', '$batch', 'COMMIT ENTITIES', 'ROLLBACK ENTITIES'],
      sources: [['ABAP Keyword Docs: RAP transaction', KD + 'ABENRAP_LUW_GLOSRY.html'], ['ABAP Keyword Docs: RAP interaction phase', KD + 'ABENRAP_INT_PHASE_GLOSRY.html'], ['ABAP Keyword Docs: Phases of a RAP transaction (example)', KD + 'ABENRAP_LUW_ABEXA.html'], ['ABAP Keyword Docs: transactional buffer', KD + 'ABENTRANSACTIONAL_BUFFER_GLOSRY.html']],
      sections: [
        { id: 'overview', t: 'Lifecycle at a glance', h: D('lifecycle') },
        { id: 'boundaries', t: 'Where a RAP transaction starts and ends', h: `
${T(['Consumer', 'Starts', 'Ends', 'Notes'],
  [['OData V4 single request (POST/PATCH/DELETE/action)', 'Request arrives', 'End of the request: save sequence', 'Response contains the result or errors'],
   ['OData V4 $batch change set', 'First request of the change set', 'End of the change set', 'All requests succeed or all fail together'],
   ['OData V4 $batch without change set', 'Each request', 'Each request', 'Independent transactions'],
   ['EML in a class or report', 'First MODIFY writes to the buffer', 'COMMIT ENTITIES or ROLLBACK ENTITIES', 'You own the commit'],
   ['EML inside the BO (behavior pool)', 'Part of the caller transaction', 'Never commit here', 'COMMIT ENTITIES is forbidden in handler and saver methods'],
   ['Background processing (bgPF)', 'Inside the process step', 'Framework commit for the step', 'Use for follow-up work after save ' + E('rel')]])}
${CO('warn', 'Reads alone do not save anything', `<p>If only READ ENTITIES ran before COMMIT ENTITIES, only <code>cleanup</code> is called. ${E('doc')}</p>`)}` },
        { id: 'buffer', t: 'The transactional buffer', h: `
${UL(['Managed: the framework buffer holds all instances created, read for update or changed, per BO entity.', 'Unmanaged: your buffer (static class or the legacy API buffer). The framework only orchestrates.', 'READ ENTITIES returns buffer state, including unsaved changes. Plain SELECT on the table returns the persisted state only: never use SELECT to read your own changes inside a transaction.', 'The buffer survives across all requests of one change set, but not across HTTP requests in non-draft scenarios.'])}
${CO('tip', 'SELECT vs READ ENTITIES', `<p>In a determination triggered on create, a SELECT on zso_head finds nothing: the row exists only in the buffer. READ ENTITIES ... IN LOCAL MODE finds it. ${E('obs')}</p>`)}` },
        { id: 'draft-vs-nondraft', t: 'Draft vs non-draft', h: `${D('draft-vs-active')}
${T(['', 'Non-draft', 'Draft'],
  [['When are validations run?', 'Every request (save sequence)', 'On Activate, and on Prepare if assigned'],
   ['When is data persisted?', 'End of each request', 'Draft table at the end of each request; active table on Activate'],
   ['Locking', 'Per request', 'Exclusive lock from Edit to Activate/Discard (durable lock with expiry)'],
   ['User experience', 'Error returns immediately', 'User can keep invalid data in the draft until saving']])}` },
        { id: 'phases', t: 'What happens in each phase', h: `
<p>The detailed phase table with triggers, available data, allowed statements and failure effects is on ${L('luw-save-sequence', '13 RAP LUW and Save Sequence')}.</p>
${OL(['Consumer sends operations → framework checks global authorization, global features, precheck.', 'Instance authorization and instance features are evaluated (if declared).', 'Lock and ETag check (modifying operations).', 'Operation executes (framework or your method) → buffer updated.', 'Determinations on modify triggered by that change.', 'Repeat for every operation of the request / change set.', 'Save sequence: finalize, check_before_save, (cleanup_finalize), adjust_numbers, save / save_modified, cleanup.'])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Expecting data to be in the DB right after MODIFY ENTITIES.', 'Calling COMMIT ENTITIES in a loop per instance: one commit per business transaction is the norm.', 'Mixing COMMIT WORK and COMMIT ENTITIES in a report: COMMIT ENTITIES already issues the commit; an extra COMMIT WORK is useless at best.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 13 */
  HUB.page('luw-save-sequence', function () {
    return {
      n: '13', title: 'RAP LUW and Save Sequence', group: 'Runtime & Transaction',
      intro: 'The exact order of saver methods, what each one may do, what a failure causes, how the RAP transaction relates to the SAP LUW and the database LUW, and why your code never calls COMMIT WORK.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'Separates senior from mid-level candidates.', df: 5, dfNote: 'Precise rules, many traps.',
      takeaways: ['Order: finalize → check_before_save → [cleanup_finalize on failure] → adjust_numbers → save/save_modified → cleanup.', 'Early save phase can reject; after check_before_save succeeds there is no way back.', 'The late save phase is the only place for DB writes, update task, bgRFC and RAISE ENTITY EVENT.', 'COMMIT WORK and ROLLBACK WORK are forbidden while RAP is the transaction owner; the framework commits.', 'A validation failure rejects the whole buffer, which stays filled: correct the data or ROLLBACK ENTITIES.'],
      concepts: ['early save phase', 'late save phase', 'point of no return', 'controlled SAP LUW', 'cleanup_finalize', 'CL_ABAP_TX'],
      related: ['transactional-lifecycle', 'behavior-implementation', 'numbering', 'error-handling', 'debugging'],
      keywords: ['finalize', 'check_before_save', 'cleanup_finalize', 'adjust_numbers', 'save', 'save_modified', 'cleanup', 'map_messages', 'early save phase', 'late save phase', 'controlled SAP LUW', 'ABAPINVALID_STMTS_IN_TX', 'CL_ABAP_TX', 'COMMIT WORK', 'point of no return', 'CX_ABAP_BEHV_CYCLIC_FINALIZE'],
      sources: [['ABAP Keyword Docs: RAP saver methods', KD + 'ABENABP_SAVER_METHODS.html'], ['ABAP Keyword Docs: finalize', KD + 'ABENSAVER_FINALIZE.html'], ['ABAP Keyword Docs: check_before_save', KD + 'ABENSAVER_CHECK_BEFORE_SAVE.html'], ['ABAP Keyword Docs: cleanup_finalize', KD + 'ABAPSAVER_CLASS_CLEANUP_FINALIZE.html'], ['ABAP Keyword Docs: adjust_numbers', KD + 'ABENSAVER_ADJUST_NUMBERS.html'], ['ABAP Keyword Docs: restrictions in transactional phases', KD + 'ABAPINVALID_STMTS_IN_TX.html'], ['ABAP Keyword Docs: CL_ABAP_TX', KD + 'ABAPRAP_CL_ABAP_TX.html']],
      sections: [
        { id: 'sequence', t: 'The sequence', h: D('save-seq') },
        { id: 'phase-table', t: 'Phase by phase', wide: true, h: `
${T(['Method', 'Phase', 'Triggered by', 'Data available', 'Modify buffer?', 'Report errors?', 'DB writes?', 'If it fails'],
  [['finalize', 'Early save', 'COMMIT ENTITIES / end of change set; first method', 'Buffer via READ ENTITIES; managed: on-save determinations run here', 'y:Yes (EML MODIFY)', 'y:failed, reported (LATE)', 'n:No', 'cleanup_finalize, back to interaction phase, buffer kept'],
   ['check_before_save', 'Early save', 'After finalize', 'Buffer; managed: validations run here', 'n:No', 'y:failed, reported (LATE)', 'n:No', 'cleanup_finalize, back to interaction phase, buffer kept'],
   ['cleanup_finalize', 'Early save', 'Only if finalize or check_before_save reported failed', 'No parameters', 'y:Yes (to undo finalize changes)', 'n:No', 'n:No', '–'],
   ['adjust_numbers', 'Late save', 'Only with late numbering', 'Buffer; mapped LATE, reported LATE', 'n:No', 'm:reported only (failed with _SAVER_FAILED)', 'y:Yes', 'Runtime error (unless _SAVER_FAILED)'],
   ['save / save_modified', 'Late save', 'After adjust_numbers', 'Buffer (save) or create/update/delete parameters (save_modified)', 'n:No', 'm:reported only (failed with _SAVER_FAILED)', 'y:Yes, also update task, bgRFC, events', 'Runtime error (unless _SAVER_FAILED)'],
   ['cleanup', 'Cleanup', 'End of every save sequence; also after ROLLBACK ENTITIES', 'None', 'n:No', 'n:No', 'n:No', '–'],
   ['map_messages', 'Early save', 'Optional, unmanaged', 'Transition messages of foreign entities', 'n:No', 'y:maps reported', 'n:No', '–']])}
${CO('note', 'Point of no return', `<p>Once check_before_save has finished without failures (with CL_ABAP_BEHAVIOR_SAVER), the transaction cannot be rejected any more. Everything after that must succeed. ${E('doc')}</p>`)}` },
        { id: 'corrections', t: 'Corrections to common preliminary notes', h: `
${CO('fix', '"All saver methods appear in every BO"', `<p>The documented saver method set depends on the implementation type. Unmanaged: finalize, check_before_save, adjust_numbers (late numbering only, then mandatory), save (mandatory), map_messages, cleanup, cleanup_finalize. Managed with additional or unmanaged save: adjust_numbers (late numbering), save_modified (mandatory), cleanup (only with "and cleanup"). A pure managed BO without late numbering needs no saver class at all. ${E('doc')}</p>`)}
${CO('fix', '"Validations run in finalize"', `<p>In a managed BO, on-save <b>determinations</b> run during finalize, <b>validations</b> during check_before_save. That is why a determination on save can still change data that a validation then checks. ${E('doc')}</p>`)}
${CO('fix', '"cleanup_finalize runs after every save"', `<p>cleanup_finalize runs only when finalize or check_before_save fail. Its job is to undo what finalize changed, because the transaction returns to the interaction phase and the buffer stays. ${E('doc')}</p>`)}
${CO('fix', '"RAP LUW and SAP LUW are the same thing"', `<p>The RAP transaction (RAP LUW) is the span from the first buffer change to COMMIT/ROLLBACK ENTITIES. It runs inside one SAP LUW, which the framework closes with its commit. Within the SAP LUW, several database LUWs can occur (implicit DB commits in the modify phase), which is exactly why DB writes are only allowed in the late save phase. ${E('doc')}</p>`)}
${CO('fix', '"If a validation fails the buffer is discarded"', `<p>The save is rejected and the whole buffer content of the transaction is rejected, but the buffer is not emptied. Further COMMIT ENTITIES fail until the data is corrected or ROLLBACK ENTITIES is called. ${E('doc')}</p>`)}` },
        { id: 'luw', t: 'RAP LUW, SAP LUW, DB LUW', h: `${D('luw')}
${T(['Term', 'Scope', 'Ended by'],
  [['RAP transaction (RAP LUW)', 'Buffer changes for all BOs involved', 'COMMIT ENTITIES / ROLLBACK ENTITIES / end of OData change set'],
   ['SAP LUW', 'All changes committed together, incl. update task', 'COMMIT WORK issued by the RAP framework'],
   ['DB LUW', 'One database transaction', 'Explicit or implicit DB commit (e.g. work process change, RFC, WAIT)']])}` },
        { id: 'controlled', t: 'Controlled SAP LUW: what is allowed where', h: `
${T(['Statement', 'Modify phase (interaction + early save)', 'Save phase (late save)'],
  [['DB modification on the standard connection', 'n:not allowed', 'y:allowed'],
   ['CALL FUNCTION ... IN UPDATE TASK', 'n:not allowed', 'y:allowed'],
   ['bgRFC / background processing registration', 'n:not allowed', 'y:allowed'],
   ['RAISE ENTITY EVENT', 'n:not allowed', 'y:allowed'],
   ['Synchronous / asynchronous RFC', 'y:allowed', 'n:not allowed'],
   ['COMMIT WORK / ROLLBACK WORK', 'n:not allowed', 'n:not allowed'],
   ['Commit on a secondary DB connection', 'y:allowed', 'y:allowed'],
   ['Dynpro, CALL TRANSACTION, SUBMIT', 'n:not allowed', 'n:not allowed']])}
<p>The checks are enforced for RAP and for code that sets phases with <code>CL_ABAP_TX</code> (released). On-premise they become strict when the checkpoint group CC_STMT is activated or in ABAP Cloud. Violations end with runtime error ABAPINVALID_STMTS_IN_TX (or BEHAVIOR_ILLEGAL_STATEMENT). ${E('doc')} ${E('rel', 'strictness differs on-premise')}</p>` },
        { id: 'no-commit', t: 'Why there is no COMMIT WORK', h: `
${UL(['The framework coordinates several BOs in one transaction: a sales order and a cross-BO change to a business partner must commit together.', 'A COMMIT WORK in your method would persist half a transaction and leave buffers of other BOs inconsistent.', 'Update task and bgRFC registrations in save are executed by the framework commit.', 'In a report or test, COMMIT ENTITIES is your commit. It runs the save sequence and the database commit.'])}
${C('pseudo:abap', `
" Wrong: inside an action
CALL FUNCTION 'BAPI_SALESORDER_CHANGE' ...
CALL FUNCTION 'BAPI_TRANSACTION_COMMIT'.        " runtime error in the controlled SAP LUW

" Right: in save_modified of a managed BO with unmanaged save
CALL FUNCTION 'BAPI_SALESORDER_CHANGE' ...      " no commit; the framework commits`, 'Commit handling')}` },
        { id: 'cyclic', t: 'Cross-BO and cyclic finalize', h: `
<p>If finalize of BO A modifies BO B, finalize of B runs (again). If B then modifies A after A's finalize, A's finalize is called again. A cycle raises CX_ABAP_BEHV_CYCLIC_FINALIZE. Keep cross-BO modifications one-directional. ${E('doc')}</p>` },
        { id: 'debug', t: 'Debugging the save sequence', h: `
${UL(['Breakpoints: in managed BOs set them in your on-save determinations and validations; in unmanaged or with additional save, in the saver methods.', 'If check_before_save fails, look at <code>failed</code> and <code>reported</code> after COMMIT ENTITIES with RESPONSE OF.', 'Dump in save? ST22: ABAPINVALID_STMTS_IN_TX points at the forbidden statement and the phase.', 'SAT trace on the OData request shows the order of saver calls.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 14 */
  HUB.page('determinations', function () {
    return {
      n: '14', title: 'Determinations', group: 'Business Logic',
      intro: 'Determinations derive values automatically when trigger conditions are met: on modify for immediate feedback, on save for values that only matter when persisting. Nine worked examples with BDEF, ABAP, timing, mistakes and debugging hints.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'Always asked together with validations.', df: 3, dfNote: '',
      takeaways: ['<code>determination X on modify { ... }</code> runs right after the triggering change; <code>on save</code> runs in finalize.', 'Triggers: create, update, delete, field changes of the same entity. <code>update</code> on save only together with <code>create</code>.', 'Order is not fixed and they can run more than once: make them idempotent.', 'Not available in unmanaged non-draft BOs.', 'Use IN LOCAL MODE to write readonly fields; report messages through reported.'],
      concepts: ['on modify', 'on save', 'trigger', 'idempotent', 'determine action'],
      related: ['validations', 'luw-save-sequence', 'draft', 'actions-functions', 'behavior-implementation'],
      keywords: ['determination', 'on modify', 'on save', 'FOR DETERMINE', 'trigger', 'determine action', 'notrigger'],
      sources: [['ABAP Keyword Docs: determinations', KD + 'ABENBDL_DETERMINATIONS.html'], ['ABAP Keyword Docs: FOR DETERMINE', KD + 'ABAPHANDLER_METH_DETERMINE.html'], ['ABAP Keyword Docs: determine actions', KD + 'ABENBDL_DETERMINE_ACTION.html']],
      sections: [
        { id: 'timing', t: 'Timing', h: `${D('det-val')}
${T(['', 'on modify', 'on save'],
  [['Runs', 'Directly after the triggering operation (interaction phase)', 'In finalize (early save phase)'],
   ['User sees result', 'In the same response (draft: immediately in the UI with side effects)', 'After save'],
   ['Typical use', 'Defaults, totals, dependent fields', 'Document numbers, final status, stamps'],
   ['Triggers', 'create, update, delete, field', 'create, update (only with create), delete, field']])}` },
        { id: 'ex1', t: 'Example 1: initial status on create', h: `
${C('bdef', `determination setInitialStatus on modify { create; }`, 'BDEF')}
${C('abap', `
METHOD setinitialstatus.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder FIELDS ( OverallStatus ) WITH CORRESPONDING #( keys )
    RESULT DATA(orders).
  DELETE orders WHERE OverallStatus IS NOT INITIAL.
  CHECK orders IS NOT INITIAL.
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder UPDATE FIELDS ( OverallStatus )
    WITH VALUE #( FOR o IN orders ( %tky = o-%tky  OverallStatus = 'N' ) ).
ENDMETHOD.`, 'Default status')}
${KV([['Timing', 'Right after create; in draft visible immediately.'], ['Mistake', 'Overwriting a status the consumer supplied: always check for initial first.'], ['Debug', 'Breakpoint in the method; if not hit, the create did not go through this entity (e.g. created via a different BO).']])}` },
        { id: 'ex2', t: 'Example 2: header total from items', h: `
${C('bdef', `
// in the Item entity
determination calcItemAmount on modify { create; field Quantity, Product; }
// in the SalesOrder entity
internal action recalcTotal;`, 'BDEF')}
${C('abap', `
METHOD calcitemamount.  " handler of entity Item
  " ... calculate item NetAmount first (see example 6) ...
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY Item BY \\_Header FIELDS ( SalesOrderUUID ) WITH CORRESPONDING #( keys )
    RESULT DATA(headers).
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder EXECUTE recalcTotal
    FROM CORRESPONDING #( headers ).
ENDMETHOD.

METHOD recalctotal.     " handler of entity SalesOrder
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder BY \\_Item FIELDS ( NetAmount CurrencyCode ) WITH CORRESPONDING #( keys )
    RESULT DATA(items).
  DATA upd TYPE TABLE FOR UPDATE zr_salesorder.
  LOOP AT keys INTO DATA(k).
    DATA(total) = REDUCE #( INIT s TYPE zr_salesorder-NetAmount
                            FOR i IN items WHERE ( SalesOrderUUID = k-SalesOrderUUID ) NEXT s = s + i-NetAmount ).
    APPEND VALUE #( %tky = k-%tky  NetAmount = total  %control-NetAmount = if_abap_behv=>mk-on ) TO upd.
  ENDLOOP.
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE ENTITY SalesOrder UPDATE FROM upd.
ENDMETHOD.`, 'Item change recalculates the header total')}
${KV([['Timing', 'On modify of the item; the internal action updates the header in the same request.'], ['Mistake', 'Trying to trigger a header determination on an item field: triggers must be fields of the same entity.'], ['Debug', 'Check that the internal action is reached; if the item delete must also recalc, add a delete trigger.']])}
${CO('note', 'Mixed currencies', `<p>The REDUCE sums amounts without conversion. Real code must reject or convert items in a different currency. ${E('rec')}</p>`)}` },
        { id: 'ex3', t: 'Example 3: document number on save', h: `
${C('bdef', `determination drawSalesOrderNo on save { create; }`, 'BDEF')}
${C('abap', `
METHOD drawsalesorderno.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder FIELDS ( SalesOrder ) WITH CORRESPONDING #( keys )
    RESULT DATA(orders).
  DELETE orders WHERE SalesOrder IS NOT INITIAL.
  DATA upd TYPE TABLE FOR UPDATE zr_salesorder.
  LOOP AT orders INTO DATA(o).
    TRY.
        cl_numberrange_runtime=>number_get( EXPORTING nr_range_nr = '01' object = 'ZSO'
                                            IMPORTING number = DATA(nr) ).
        APPEND VALUE #( %tky = o-%tky  SalesOrder = CONV #( nr+10 )  %control-SalesOrder = if_abap_behv=>mk-on ) TO upd.
      CATCH cx_number_ranges INTO DATA(x).
        APPEND VALUE #( %tky = o-%tky  %msg = new_message_with_text( text = x->get_text( ) ) ) TO reported-salesorder.
    ENDTRY.
  ENDLOOP.
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE ENTITY SalesOrder UPDATE FROM upd.
ENDMETHOD.`, 'Human-readable number drawn on save (UUID stays the key)')}
${KV([['Timing', 'finalize: only once the user saves. Draft: on Activate.'], ['Mistake', 'Drawing the number on modify: every abandoned draft burns a number.'], ['Gaps', 'A number drawn in finalize is lost if check_before_save then fails. If gap-free numbering is required, use late numbering and draw in adjust_numbers. ' + E('obs')]])}` },
        { id: 'ex4', t: 'Example 4: item number sequence', h: `
${C('bdef', `determination setItemNo on modify { create; }`, 'BDEF (Item)')}
${C('abap', `
METHOD setitemno.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY Item BY \\_Header FIELDS ( SalesOrderUUID ) WITH CORRESPONDING #( keys )
    RESULT DATA(headers).
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder BY \\_Item FIELDS ( ItemNo ) WITH CORRESPONDING #( headers )
    RESULT DATA(all_items).
  DATA upd TYPE TABLE FOR UPDATE zr_salesorderitem.
  LOOP AT headers INTO DATA(h).
    DATA(max) = REDUCE i( INIT m = 0 FOR it IN all_items WHERE ( SalesOrderUUID = h-SalesOrderUUID ) NEXT m = nmax( val1 = m val2 = CONV i( it-ItemNo ) ) ).
    LOOP AT all_items INTO DATA(it) WHERE SalesOrderUUID = h-SalesOrderUUID AND ItemNo IS INITIAL.
      max += 10.
      APPEND VALUE #( %tky = it-%tky  ItemNo = max  %control-ItemNo = if_abap_behv=>mk-on ) TO upd.
    ENDLOOP.
  ENDLOOP.
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE ENTITY Item UPDATE FROM upd.
ENDMETHOD.`, 'Next item number in steps of 10')}
${KV([['Mistake', 'Reading with SELECT MAX: misses items created in the same transaction.'], ['Debug', 'Inspect all_items in the debugger: it includes buffered items.']])}` },
        { id: 'ex5', t: 'Example 5: copy currency from header to item', h: `
${C('bdef', `determination inheritCurrency on modify { create; }`, 'BDEF (Item)')}
${C('abap', `
METHOD inheritcurrency.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY Item FIELDS ( CurrencyCode ) WITH CORRESPONDING #( keys ) RESULT DATA(items)
    ENTITY Item BY \\_Header FIELDS ( CurrencyCode ) WITH CORRESPONDING #( keys ) RESULT DATA(headers) LINK DATA(links).
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY Item UPDATE FIELDS ( CurrencyCode )
    WITH VALUE #( FOR i IN items WHERE ( CurrencyCode IS INITIAL )
                  LET hk = links[ source-%tky = i-%tky ]-target IN
                  ( %tky = i-%tky  CurrencyCode = headers[ KEY id %tky = hk-%tky ]-CurrencyCode ) ).
ENDMETHOD.`, 'Use LINK to map child to parent')}
${KV([['Mistake', 'Not using LINK: matching by key fields breaks when draft and active instances coexist.']])}` },
        { id: 'ex6', t: 'Example 6: price lookup when product changes', h: `
${C('bdef', `determination calcItemAmount on modify { create; field Product, Quantity; }`, 'BDEF (Item)')}
${C('abap', `
METHOD calcitemamount.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY Item FIELDS ( Product Quantity CurrencyCode ) WITH CORRESPONDING #( keys )
    RESULT DATA(items).
  DATA(prices) = zcl_price_service=>get_prices( VALUE #( FOR i IN items ( i-Product ) ) ).
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY Item UPDATE FIELDS ( NetAmount )
    WITH VALUE #( FOR i IN items
                  ( %tky = i-%tky
                    NetAmount = i-Quantity * VALUE #( prices[ product = i-Product ]-price OPTIONAL ) ) ).
ENDMETHOD.`, 'Item amount from a price service')}
${KV([['Timing', 'On modify so the user sees the amount while editing (draft).'], ['Side effect', '<code>field Product affects field NetAmount;</code> makes Fiori re-read the field.'], ['Mistake', 'One price API call per item inside the loop: collect products and call once.']])}` },
        { id: 'ex7', t: 'Example 7: reset approval when a critical field changes', h: `
${C('bdef', `determination resetApproval on save { field SoldToParty, NetAmount; }`, 'BDEF')}
${C('abap', `
METHOD resetapproval.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder FIELDS ( OverallStatus ) WITH CORRESPONDING #( keys )
    RESULT DATA(orders).
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder UPDATE FIELDS ( OverallStatus )
    WITH VALUE #( FOR o IN orders WHERE ( OverallStatus = 'A' ) ( %tky = o-%tky  OverallStatus = 'N' ) ).
ENDMETHOD.`, 'Approved order becomes new again')}
${KV([['Timing', 'On save: the reset happens once, not on every keystroke.'], ['Mistake', 'Triggering on a field that the determination itself changes: loops are prevented by the framework, but the logic becomes hard to follow.']])}` },
        { id: 'ex8', t: 'Example 8: determine action for on-demand checks', h: `
${C('bdef', `
determine action recalculate
{
  determination calcItemAmount;      // must be listed with entity prefix if in child: Item~calcItemAmount
  determination resetApproval;
}`, 'BDEF (SalesOrder)')}
${C('abap', `
MODIFY ENTITIES OF zr_salesorder
  ENTITY SalesOrder EXECUTE recalculate FROM VALUE #( ( %tky = so_key ) )
  REPORTED DATA(rep) FAILED DATA(fail).`, 'Executing the determine action from EML')}
${KV([['Use', 'Run determinations/validations explicitly, e.g. from the UI before saving or via side effects.'], ['Note', 'Prepare in draft is a predefined determine action. ' + E('doc')]])}` },
        { id: 'ex9', t: 'Example 9: draft-only recalculation with side effects', h: `
${C('bdef', `
side effects
{
  field Quantity affects field NetAmount, field _Header.NetAmount;
}`, 'BDEF (Item)')}
<p>Combined with example 2 and 6, Fiori Elements re-reads the item and header amounts after the user leaves the Quantity field in a draft. Without side effects the values are correct in the backend but stale on screen until refresh. ${E('doc')}</p>` },
        { id: 'rules', t: 'Rules and pitfalls', h: `
${UL(['Not available in unmanaged non-draft BOs. ' + E('doc'), 'Order between determinations is not fixed. ' + E('doc'), 'Determinations can run several times in one transaction: idempotent code only.', 'A determination triggered by a field change it makes itself is not re-triggered endlessly, but design to avoid it.', 'Fields with <code>notrigger</code> cannot be triggers.', 'Names: maximum 30 characters.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 15 */
  HUB.page('validations', function () {
    return {
      n: '15', title: 'Validations', group: 'Business Logic',
      intro: 'Validations check consistency on save and can reject the whole transaction. Ten examples, the difference between state and transition messages, and how validations behave in draft.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: '', df: 3, dfNote: '',
      takeaways: ['<code>validation X on save { create; field F; }</code>; triggers: create, update (with create), delete, fields.', 'Run during check_before_save; one failed instance rejects the whole buffer.', 'No EML MODIFY inside validations.', 'Use %state_area and clear old state messages first, so fixed errors disappear in draft.', 'Assign validations to Prepare for early feedback in draft.'],
      concepts: ['state message', 'transition message', '%state_area', 'Prepare', 'failed'],
      related: ['determinations', 'error-handling', 'draft', 'luw-save-sequence', 'authorization-feature-control'],
      keywords: ['validation', 'on save', 'FOR VALIDATE', '%state_area', 'state message', 'transition message', 'Prepare'],
      sources: [['ABAP Keyword Docs: validations', KD + 'ABENBDL_VALIDATIONS.html'], ['ABAP Keyword Docs: FOR VALIDATE', KD + 'ABAPHANDLER_METH_VALIDATE.html'], ['ABAP Keyword Docs: RAP messages', KD + 'ABENRAP_MESSAGE_GLOSRY.html'], ['ABAP Keyword Docs: state messages', KD + 'ABENRAP_STATE_MESSAGE_GLOSRY.html']],
      sections: [
        { id: 'messages', t: 'State vs transition messages', h: `
${T(['', 'State message', 'Transition message'],
  [['Describes', 'The current state of an instance ("customer missing")', 'The outcome of a request ("order released")'],
   ['Has %state_area', 'Yes', 'No'],
   ['Lifetime', 'Stored with the draft instance until cleared', 'Only in the response of that request'],
   ['Typical source', 'Validations', 'Actions, determinations, modify operations'],
   ['Clearing', 'Append an entry with the same %tky and %state_area without %msg', 'Not needed']])}
${C('abap', `
" first: clear the state area for every checked instance
APPEND VALUE #( %tky = o-%tky  %state_area = 'VAL_DATES' ) TO reported-salesorder.
" then: add the error if still invalid
APPEND VALUE #( %tky = o-%tky  %state_area = 'VAL_DATES'
                %msg = new_message( id = 'ZSO' number = '010' severity = if_abap_behv_message=>severity-error )
                %element-ValidTo = if_abap_behv=>mk-on ) TO reported-salesorder.`, 'State message pattern')}
${CO('note', 'Message classes', `<p><code>new_message( id number severity v1..v4 )</code> uses a message class; <code>new_message_with_text</code> takes free text and is fine for demos. Use a message class in real code for translation. ${E('rec')}</p>`)}` },
        { id: 'ex1', t: '1. Customer exists', h: `<p>Shown in full on ${L('managed-rap', '09 Managed RAP')}. BDEF: <code>validation validateCustomer on save { create; field SoldToParty; }</code>. Reads I_Customer with FOR ALL ENTRIES guarded by IS NOT INITIAL.</p>` },
        { id: 'ex2', t: '2. Date range', h: `
${C('abap', `
METHOD validatedates.
  READ ENTITIES OF zr_contract IN LOCAL MODE
    ENTITY Contract FIELDS ( ValidFrom ValidTo ) WITH CORRESPONDING #( keys ) RESULT DATA(cs).
  LOOP AT cs INTO DATA(c).
    APPEND VALUE #( %tky = c-%tky  %state_area = 'VAL_DATES' ) TO reported-contract.
    IF c-ValidTo < c-ValidFrom.
      APPEND VALUE #( %tky = c-%tky ) TO failed-contract.
      APPEND VALUE #( %tky = c-%tky  %state_area = 'VAL_DATES'
                      %msg = new_message_with_text( text = 'Valid-to date is before valid-from date' )
                      %element-ValidFrom = if_abap_behv=>mk-on  %element-ValidTo = if_abap_behv=>mk-on ) TO reported-contract.
    ENDIF.
  ENDLOOP.
ENDMETHOD.`, 'validation validateDates on save { create; field ValidFrom, ValidTo; }')}` },
        { id: 'ex3', t: '3. Positive quantity on items', h: `
${C('abap', `
METHOD validatequantity.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY Item FIELDS ( Quantity ) WITH CORRESPONDING #( keys ) RESULT DATA(items).
  LOOP AT items INTO DATA(i).
    APPEND VALUE #( %tky = i-%tky  %state_area = 'VAL_QTY' ) TO reported-item.
    IF i-Quantity <= 0.
      APPEND VALUE #( %tky = i-%tky ) TO failed-item.
      APPEND VALUE #( %tky = i-%tky  %state_area = 'VAL_QTY'
                      %msg = new_message_with_text( text = 'Quantity must be greater than zero' )
                      %element-Quantity = if_abap_behv=>mk-on
                      %path = VALUE #( salesorder-%tky = CORRESPONDING #( i-%tky ) ) ) TO reported-item.
    ENDIF.
  ENDLOOP.
ENDMETHOD.`, 'Child validation with %path to the root')}
${CO('warn', '%path for child messages', `<p>For messages on child instances, fill <code>%path</code> with the parent/root key so Fiori can attach the message to the right object page. Check the exact %path components for your BO in the derived type; the structure follows the BO hierarchy. ${E('doc')}</p>`)}` },
        { id: 'ex4', t: '4. Currency exists', h: `
${C('abap', `
SELECT FROM I_Currency FIELDS Currency
  FOR ALL ENTRIES IN @orders WHERE Currency = @orders-CurrencyCode
  INTO TABLE @DATA(currencies).`, 'Lookup against the released I_Currency view')}
<p>I_Currency is released (Clean Core level A). ${E('doc', 'Checked: Cloudification Repository')}</p>` },
        { id: 'ex5', t: '5. At least one item', h: `
${C('abap', `
METHOD validatehasitems.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder BY \\_Item FIELDS ( ItemUUID ) WITH CORRESPONDING #( keys )
    RESULT DATA(items) LINK DATA(links).
  LOOP AT keys INTO DATA(k).
    APPEND VALUE #( %tky = k-%tky  %state_area = 'VAL_ITEMS' ) TO reported-salesorder.
    IF NOT line_exists( links[ KEY id source-%tky = k-%tky ] ).
      APPEND VALUE #( %tky = k-%tky ) TO failed-salesorder.
      APPEND VALUE #( %tky = k-%tky  %state_area = 'VAL_ITEMS'
                      %msg = new_message_with_text( text = 'Add at least one item' ) ) TO reported-salesorder.
    ENDIF.
  ENDLOOP.
ENDMETHOD.`, 'Cross-entity validation on the root')}
${KV([['Trigger', '<code>{ create; }</code> on the root is not enough when the last item is deleted later. Add the check to Prepare and/or trigger on item delete with a root-level determine action. ' + E('obs')]])}` },
        { id: 'ex6', t: '6. Duplicate external reference', h: `
${C('abap', `
SELECT FROM zso_head FIELDS so_uuid, customer_ref
  FOR ALL ENTRIES IN @orders
  WHERE customer_ref = @orders-CustomerReference AND sold_to_party = @orders-SoldToParty
  INTO TABLE @DATA(dupes).
" ignore the instance itself; also compare against other new instances in the buffer`, 'Uniqueness check: DB plus buffer')}
${KV([['Mistake', 'Checking only the DB: two new orders in the same transaction with the same reference both pass.']])}` },
        { id: 'ex7', t: '7. Credit limit through an API', h: `
${KV([['BDEF', '<code>validation validateCredit on save { create; field NetAmount; }</code>'], ['Implementation', 'Collect customers and amounts, call the credit API once, report failed for exceeding instances.'], ['Timing', 'Only on save: calling a remote API on every modify is too slow.'], ['RFC', 'Synchronous RFC is allowed in the modify phase (validations run in check_before_save, which is still the modify phase of the controlled SAP LUW). ' + E('doc')]])}` },
        { id: 'ex8', t: '8. Block deletion of released orders', h: `
${C('bdef', `validation checkDeletion on save { delete; }`, 'BDEF')}
<p>The validation reads the status of the instance being deleted and rejects it. Instance feature control on <code>%delete</code> is usually better because it disables the button before the user tries. ${E('doc')}</p>` },
        { id: 'ex9', t: '9. Authorization check before Activate', h: `
<p>Activate, Discard and Prepare call no authorization methods. To stop unauthorized activation, check the authority in a validation assigned to Prepare. ${E('doc')}</p>
${C('abap', `
AUTHORITY-CHECK OBJECT 'ZSO_AUTH' ID 'VKORG' FIELD o-SalesOrganization ID 'ACTVT' FIELD '02'.
IF sy-subrc <> 0.
  APPEND VALUE #( %tky = o-%tky ) TO failed-salesorder.
  APPEND VALUE #( %tky = o-%tky  %state_area = 'VAL_AUTH'
                  %msg = new_message_with_text( text = 'No authorization for this sales organization' ) ) TO reported-salesorder.
ENDIF.`, 'Authorization check inside a validation')}` },
        { id: 'ex10', t: '10. Status transition (transition message from an action)', h: `
${C('abap', `
METHOD release.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder FIELDS ( OverallStatus ) WITH CORRESPONDING #( keys ) RESULT DATA(orders).
  LOOP AT orders INTO DATA(o) WHERE OverallStatus = 'B'.
    APPEND VALUE #( %tky = o-%tky ) TO failed-salesorder.
    APPEND VALUE #( %tky = o-%tky
                    %msg = new_message_with_text( text = 'Blocked orders cannot be released' ) ) TO reported-salesorder.
    DELETE orders.
  ENDLOOP.
  " ... release the remaining ones ...
ENDMETHOD.`, 'Rejecting an action with a transition message (no %state_area)')}
<p>This is not a validation: it is an action precondition. Instance feature control should normally disable the button for blocked orders; the check in the action protects API callers. ${E('rec')}</p>` },
        { id: 'draft', t: 'Validations in draft', h: `
${UL(['A draft instance may be invalid; validations run on Activate (and on Prepare if assigned).', 'State messages stay attached to the draft until cleared: that is why every validation clears its %state_area first.', 'To get feedback while editing, list the validation in <code>draft determine action Prepare</code> and let side effects or the UI call Prepare.'])}` },
        { id: 'rules', t: 'Rules', h: `
${UL(['No EML MODIFY in validations. ' + E('doc'), 'Not available in unmanaged non-draft BOs. ' + E('doc'), 'Order not fixed. ' + E('doc'), 'A failure rejects the whole transactional buffer, which stays filled. ' + E('doc')])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 16 */
  HUB.page('actions-functions', function () {
    return {
      n: '16', title: 'Actions and Functions', group: 'Business Logic',
      intro: 'Actions change data (non-standard modify operations); functions only return data. Instance, static, factory, internal, parameterised and repeatable variants, result types, feature control and how they appear in Fiori Elements.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: '', df: 3, dfNote: '',
      takeaways: ['Instance actions get keys; static actions do not.', 'Factory actions create new instances and fill <code>mapped</code>; they return no result.', 'Parameters and results use abstract entities, the entity itself ($self) or other entities.', 'Functions are read-only and run without locking or buffer changes.', 'Expose actions in Fiori via @UI.lineItem / @UI.identification with type #FOR_ACTION; enable/disable them with instance features.'],
      concepts: ['instance action', 'static action', 'factory action', 'internal action', 'function', 'abstract entity', '$self'],
      related: ['behavior-definition', 'authorization-feature-control', 'eml', 'metadata-extensions', 'fiori-elements'],
      keywords: ['action', 'static action', 'factory action', 'default factory', 'internal action', 'repeatable', 'function', 'parameter', 'result', '$self', 'selective', 'FOR ACTION', 'FOR FUNCTION', '#FOR_ACTION'],
      sources: [['ABAP Keyword Docs: actions', KD + 'ABENBDL_ACTION.html'], ['ABAP Keyword Docs: functions', KD + 'ABENBDL_FUNCTION.html'], ['ABAP Keyword Docs: action result', KD + 'ABENBDL_ACTION_OUTPUT_PARA.html'], ['ABAP Keyword Docs: action parameter', KD + 'ABENBDL_ACTION_INPUT_PARAM.html']],
      sections: [
        { id: 'variants', t: 'Variants', h: `
${T(['Variant', 'BDEF', 'Handler signature', 'Typical use'],
  [['Instance action', '<code>action release result [1] $self;</code>', '<code>FOR MODIFY IMPORTING keys FOR ACTION SalesOrder~release RESULT result</code>', 'Status change on selected rows'],
   ['With parameter', '<code>action block parameter ZD_BlockReason result [1] $self;</code>', 'keys-%param-reason', 'Popup in Fiori with parameter fields'],
   ['Static action', '<code>static action massUpload parameter ZD_Upload;</code>', 'keys has %cid and %param, no instance key', 'Not bound to a row'],
   ['Factory action (instance)', '<code>factory action copy [1];</code>', 'Fill <code>mapped</code> with the new instance', 'Copy an order'],
   ['Static factory', '<code>static factory action createFromTemplate parameter ZD_Tmpl [1];</code>', 'Fill mapped', 'Create with a wizard'],
   ['Default factory', '<code>static default factory action ...</code>', 'Same', 'Replaces the standard Create in Fiori ' + E('rel')],
   ['Internal action', '<code>internal action recalcTotal;</code>', 'Same as instance action', 'Callable only IN LOCAL MODE from the BO'],
   ['Repeatable', '<code>repeatable action addNote ...</code>', 'Same', 'Execute several times on one instance in one request ' + E('rel')],
   ['Function', '<code>function simulatePrice result [0..*] ZD_PriceLine;</code>', '<code>FOR READ IMPORTING keys FOR FUNCTION SalesOrder~simulatePrice RESULT result</code>', 'Read-only calculation']])}` },
        { id: 'result', t: 'Result types', h: `
${T(['Result', 'Meaning'],
  [['<code>result [1] $self</code>', 'Returns the same entity (Fiori refreshes the row)'],
   ['<code>result [0..*] ZR_SalesOrderItem</code>', 'Returns instances of another entity of the BO'],
   ['<code>result [1] ZD_Simulation</code>', 'Returns an abstract entity (pure data)'],
   ['<code>result selective [1] $self</code>', 'Consumer may request only keys; check <code>REQUEST requested_fields</code> ' + E('rel')],
   ['no result', 'Fiori re-reads what side effects declare']])}` },
        { id: 'parameter', t: 'Parameter with an abstract entity', h: `
${C('cds', `
@EndUserText.label: 'Block reason'
define abstract entity ZD_BlockReason
{
  @EndUserText.label: 'Reason'
  @Consumption.valueHelpDefinition: [{ entity: { name: 'ZI_BlockReasonVH', element: 'Reason' } }]
  Reason   : abap.char(2);
  @EndUserText.label: 'Comment'
  Comment  : abap.char(120);
}`, 'Abstract entity as action parameter')}
${C('abap', `
METHOD block.
  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder UPDATE FIELDS ( OverallStatus BlockReason )
    WITH VALUE #( FOR k IN keys ( %tky = k-%tky  OverallStatus = 'B'  BlockReason = k-%param-Reason ) )
    FAILED failed REPORTED reported.

  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder ALL FIELDS WITH CORRESPONDING #( keys ) RESULT DATA(orders).
  result = VALUE #( FOR o IN orders ( %tky = o-%tky  %param = o ) ).
ENDMETHOD.`, 'Reading the parameter')}` },
        { id: 'factory', t: 'Factory action', h: `
${C('abap', `
METHOD copy.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder ALL FIELDS WITH CORRESPONDING #( keys ) RESULT DATA(src)
    ENTITY SalesOrder BY \\_Item ALL FIELDS WITH CORRESPONDING #( keys ) RESULT DATA(src_items).

  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder
      CREATE FIELDS ( SoldToParty SalesOrganization CurrencyCode )
      WITH VALUE #( FOR s IN src INDEX INTO i
                    ( %cid = keys[ i ]-%cid  %is_draft = s-%is_draft
                      SoldToParty = s-SoldToParty  SalesOrganization = s-SalesOrganization  CurrencyCode = s-CurrencyCode ) )
      CREATE BY \\_Item FIELDS ( Product Quantity QuantityUnit )
      WITH VALUE #( FOR s IN src INDEX INTO j
                    ( %cid_ref = keys[ j ]-%cid  %is_draft = s-%is_draft
                      %target = VALUE #( FOR it IN src_items WHERE ( SalesOrderUUID = s-SalesOrderUUID ) INDEX INTO n
                                         ( %cid = |{ keys[ j ]-%cid }-{ n }|  %is_draft = s-%is_draft
                                           Product = it-Product  Quantity = it-Quantity  QuantityUnit = it-QuantityUnit ) ) ) )
    MAPPED DATA(new_mapped).

  mapped-salesorder = new_mapped-salesorder.
ENDMETHOD.`, 'Factory action: deep copy into a new draft')}
${CO('warn', 'Pair keys and %cid correctly', `<p>The example assumes the READ returns the instances in the order of <code>keys</code>. That is the observed behavior but not a documented guarantee; production code should look up the key by <code>%tky</code>. ${E('obs')}</p>`)}` },
        { id: 'feature', t: 'Feature control and authorization for actions', h: `
${UL(['<code>action ( features : instance ) release ...</code> → <code>result-%action-release</code> in get_instance_features.', '<code>( features : global )</code> → get_global_features for all instances.', '<code>( authorization : none )</code> skips authorization; <code>( authorization : update )</code> reuses the update check.', '<code>( precheck )</code> → FOR PRECHECK method runs before the action and can reject without touching the buffer.'])}` },
        { id: 'fiori', t: 'Actions in Fiori Elements', h: `
${C('cds', `
@UI.lineItem: [ { position: 10, importance: #HIGH },
                { type: #FOR_ACTION, dataAction: 'release', label: 'Release' },
                { type: #FOR_ACTION, dataAction: 'block', label: 'Block' } ]
@UI.identification: [ { position: 10 },
                      { type: #FOR_ACTION, dataAction: 'release', label: 'Release' } ]
SalesOrder;`, 'Action buttons on the list and object page (metadata extension)')}
<p>lineItem actions appear in the table toolbar, identification actions in the object page header. The button is greyed out when instance features return disabled. ${E('doc')}</p>` },
        { id: 'save-actions', t: 'Save actions', h: `
<p>Newer releases allow actions that run during the save sequence: <code>save ( finalize ) action</code> and <code>save ( adjustnumbers ) action</code>. They are executed when the consumer calls them inside the save phase (e.g. from another BO's save). ${E('rel', 'newest releases only')} Check ABENBDL_ACTION in your release before using them.</p>` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Forgetting to fill <code>result</code> for <code>result [1] $self</code>: Fiori shows stale data.', 'Factory action that fills result instead of mapped.', 'Static action with %tky usage: static actions have no instance key.', 'Function that modifies the buffer: not allowed.', 'Action logic that relies on the button being disabled: API callers can still call it. Check in the action too.'])}` }
      ]
    };
  });
})();
