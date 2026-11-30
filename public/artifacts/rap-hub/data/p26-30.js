/* Pages 26-30: debugging, performance, error handling, testing, advanced concepts. */
(function () {
  var KD = HUBSRC.KD;
  var RAPDG = HUBSRC.RAPDG;

  /* Debug scenario renderer: [title, expected flow, actual flow, breakpoint, variables, expected result, problems, root cause, solution] */
  function DBG(list) {
    return list.map(function (s, i) {
      return '<details class="sq"><summary><span class="sqn">D' + (i + 1) + '</span>' + s[0] + '</summary><div class="sqb">' +
        KV([['Expected flow', s[1]], ['Actual flow', s[2]], ['Set breakpoint', s[3]], ['Inspect', s[4]], ['Expected result', s[5]], ['Typical problems', s[6]], ['Root cause', s[7]], ['Solution', s[8]]]) +
        '</div></details>';
    }).join('');
  }

  /* ------------------------------------------------------------------ 26 */
  HUB.page('debugging', function () {
    return {
      n: '26', title: 'RAP Debugging', group: 'Operations',
      intro: 'A practical manual for finding out why a RAP BO behaves differently than expected: where to stop, what to look at, which tool shows what. Includes 16 scenario playbooks with expected vs actual flow, breakpoints, variables, root cause and fix.',
      env: [E('doc'), E('op'), E('btp'), E('obs', 'Tool availability differs by release and cloud vs on-premise')],
      ir: 5, irNote: 'Senior interviews often start with "how would you debug ...".', df: 4, dfNote: '',
      takeaways: ['Fiori requests run as HTTP: use external (user) breakpoints in ADT, not session breakpoints.', 'Stop in your handler and saver methods; the framework code in between is not your business.', 'Read keys/entities (%tky, %control, %is_draft) first; most bugs are wrong keys or missing %control.', 'failed without reported = silent failure in the UI; always add a message.', 'For performance problems, measure with SQL trace / SQL Monitor / ABAP Cross Trace before changing code.'],
      concepts: ['external breakpoint', 'ABAP Cross Trace', 'ST05', 'SAT', 'SQL Monitor', '/IWFND/ERROR_LOG', 'ST22'],
      related: ['luw-save-sequence', 'behavior-implementation', 'error-handling', 'performance', 'common-mistakes', 'determinations', 'validations'],
      keywords: ['debug', 'external breakpoint', 'user breakpoint', 'ABAP Cross Trace', 'ST05', 'SQL trace', 'SAT', 'SQL Monitor', 'SQLM', '/IWFND/ERROR_LOG', '/IWFND/TRACES', 'ST22', 'sap-statistics', '$batch', 'failed', 'reported', 'mapped', '%control'],
      sources: [['ABAP Keyword Docs: RAP BO contract', KD + 'ABENRAP_BO_CONTRACT.html'], ['ABAP Keyword Docs: invalid statements in RAP methods', KD + 'ABAPINVALID_STMTS_IN_RAP_METHODS.html'], ['RAP Development Guide', RAPDG], ['SAP Help: ABAP Cross Trace (ADT)', 'https://help.sap.com/docs/ABAP_PLATFORM_NEW/c238d694b825421f940829321ffa326a/0b2dd3f5e9464a1d823d2a4e9a06cf79.html', 'Location in the ADT guide may differ by release']],
      sections: [
        { id: 'flow', t: 'Where to look along the request', h: D('debug-flow') },
        { id: 'tools', t: 'Tool map', wide: true, h: `
${T(['Question', 'Tool', 'Where', 'Notes'],
  [['Which requests does the UI send?', 'Browser dev tools, Network tab', 'Browser', 'Open the $batch request; the body contains the individual GET/PATCH/POST'],
   ['Which of my methods run, in which order?', 'External breakpoints in handler/saver methods', 'ADT', 'Set "external breakpoint" for your user; HTTP sessions do not stop at session breakpoints'],
   ['What did the framework do (SADL, RAP, OData)?', 'ABAP Cross Trace', 'ADT', 'Trace by user and request; shows RAP and OData steps ' + E('rel')],
   ['Which SQL is executed and how often?', 'SQL trace ST05', 'SAP GUI (on-premise)', 'Look for identical statements in loops, missing WHERE, OFFSET reads'],
   ['Where is the time spent?', 'ABAP profiler (SAT / ADT profiler)', 'ADT / SAP GUI', 'Aggregate by method; check determinations and feature methods'],
   ['Which statements are expensive in production?', 'SQL Monitor (SQLM)', 'SAP GUI / cloud app', 'Low overhead; activate for a time window'],
   ['Why did the OData call fail?', 'Gateway error log /IWFND/ERROR_LOG (and /IWBEP/ERROR_LOG)', 'SAP GUI (on-premise)', 'Shows exception, call stack, request/response'],
   ['Why is there a short dump?', 'ST22 / ADT Runtime Errors feed', 'SAP GUI / ADT', 'Look at the first application frame, not the framework frames'],
   ['How long did the backend take?', 'Request header <code>sap-statistics: true</code>', 'Browser / Postman', 'Response header with total and backend times ' + E('obs')]])}
${CO('note', 'Cloud (BTP / S/4HANA Cloud Public)', `<p>No SAP GUI transactions. Use ADT debugger, ABAP Cross Trace, the ADT profiler, the runtime error feed and the SQL Monitor/SQL trace apps where available. ${E('btp')} ${E('pub')} ${E('obs')}</p>`)}` },
        { id: 'breakpoints', t: 'Breakpoints that work', h: `
${OL(['In ADT, set the breakpoint type to <b>external</b> (Debug properties of the project) and make sure the user is the one who runs the Fiori app.', 'Set breakpoints in: the handler method (modify, determination, validation, action, feature, authorization), and in the saver methods (finalize, check_before_save, adjust_numbers, save/save_modified).', 'For "who called this?", look at the call stack and find the first frame of your behavior pool.', 'For managed BOs you cannot see the framework buffer as a variable. Inspect the importing parameters, or read the current state with <code>READ ENTITIES ... IN LOCAL MODE</code> in the method. ' + E('obs'), 'Conditional breakpoints (e.g. <code>keys[ 1 ]-SalesOrder = \'4500002\'</code>) save time with many instances.'])}
${T(['Variable', 'What to check'],
  [['<code>keys</code> / <code>entities</code>', '%tky complete? %is_draft correct (draft vs active)? %pid filled with late numbering?'],
   ['<code>entities-%control</code>', 'Which fields are actually requested? Unmarked fields must not be written.'],
   ['<code>failed-&lt;entity&gt;</code>', '%fail-cause, and that every failed instance also has a message in reported'],
   ['<code>reported-&lt;entity&gt;</code>', '%msg severity, %element, %state_area, %path for child instances'],
   ['<code>mapped</code>', '%cid ↔ key mapping on create; %pre/%key in adjust_numbers'],
   ['<code>result</code>', 'Actions/functions: %tky and %param filled; feature/auth: one row per key']])}` },
        { id: 'playbooks', t: 'Scenario playbooks (16)', wide: true, h: DBG([
          ['A determination does not run', 'PATCH changes the trigger field, the determination runs on modify (or on save), and the derived field is set.', 'The field stays empty.', 'First line of the determination method; also the projection BDEF / service to see whether the request reaches the BO.', 'keys, the %control of the PATCH (in the $batch body), the trigger field list in the BDEF.', 'The method is called once per transaction with the changed keys.', 'Not called at all; called but READ returns nothing; called for draft but you read active.', 'The trigger field is not in the determination field list. Or the field is changed by the same determination (no self-trigger). Or the value did not really change. Or the determination is on save and you are still in draft (it runs on Prepare/Activate).', 'Fix the trigger list. Use %tky in READ. For draft apps, assign on-save determinations to Prepare if they must run before Activate.'],
          ['A validation message does not appear', 'Save → validation runs → failed + reported → Fiori shows the message at the field.', 'Save fails or succeeds, but there is no message, or the message is not at the field.', 'Validation method; check_before_save (unmanaged).', 'failed, reported (%element, %state_area, %msg), keys.', 'For each invalid instance: one failed row and one reported row with %tky.', 'Only failed is filled; %tky missing %is_draft; message for a child without %path.', 'reported is missing or has the wrong key. Without %state_area the old message stays or disappears unexpectedly.', 'Always fill failed and reported together with %tky. Use %state_area per validation and clear it first. Add %path for child messages.'],
          ['An action button stays disabled', 'Feature control returns enabled for the selected instance; the button becomes active.', 'The button is always disabled (or always enabled).', 'get_instance_features; get_instance_authorizations.', 'keys, result-%action-&lt;name&gt;, the status field values.', 'One result row per key with fc-o-enabled or fc-o-disabled.', 'Result row missing for some keys; wrong action name in result; authorization says unauthorized.', 'The action is not declared <code>( features : instance )</code>; the method fills a different component; authorization denies the action.', 'Declare features : instance, fill <code>%action-name</code>, check authorization. Add a side effect so the state refreshes.'],
          ['Late numbering: final keys missing', 'adjust_numbers maps %pid/%tmp to final keys; CONVERT KEY returns the final key.', 'Initial keys in the database or in the consumer.', 'adjust_numbers; consumer code between COMMIT ENTITIES BEGIN/END.', 'mapped in adjust_numbers (%pre, %key), the number range result, mapped_early in the consumer.', 'Every new instance has a final key; children get the parent key.', 'Children not mapped; CONVERT KEY outside BEGIN/END; numbers drawn too early.', 'Mapping for child entities missing, or the consumer reads the key after COMMIT ENTITIES END.', 'Map all entities with late numbering. Call CONVERT KEY between COMMIT ENTITIES BEGIN and END.'],
          ['Unexpected "No authorization"', 'Global/instance authorization allows the operation for the user.', 'The operation is rejected; Fiori shows an authorization message.', 'get_global_authorizations, get_instance_authorizations.', 'requested_authorizations, result, sy-subrc after AUTHORITY-CHECK, the user.', 'Allowed for users with the role.', 'Role missing; check uses the wrong activity; draft Edit checks create authorization.', 'For Edit/Resume the framework checks create authorization. ' + E('doc') + ' Or the dependent entity is checked as update of the master.', 'Check the authorization trace (STAUTHTRACE on-premise). Grant the needed activities, and design Edit with create authorization in mind.'],
          ['Draft Activate fails without clear message', 'Activate → Prepare (validations) → copy draft to active → save.', 'Activate returns an error; the draft stays; the message is generic.', 'Validations assigned to Prepare; check_before_save; finalize.', 'failed/reported from validations; late failed/reported from saver methods.', 'Validation messages at the fields; draft kept.', 'Validation fails but reports no message; save-phase error without message.', 'A failed instance without reported, or an exception in a saver method converted to a generic error.', 'Add messages for every failure. In saver methods, use reported (late) for errors that can still be reported there.'],
          ['Save fails, data not written (unmanaged)', 'check_before_save OK → save writes buffer to DB → commit.', 'No error, but the database has no record.', 'save method of the saver class; your update function module.', 'Buffer content, sy-subrc of the DB operation, the update task registration.', 'Records in the database after commit.', 'Buffer empty in save; update FM not executed; written to the wrong client.', 'The buffer was cleared too early (cleanup), or entities were not added to the buffer in create, or the update FM runs but fails silently in the update task (SM13).', 'Check the buffer in save, check SM13 for update errors, never clear the buffer before save.'],
          ['HTTP 412 Precondition Failed', 'PATCH with If-Match = current ETag succeeds.', 'The request fails with 412.', 'Not a breakpoint case: compare the ETag in the request with the current value.', 'ETag field (local last changed at), If-Match header, the total etag field for draft.', 'ETag changes only when the instance changes.', 'ETag field not updated on change; two users editing; the UI holds an old ETag.', 'The ETag field is not set by the framework (missing <code>@Semantics.systemDateTime.localInstanceLastChangedAt</code>) or is set by your code in a way that does not match.', 'Use the admin field annotations so the managed framework sets them. In unmanaged, set them in the modify handlers.'],
          ['"Object is locked by another user"', 'Lock is acquired on modify and released after save/discard.', 'Users get lock errors with nobody editing.', 'lock method (unmanaged); enqueue function module.', 'Enqueue arguments, SM12 entries, draft admin data.', 'Lock exists only while editing.', 'Old drafts hold durable locks; lock arguments too broad.', 'Draft instances keep the exclusive lock until they expire or are discarded. ' + E('obs'), 'Discard old drafts, schedule the draft cleanup, narrow the lock arguments.'],
          ['Value help is empty', 'The value help dialog shows entries.', 'No entries or an error in the dialog.', 'Not ABAP first: check the $batch request for the value help entity.', 'Response of the value help GET, DCL of the value help view, additionalBinding filters.', 'Entries visible to the user.', 'Entity not exposed; DCL filters everything out; a filter binding to an empty field.', 'The value help entity is not in the service definition, or its access control restricts the user.', 'Expose it, check DCL, check additionalBinding usage (#FILTER vs #RESULT).'],
          ['Unmanaged query returns wrong pages or count', 'Each page has $top rows starting at $skip; the count matches the filter.', 'Duplicate or missing rows when scrolling; count does not match.', 'if_rap_query_provider~select.', 'get_paging( ) offset/page size, the generated WHERE, ORDER BY, result lines, count.', 'Stable pages, correct total.', 'Paging applied after reading everything; no ORDER BY; count without filter.', 'OFFSET without a stable sort, or the count ignores the filter.', 'Push paging, sort and filter into the SELECT; order by the key as tie-breaker; use the same WHERE for COUNT.'],
          ['Side effect does not refresh a field', 'After changing Quantity, NetAmount and header total reload.', 'Values only update after a page refresh.', 'Not ABAP: check $metadata for the SideEffects annotation and the network tab for the follow-up GET.', 'The side effects block in the BDEF, projection reuse (<code>use side effects</code>), metadata.', 'A GET for the affected properties after the PATCH.', 'Side effects defined in the base BDEF but not reused in the projection; wrong target path.', 'Side effects are reused in the projection only with <code>use side effects</code>. ' + E('obs'), 'Add the reuse or define them in the projection; fix target paths.'],
          ['Short dump in a handler or saver method', 'The method runs and returns.', 'Short dump; the request fails.', 'ST22 / ADT runtime errors: open the dump and go to the first frame in your class.', 'Dump title, the statement, the RAP phase.', 'No dump.', 'COMMIT WORK, MODIFY on a DB table in the interaction phase, EML MODIFY in a validation, an unhandled exception.', 'A statement that is not allowed in that RAP method or phase (strict mode turns many into syntax errors). ' + E('doc') + ' In ' + E('obs', 'observation') + ' such dumps appear as BEHAVIOR_ILLEGAL_STATEMENT.', 'Move DB writes to save, remove COMMIT, catch exceptions and convert them to messages.'],
          ['List report is slow', 'First page loads in about a second.', 'Several seconds per page, worse with filters.', 'SQL trace / SQL Monitor while loading; profiler for the request.', 'The SELECT with OFFSET, the COUNT, the number of feature control calls per page.', 'One selective SELECT + one COUNT.', 'Calculated fields in filters, unindexed sort, get_instance_features doing SELECTs per key.', 'Expensive view logic or per-row ABAP logic called for every row on the page.', 'See ' + L('performance') + ': index, simplify the view, mass-enable features logic.'],
          ['Feature control ignored in the API', 'A Web API update of a read-only field is rejected.', 'The update goes through via EML or API.', 'get_instance_features; the consumer EML statement.', 'IN LOCAL MODE in the consumer? privileged access? %control flags.', 'Rejected with a message for non-local calls.', 'Consumer code uses IN LOCAL MODE; the field is only hidden in the UI via annotations.', 'IN LOCAL MODE skips feature and authorization checks. Annotations do not protect anything.', 'Use feature control in the BDEF, and IN LOCAL MODE only inside the BO\'s own implementation.'],
          ['Cross-BO change not saved', 'An action in BO A modifies BO B; both are saved together.', 'BO A saved, BO B not, or the transaction fails.', 'The action in A (EML MODIFY on B); B\'s saver methods.', 'failed/reported of the EML on B; B\'s finalize/check_before_save.', 'Both BOs saved in one LUW.', 'B\'s validation fails; failed of the MODIFY ignored; COMMIT ENTITIES called in the action.', 'B\'s save sequence rejects the change, and the failure of the EML on B was not propagated to A\'s failed/reported.', 'Evaluate failed of the cross-BO MODIFY and report it. Never commit inside the action.']
        ]) },
        { id: 'checklist', t: 'Five-minute checklist', h: `
${OL(['Reproduce with the network tab open; save the $batch request.', 'Check /IWFND/ERROR_LOG or the runtime error feed for the timestamp.', 'External breakpoint in the first method of your BO that should run.', 'Check keys (%tky, %is_draft) and %control.', 'Check failed and reported before leaving the method.', 'If nothing of yours runs: check the projection BDEF (<code>use</code>), the service definition and the binding.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 27 */
  HUB.page('performance', function () {
    return {
      n: '27', title: 'RAP Performance Optimization', group: 'Operations',
      intro: 'Where RAP applications lose time: CDS view design, per-row ABAP logic (features, virtual elements), EML in loops, chatty determinations, draft volumes, and the save phase. Each topic has a measurement, the cause, and the fix.',
      env: [E('doc'), E('all'), E('rec')],
      ir: 4, irNote: '', df: 4, dfNote: '',
      takeaways: ['Measure first: SQL trace, SQL Monitor, profiler, ABAP Cross Trace.', 'The list report cost is SELECT + COUNT + per-row logic (instance features, virtual elements).', 'One EML statement for all keys; never READ/MODIFY in a loop.', 'Narrow determination triggers; read only the fields you need.', 'Filter and sort on persisted, indexed fields; avoid calculated fields in WHERE/ORDER BY.'],
      concepts: ['SQL trace', 'virtual element', 'instance features', 'mass processing', 'pushdown'],
      related: ['debugging', 'odata-v2-v4', 'cds-architecture', 'determinations', 'eml', 'common-mistakes'],
      keywords: ['performance', 'slow', 'SQL trace', 'pushdown', 'virtual element', 'instance features', 'EML in loop', 'FOR ALL ENTRIES', 'index', 'COUNT', 'OFFSET', 'draft cleanup', 'number range buffering'],
      sources: [['ABAP Keyword Docs: ABAP SQL performance notes', KD + 'ABENSQL_PERFO.html'], ['RAP Development Guide', RAPDG], ['ABAP Keyword Docs: virtual elements', KD + 'ABENCDS_VIRTUAL_ELEMENTS.html']],
      sections: [
        { id: 'where', t: 'Where time goes', wide: true, h: `
${T(['Area', 'Symptom', 'Measure with', 'Fix'],
  [['CDS view', 'Slow first page, slow filter', 'ST05 / SQLM, PlanViz', 'Fewer joins in the projection, associations instead of joins (joined only when used), indexed filter/sort fields'],
   ['$count', 'Each page waits for the count', 'ST05: separate COUNT statement', 'Selective default filters; simpler view for list'],
   ['Instance features', 'Time grows with page size', 'Profiler: get_instance_features per request', 'One READ for all keys; prefer global features or static control'],
   ['Virtual elements', 'Time grows with rows', 'Profiler: calculation exit', 'Calculate in CDS if possible; virtual elements cannot be filtered/sorted and run in ABAP per request'],
   ['EML in loops', 'Many identical calls', 'Profiler hit counts', 'Collect keys, one statement'],
   ['Determinations', 'Slow PATCH in draft', 'Profiler per PATCH', 'Narrow trigger fields, read only needed fields, avoid MODIFY when the value is unchanged'],
   ['Validations', 'Slow Save/Activate', 'Profiler', 'Read related data once for all keys; avoid SELECT per instance'],
   ['Save phase', 'Slow commit', 'ST05 in save/save_modified', 'Array operations (INSERT/UPDATE FROM TABLE), no SELECT per row'],
   ['Draft tables', 'Growing response times over months', 'Table size', 'Run draft cleanup, keep the draft lifetime short ' + E('obs')],
   ['Number ranges', 'Contention at save', 'Lock waits', 'Number range buffering where gaps are acceptable']])}` },
        { id: 'eml', t: 'Mass-enabled handler code', h: `
${C('abap', `
" Slow: one READ per key
LOOP AT keys INTO DATA(k).
  READ ENTITIES OF zr_salesorder IN LOCAL MODE ENTITY SalesOrder
    FIELDS ( SoldToParty ) WITH VALUE #( ( %tky = k-%tky ) ) RESULT DATA(one).
  SELECT SINGLE * FROM i_customer WHERE Customer = @one[ 1 ]-SoldToParty INTO @DATA(c).
ENDLOOP.

" Fast: one READ, one SELECT
READ ENTITIES OF zr_salesorder IN LOCAL MODE ENTITY SalesOrder
  FIELDS ( SoldToParty ) WITH CORRESPONDING #( keys ) RESULT DATA(orders).
IF orders IS NOT INITIAL.
  SELECT Customer, CustomerName FROM i_customer
    FOR ALL ENTRIES IN @orders WHERE Customer = @orders-SoldToParty
    INTO TABLE @DATA(cust_tab).
ENDIF.
" ... loop over orders and look up cust_tab with a sorted/hashed key`, 'Mass processing pattern')}
${CO('warn', 'FOR ALL ENTRIES with an empty table', `<p>If <code>orders</code> is empty, FOR ALL ENTRIES selects all rows. Guard it with <code>IF orders IS NOT INITIAL</code>, or use a join or a subquery with a table expression. ${E('doc')}</p>`)}` },
        { id: 'cds', t: 'CDS design for speed', h: `
${UL(['Keep the transactional projection close to the table. Expensive text and amount logic belongs in associations that are only followed when requested.', 'Avoid CASE or CAST on columns used in WHERE or ORDER BY; the database cannot use an index on the expression.', 'Prefer associations exposed for $expand to joins in the projection.', 'Check DCL: complex access conditions are executed with every SELECT.', 'Use separate, lean projections for value helps.'])} ${E('rec')}` },
        { id: 'ui', t: 'UI-side settings that reduce load', h: `
${UL(['Mandatory or default filters for large BOs.', 'No initial load on the list report for very large data (manifest setting). ' + E('obs'), 'Side effects with precise targets instead of reloading the entity.', 'Fewer columns in the default variant: every column can mean a join or calculation.'])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Optimizing without a trace.', 'SELECT in get_instance_features for every key.', 'Determinations triggered on many fields that write to each other.', 'A virtual element used as filter field (not possible) leading to workarounds that read all data.', 'Never cleaning up drafts.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 28 */
  HUB.page('error-handling', function () {
    return {
      n: '28', title: 'RAP Error Handling', group: 'Operations',
      intro: 'How errors travel from the behavior pool to the user: failed and reported, message types, state and transition messages, messages for child entities, late messages in the save phase, exceptions, and how the OData layer and Fiori show them.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: '', df: 3, dfNote: '',
      takeaways: ['failed says that an instance failed (with %fail-cause); reported says why (message). Fill both.', 'Messages: new_message (T100), new_message_with_text, or your own exception class implementing IF_ABAP_BEHV_MESSAGE.', 'State messages (%state_area) belong to the instance state; transition messages belong to one request.', 'Messages not bound to an instance go to reported-%other.', 'Never let exceptions leave a handler; convert them to messages.'],
      concepts: ['failed', 'reported', '%fail-cause', '%msg', '%element', '%state_area', '%path', '%other', 'IF_ABAP_BEHV_MESSAGE'],
      related: ['validations', 'debugging', 'fiori-elements', 'luw-save-sequence', 'behavior-implementation'],
      keywords: ['failed', 'reported', '%fail', '%fail-cause', 'if_abap_behv=>cause', '%msg', 'new_message', 'new_message_with_text', 'IF_ABAP_BEHV_MESSAGE', 'severity', '%element', '%state_area', '%path', '%other', 'map_messages', 'reported late', 'state message', 'transition message'],
      sources: [['ABAP Keyword Docs: RAP response parameters', KD + 'ABAPTYPE_RESPONSE_FOR.html'], ['ABAP Keyword Docs: %state_area', KD + 'ABAPDERIVED_TYPES_STATE_AREA.html'], ['ABAP Keyword Docs: %fail', KD + 'ABAPDERIVED_TYPES_FAIL.html'], ['ABAP Keyword Docs: RAP messages', KD + 'ABENABP_MESSAGES.html'], ['RAP Development Guide: Messages', RAPDG]],
      sections: [
        { id: 'path', t: 'From behavior pool to the UI', h: `
${T(['Layer', 'What happens'],
  [['Handler / saver method', 'You fill failed (instance + %fail-cause) and reported (instance + %msg + %element/%state_area/%path)'],
   ['RAP runtime', 'Collects responses; rejects the save if failed instances exist in the early save phase'],
   ['OData layer', 'Turns failed + messages into an error response (HTTP error status) or into <code>sap-messages</code> for successful requests with warnings ' + E('obs')],
   ['Fiori Elements', 'Shows errors in a message dialog or at the fields; warnings/info in the message popover; success as toast']])}` },
        { id: 'messages', t: 'Creating messages', h: `
${C('abap', `
" 1. T100 message
APPEND VALUE #( %tky = o-%tky
                %msg = new_message( id = 'ZSO' number = '010' severity = if_abap_behv_message=>severity-error
                                    v1 = o-SalesOrder )
                %element-SoldToParty = if_abap_behv=>mk-on ) TO reported-salesorder.

" 2. Plain text (prototypes; not translatable)
APPEND VALUE #( %tky = o-%tky
                %msg = new_message_with_text( severity = if_abap_behv_message=>severity-warning
                                              text = 'Delivery date is in the past' ) ) TO reported-salesorder.

" 3. Message not bound to an instance
APPEND new_message( id = 'ZSO' number = '020' severity = if_abap_behv_message=>severity-information ) TO reported-%other.`, 'Message variants')}
${C('abap', `
CLASS zcx_so_message DEFINITION PUBLIC INHERITING FROM cx_static_check FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_abap_behv_message.
    INTERFACES if_t100_dyn_msg.
    CONSTANTS: BEGIN OF customer_blocked,
                 msgid TYPE symsgid VALUE 'ZSO', msgno TYPE symsgno VALUE '030',
                 attr1 TYPE scx_attrname VALUE 'CUSTOMER', attr2 TYPE scx_attrname VALUE '',
                 attr3 TYPE scx_attrname VALUE '', attr4 TYPE scx_attrname VALUE '',
               END OF customer_blocked.
    DATA customer TYPE kunnr READ-ONLY.
    METHODS constructor IMPORTING textid LIKE if_t100_message=>t100key OPTIONAL
                                  previous LIKE previous OPTIONAL
                                  severity TYPE if_abap_behv_message=>t_severity DEFAULT if_abap_behv_message=>severity-error
                                  customer TYPE kunnr OPTIONAL.
ENDCLASS.

CLASS zcx_so_message IMPLEMENTATION.
  METHOD constructor ##ADT_SUPPRESS_GENERATION.
    super->constructor( previous = previous ).
    if_t100_message~t100key = COND #( WHEN textid IS INITIAL THEN if_t100_message=>default_textid ELSE textid ).
    if_abap_behv_message~m_severity = severity.
    me->customer = customer.
  ENDMETHOD.
ENDCLASS.`, 'Own message class implementing IF_ABAP_BEHV_MESSAGE')}
<p>Use it with <code>%msg = NEW zcx_so_message( textid = zcx_so_message=>customer_blocked customer = o-SoldToParty )</code>. ${E('obs', 'Pattern from SAP samples')}</p>` },
        { id: 'failed', t: 'failed and %fail-cause', h: `
${T(['%fail-cause', 'Meaning'],
  [['<code>if_abap_behv=>cause-unspecific</code>', 'Business error (default for validations)'],
   ['<code>cause-not_found</code>', 'Instance does not exist'],
   ['<code>cause-unauthorized</code>', 'Authorization denied'],
   ['<code>cause-locked</code>', 'Instance locked'],
   ['<code>cause-conflict</code>', 'Concurrent change (ETag) or conflicting operation'],
   ['<code>cause-disabled</code> / <code>cause-readonly</code>', 'Feature control denied the operation or field'],
   ['<code>cause-dependency</code>', 'Failed because a related instance failed']])} ${E('obs', 'Check if_abap_behv=>cause in your release for the full list')}
${CO('bad', 'Silent failures', `<p>A failed entry without a reported entry rejects the operation but gives the user no reason. Fiori then shows a generic error. ${E('rec')}</p>`)}` },
        { id: 'state', t: 'State vs transition messages', h: `
${T(['', 'State message', 'Transition message'],
  [['Defined by', '<code>%state_area</code> set', 'No %state_area'],
   ['Lifetime', 'Kept with the instance (draft) until the same state area is cleared', 'Only in the response of this request'],
   ['Typical source', 'Validations', 'Actions, determinations, CUD'],
   ['Clear it', 'Append an entry with %tky and %state_area and no %msg at the start of the validation', 'Not needed']])}
${C('abap', `
LOOP AT orders INTO DATA(o).
  APPEND VALUE #( %tky = o-%tky %state_area = 'CHECK_DATES' ) TO reported-salesorder.   " clear old messages
  IF o-RequestedDeliveryDate < cl_abap_context_info=>get_system_date( ).
    APPEND VALUE #( %tky = o-%tky ) TO failed-salesorder.
    APPEND VALUE #( %tky = o-%tky %state_area = 'CHECK_DATES'
                    %element-RequestedDeliveryDate = if_abap_behv=>mk-on
                    %msg = new_message( id = 'ZSO' number = '040' severity = if_abap_behv_message=>severity-error ) )
      TO reported-salesorder.
  ENDIF.
ENDLOOP.`, 'Clearing and setting a state area')}` },
        { id: 'child', t: 'Messages for child entities', h: `
${C('abap', `
APPEND VALUE #( %tky = item-%tky
                %state_area = 'CHECK_QTY'
                %path = VALUE #( salesorder-%tky = VALUE #( %is_draft = item-%is_draft  SalesOrderUUID = item-SalesOrderUUID ) )
                %element-Quantity = if_abap_behv=>mk-on
                %msg = new_message( id = 'ZSO' number = '050' severity = if_abap_behv_message=>severity-error ) )
  TO reported-item.`, '%path to the root for item messages')}
<p>Without %path, Fiori cannot attach the message to the item row on the object page. ${E('obs')}</p>` },
        { id: 'late', t: 'Messages in the save phase', h: `
${UL(['finalize and check_before_save have failed and reported (LATE): errors there stop the save and return to the interaction phase. ' + E('doc'), 'adjust_numbers and save: there is no failed with CL_ABAP_BEHAVIOR_SAVER; an error here is a runtime error by design. Use CL_ABAP_BEHAVIOR_SAVER_FAILED if a late failure is possible, and the consumer must then roll back. ' + E('doc'), 'Unmanaged BOs: map_messages converts legacy messages (e.g. from BAPIs) into RAP messages. ' + E('doc'), 'Do all checks before the point of no return: once save runs, the transaction must succeed.'])}` },
        { id: 'exceptions', t: 'Exceptions', h: `
${C('abap', `
TRY.
    DATA(price) = lcl_pricing=>get_price( product = i-Product quantity = i-Quantity ).
  CATCH zcx_pricing INTO DATA(x).
    APPEND VALUE #( %tky = i-%tky ) TO failed-item.
    APPEND VALUE #( %tky = i-%tky %msg = new_message_with_text( severity = if_abap_behv_message=>severity-error
                                                                 text = x->get_text( ) ) ) TO reported-item.
ENDTRY.`, 'Convert exceptions into messages')}
<p>An exception that leaves a handler method ends the request with a short dump. ${E('obs')}</p>` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['failed without reported.', 'Messages with %key instead of %tky in draft BOs.', 'No %state_area in validations, so fixed errors are still shown.', 'Error messages in a determination (it cannot stop the save; use a validation).', 'Text messages (new_message_with_text) in productive code: not translatable.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 29 */
  HUB.page('testing', function () {
    return {
      n: '29', title: 'RAP Testing', group: 'Operations',
      intro: 'Three levels of automated tests for RAP: unit tests of handler methods with database doubles, tests of BO consumers with RAP BO test doubles, and integration tests through EML. All APIs shown are released for ABAP Cloud.',
      env: [E('doc'), E('all'), E('doc', 'Released (Level A): CL_BOTD_TXBUFDBL_BO_TEST_ENV, CL_BOTD_MOCKEMLAPI_BO_TEST_ENV, CL_CDS_TEST_ENVIRONMENT, CL_OSQL_TEST_ENVIRONMENT')],
      ir: 4, irNote: '', df: 4, dfNote: '',
      takeaways: ['Handler classes are instantiated with <code>CREATE OBJECT cut FOR TESTING</code>; the test class must be a local friend.', 'Isolate database access with CL_OSQL_TEST_ENVIRONMENT / CL_CDS_TEST_ENVIRONMENT.', 'Code that consumes a BO via EML is isolated with CL_BOTD_TXBUFDBL_BO_TEST_ENV (buffer double) or CL_BOTD_MOCKEMLAPI_BO_TEST_ENV (mocked EML responses).', 'Integration tests through EML need test data and must not commit to real tables.', 'Test validations with both valid and invalid data; check failed and reported.'],
      concepts: ['CREATE OBJECT FOR TESTING', 'CL_BOTD_TXBUFDBL_BO_TEST_ENV', 'CL_BOTD_MOCKEMLAPI_BO_TEST_ENV', 'CL_OSQL_TEST_ENVIRONMENT', 'CL_CDS_TEST_ENVIRONMENT', 'LOCAL FRIENDS'],
      related: ['behavior-implementation', 'validations', 'eml', 'debugging'],
      keywords: ['ABAP Unit', 'FOR TESTING', 'CREATE OBJECT FOR TESTING', 'LOCAL FRIENDS', 'cl_abap_unit_assert', 'CL_BOTD_TXBUFDBL_BO_TEST_ENV', 'CL_BOTD_MOCKEMLAPI_BO_TEST_ENV', 'CL_OSQL_TEST_ENVIRONMENT', 'CL_CDS_TEST_ENVIRONMENT', 'set_fields_handler', 'test double'],
      sources: [['ABAP Keyword Docs: CREATE OBJECT FOR TESTING', KD + 'ABAPCREATE_OBJECT_FOR_TESTING.html'], ['SAP Help: Writing Tests with Transactional Buffer Double Support', 'https://help.sap.com/docs/ABAP_Cloud/d165a95020e94e419319f02c21874ffb/f528342b706f4f089b2f6fb913a27175.html?version=sap_cross_product_abap'], ['SAP Help: Managing Dependencies on RAP Business Objects', 'https://help.sap.com/docs/ABAP_Cloud/bbcee501b99848bdadecd4e290db3ae4/3e52b69b97b84d7e85e3de4823133c5c.html?version=sap_cross_product_abap'], ['SAP Help: Transactional Buffer Double vs Mock EML API', 'https://help.sap.com/docs/ABAP_Cloud/bbcee501b99848bdadecd4e290db3ae4/9c669925800947c2ac243c413b45c3f9.html?version=sap_cross_product_abap'], ['ABAP cheat sheet: ABAP Unit Tests', 'https://github.com/SAP-samples/abap-cheat-sheets/blob/main/14_ABAP_Unit_Tests.md']],
      sections: [
        { id: 'levels', t: 'Test levels', h: `
${T(['Level', 'What is tested', 'Doubles', 'Speed'],
  [['Handler unit test', 'One validation/determination/action method', 'CL_OSQL_TEST_ENVIRONMENT / CL_CDS_TEST_ENVIRONMENT for tables and views', 'Fast'],
   ['Consumer test', 'Your class that calls a BO via EML', 'CL_BOTD_TXBUFDBL_BO_TEST_ENV or CL_BOTD_MOCKEMLAPI_BO_TEST_ENV', 'Fast'],
   ['BO integration test', 'Full EML MODIFY + COMMIT ENTITIES through your BO', 'Database doubles for the persistent tables', 'Slower'],
   ['UI test', 'Fiori app flows', 'OPA5 / mock server', 'Slowest']])}` },
        { id: 'handler', t: 'Unit test of a validation', h: `
${C('abap', `
"! @testing ZR_SALESORDER
CLASS ltc_validate_dates DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    CLASS-DATA cut      TYPE REF TO lhc_salesorder.
    CLASS-DATA sql_env  TYPE REF TO if_osql_test_environment.
    CLASS-METHODS class_setup.
    CLASS-METHODS class_teardown.
    METHODS setup.
    METHODS past_date_fails FOR TESTING.
ENDCLASS.

CLASS lhc_salesorder DEFINITION LOCAL FRIENDS ltc_validate_dates.

CLASS ltc_validate_dates IMPLEMENTATION.
  METHOD class_setup.
    CREATE OBJECT cut FOR TESTING.
    sql_env = cl_osql_test_environment=>create( i_dependency_list = VALUE #( ( 'ZSO_HEAD' ) ) ).
  ENDMETHOD.
  METHOD class_teardown.
    sql_env->destroy( ).
  ENDMETHOD.
  METHOD setup.
    sql_env->clear_doubles( ).
  ENDMETHOD.

  METHOD past_date_fails.
    DATA head TYPE STANDARD TABLE OF zso_head WITH EMPTY KEY.
    head = VALUE #( ( salesorderuuid = '11111111111111111111111111111111' requesteddeliverydate = '20200101' ) ).
    sql_env->insert_test_data( head ).

    DATA failed   TYPE RESPONSE FOR FAILED EARLY zr_salesorder.
    DATA reported TYPE RESPONSE FOR REPORTED EARLY zr_salesorder.
    cut->validatedates( EXPORTING keys = VALUE #( ( SalesOrderUUID = head[ 1 ]-salesorderuuid ) )
                        CHANGING  failed = failed reported = reported ).

    cl_abap_unit_assert=>assert_equals( act = lines( failed-salesorder ) exp = 1 ).
    cl_abap_unit_assert=>assert_not_initial( reported-salesorder ).
  ENDMETHOD.
ENDCLASS.`, 'Handler test with CREATE OBJECT FOR TESTING and an SQL double')}
${CO('obs', 'Reading through the managed framework in tests', `<p>The validation reads via <code>READ ENTITIES ... IN LOCAL MODE</code>. In a managed BO without draft that read reaches the persistent table, which the SQL double replaces. For draft instances, double the draft table as well. Verify this in your release. ${E('obs')}</p>`)}` },
        { id: 'consumer', t: 'Testing code that consumes a BO', h: `
${C('abap', `
CLASS ltc_consumer DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    CLASS-DATA environment TYPE REF TO if_botd_txbufdbl_bo_test_env.
    CLASS-METHODS class_setup.
    CLASS-METHODS class_teardown.
    METHODS setup.
    METHODS creates_order FOR TESTING RAISING cx_static_check.
ENDCLASS.

CLASS ltc_consumer IMPLEMENTATION.
  METHOD class_setup.
    DATA(env_config) = cl_botd_txbufdbl_bo_test_env=>prepare_environment_config(
                         )->set_bdef_dependencies( bdef_dependencies = VALUE #( ( 'ZR_SALESORDER' ) ) ).
    environment = cl_botd_txbufdbl_bo_test_env=>create( environment_config = env_config ).
  ENDMETHOD.
  METHOD class_teardown.
    environment->destroy( ).
  ENDMETHOD.
  METHOD setup.
    environment->clear_doubles( ).
  ENDMETHOD.

  METHOD creates_order.
    " Only needed when key fields are read-only and set by your numbering
    environment->get_test_double( 'ZR_SALESORDER' )->configure_additional_behavior(
      )->set_fields_handler( fields_handler = NEW ltd_fields_handler( ) ).

    DATA(order_id) = NEW zcl_order_import( )->import_one( customer = '0000100001' ).

    READ ENTITIES OF zr_salesorder ENTITY SalesOrder ALL FIELDS
      WITH VALUE #( ( SalesOrderUUID = order_id ) ) RESULT DATA(result).
    cl_abap_unit_assert=>assert_equals( act = lines( result ) exp = 1 ).
  ENDMETHOD.
ENDCLASS.`, 'Transactional buffer double (pattern from SAP Help)')}
${T(['Variant', 'Use when'],
  [['CL_BOTD_TXBUFDBL_BO_TEST_ENV', 'You want EML to behave like a real buffer (create, then read the result). Supplied by a generic implementation; read-only keys need a fields handler (IF_BOTD_BUFDBL_FIELDS_HANDLER).'],
   ['CL_BOTD_MOCKEMLAPI_BO_TEST_ENV', 'You want to define exact EML responses (including failed and reported) for given inputs, e.g. to test the error path.']])} ${E('doc', 'SAP Help: comparison of both variants')}` },
        { id: 'integration', t: 'Integration test through the whole BO', h: `
${UL(['Double all persistent and draft tables (CL_OSQL_TEST_ENVIRONMENT).', 'Run MODIFY ENTITIES + COMMIT ENTITIES and assert on the doubled tables.', 'Assert on failed and reported of COMMIT ENTITIES for negative tests.', 'Keep these tests few: they cover wiring (BDEF, determinations, validations together), not every rule.'])} ${E('rec')}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Instantiating a handler class with NEW: not allowed; use CREATE OBJECT ... FOR TESTING. ' + E('doc'), 'Forgetting LOCAL FRIENDS: handler methods are private.', 'Tests that write to real tables.', 'Only testing the happy path of validations.', 'Asserting message texts instead of message IDs (breaks with translations).'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 30 */
  HUB.page('advanced-concepts', function () {
    return {
      n: '30', title: 'Advanced RAP Concepts', group: 'Advanced & Career',
      intro: 'The features you need once the basic BO works: abstract and custom entities, virtual elements, side effects, business events, BO interfaces, extensibility, augmentation and precheck, privileged mode, and background processing after the save.',
      env: [E('doc'), E('rel', 'Many of these features arrived in later releases; check your release before using them')],
      ir: 4, irNote: '', df: 5, dfNote: '',
      takeaways: ['Abstract entity: a type for action parameters and results; no data source.', 'Custom entity: data from ABAP (IF_RAP_QUERY_PROVIDER), for remote or computed data.', 'Virtual element: ABAP-calculated field (IF_SADL_EXIT_CALC_ELEMENT_READ), not filterable or sortable.', 'Business events: define in BDEF, raise with RAISE ENTITY EVENT in the save phase.', 'Extensibility: extensible BDEFs and extension includes let others add fields and behavior without modification.'],
      concepts: ['abstract entity', 'custom entity', 'virtual element', 'side effects', 'business event', 'BO interface', 'augmentation', 'precheck', 'privileged mode', 'bgPF'],
      related: ['fiori-elements', 'odata-v2-v4', 'actions-functions', 'luw-save-sequence', 'eml'],
      keywords: ['abstract entity', 'custom entity', '@ObjectModel.query.implementedBy', 'virtual element', '@ObjectModel.virtualElementCalculatedBy', 'IF_SADL_EXIT_CALC_ELEMENT_READ', 'side effects', 'event', 'RAISE ENTITY EVENT', 'event binding', 'interface BDEF', 'extensible', 'extension', 'augment', 'precheck', 'with privileged mode', 'bgPF', 'CL_BGMC_PROCESS_FACTORY'],
      sources: [['ABAP Keyword Docs: side effects', KD + 'ABENBDL_SIDE_EFFECTS.html'], ['ABAP Keyword Docs: events', KD + 'ABENBDL_EVENT.html'], ['ABAP Keyword Docs: RAISE ENTITY EVENT', KD + 'ABAPRAISE_ENTITY_EVENT.html'], ['ABAP Keyword Docs: privileged mode', KD + 'ABENBDL_PRIVILEGED_MODE.html'], ['ABAP Keyword Docs: custom entities', KD + 'ABENCDS_CUSTOM_ENTITIES.html'], ['ABAP Keyword Docs: abstract entities', KD + 'ABENCDS_ABSTRACT_ENTITIES.html'], ['ABAP Keyword Docs: virtual elements', KD + 'ABENCDS_VIRTUAL_ELEMENTS.html']],
      sections: [
        { id: 'entities', t: 'Abstract and custom entities', h: `
${T(['', 'Abstract entity', 'Custom entity'],
  [['Data source', 'None (type only)', 'ABAP class (IF_RAP_QUERY_PROVIDER)'],
   ['Use', 'Action/function parameters and results, event payloads', 'Read-only data from APIs, calculations, other systems'],
   ['Exposable in a service', 'n:no (used via actions)', 'y:yes (query only; transactional with unmanaged BDEF)'],
   ['Paging / filter', '—', 'You implement it (see ' + L('odata-v2-v4') + ')']])}
${C('cds', `
@EndUserText.label: 'Open items from remote system'
@ObjectModel.query.implementedBy: 'ABAP:ZCL_Q_OPENITEMS'
define custom entity ZCE_OpenItems
{
  key DocumentNo  : belnr_d;
  key CompanyCode : bukrs;
      @Semantics.amount.currencyCode: 'Currency'
      Amount      : abap.curr(15,2);
      Currency    : waers;
}`, 'Custom entity')}` },
        { id: 'virtual', t: 'Virtual elements', h: `
${C('cds', `
@ObjectModel.virtualElementCalculatedBy: 'ABAP:ZCL_SO_VIRTUAL'
@EndUserText.label: 'Days until delivery'
virtual DaysToDelivery : abap.int4,`, 'Virtual element in a projection view')}
${C('abap', `
CLASS zcl_so_virtual DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_sadl_exit_calc_element_read.
ENDCLASS.

CLASS zcl_so_virtual IMPLEMENTATION.
  METHOD if_sadl_exit_calc_element_read~get_calculation_info.
    IF line_exists( it_requested_calc_elements[ table_line = 'DAYSTODELIVERY' ] ).
      INSERT CONV #( 'REQUESTEDDELIVERYDATE' ) INTO TABLE et_requested_orig_elements.
    ENDIF.
  ENDMETHOD.
  METHOD if_sadl_exit_calc_element_read~calculate.
    DATA orders TYPE STANDARD TABLE OF zc_salesorder WITH DEFAULT KEY.
    orders = CORRESPONDING #( it_original_data ).
    DATA(today) = cl_abap_context_info=>get_system_date( ).
    LOOP AT orders ASSIGNING FIELD-SYMBOL(<o>).
      <o>-DaysToDelivery = <o>-RequestedDeliveryDate - today.
    ENDLOOP.
    MOVE-CORRESPONDING orders TO ct_calculated_data.
  ENDMETHOD.
ENDCLASS.`, 'IF_SADL_EXIT_CALC_ELEMENT_READ (released, Level A)')}
${UL(['Not usable in filter or sort; calculated after the database read, for the rows of the page. ' + E('obs'), 'Prefer CDS calculations when SQL can express the logic.'])}` },
        { id: 'side', t: 'Side effects', h: `<p>See ${L('fiori-elements')} for syntax and targets. Triggers: field, $self, action, determine action, event; static actions excluded. ${E('doc')}</p>` },
        { id: 'events', t: 'Business events', h: `
${C('bdef', `
define behavior for ZR_SalesOrder alias SalesOrder
...
{
  event released parameter ZA_SalesOrderReleased;
}`, 'Event definition')}
${C('abap', `
METHOD save_modified.
  IF update-salesorder IS NOT INITIAL.
    RAISE ENTITY EVENT zr_salesorder~released
      FROM VALUE #( FOR o IN update-salesorder WHERE ( %control-OverallStatus = if_abap_behv=>mk-on AND OverallStatus = 'R' )
                    ( %key = o-%key  %param = VALUE #( SalesOrder = o-SalesOrder ) ) ).
  ENDIF.
ENDMETHOD.`, 'Raising an event in the save phase')}
${UL(['Raise events only in the late save phase (save / save_modified); managed BOs use <code>with additional save</code>. ' + E('doc'), 'Events are not reused in projection BDEFs. ' + E('doc'), 'Consumers: local event handlers (event handler class) or event binding to Event Mesh / Advanced Event Mesh. ' + E('rel')])}` },
        { id: 'interfaces', t: 'BO interfaces and extensibility', h: `
${UL(['An interface BDEF (<code>interface;</code>) on an interface projection gives other developers a stable contract for EML (released as C1). ' + E('rel'), 'Extensible BDEFs (<code>extensible</code>) allow BDEF extensions that add determinations, validations, actions and fields. ' + E('rel'), 'Data model extensions add fields via extension includes and CDS extends.', 'Side effects can only be reused (not defined) in an interface BDEF. ' + E('doc')])}` },
        { id: 'augment', t: 'Augmentation and precheck', h: `
${T(['Feature', 'BDEF (projection)', 'Purpose'],
  [['augment', '<code>use create ( augment );</code>', 'Add or change data of a request before it reaches the base BO (e.g. fill a default in a projection only)'],
   ['precheck', '<code>use update ( precheck );</code> or in the base BDEF', 'Reject a request before it reaches the transactional buffer']])}
<p>In augmentation methods, EML MODIFY is allowed with <code>AUGMENTING</code>. ${E('doc')}</p>` },
        { id: 'privileged', t: 'Privileged mode', h: `
${C('bdef', `with privileged mode disabling NoCheckWhenPrivileged;`, 'BDEF header')}
<p>Consumers can call <code>MODIFY ENTITIES ... PRIVILEGED</code> to skip authorization checks that are assigned to the authorization context named after <code>disabling</code>. Use it only for technical consumers that have checked authority themselves. ${E('doc')} ${E('rel')}</p>` },
        { id: 'bgpf', t: 'Work after the commit (bgPF)', h: `
<p>Slow or external follow-up work (mails, remote calls) should run after the commit in a background process registered in the save phase with the background processing framework. CL_BGMC_PROCESS_FACTORY is released (Level A). ${E('doc', 'Checked: Cloudification Repository')} The controlled SAP LUW rules apply inside the background process too. ${E('obs')}</p>` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Using virtual elements as filters.', 'Raising events in the interaction phase.', 'A custom entity that ignores paging.', 'Privileged EML from UI code paths.'])}` }
      ]
    };
  });
})();
