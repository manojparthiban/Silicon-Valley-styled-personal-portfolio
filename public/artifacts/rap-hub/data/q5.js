/* Interview questions, part 5: topics 28-34. */
(function () {
  var Q = HUB.qs;

  Q('error-handling', [
    [1, 'E', 'What are the failed, reported and mapped response parameters?', '<code>failed</code> holds keys of instances that could not be processed (with <code>%fail-cause</code>), <code>reported</code> holds messages, <code>mapped</code> links %cid or preliminary keys to the keys of created instances.', 'They are typed per entity, e.g. <code>failed-salesorder</code>.', '', 'Who reads them? | Late variants?', '"They are the same table."', 'Response structure'],
    [1, 'M', 'How do you create a message object inside a handler?', 'With <code>new_message( id = ... number = ... severity = ... v1 = ... )</code> or <code>new_message_with_text( severity = ... text = ... )</code>, or by raising an own exception class that implements <code>IF_ABAP_BEHV_MESSAGE</code>.', 'T100 messages are translatable; free text is not.', `APPEND VALUE #( %tky = order-%tky
                %msg = new_message( id       = 'ZSO_MSG'
                                    number   = '001'
                                    severity = if_abap_behv_message=>severity-error
                                    v1       = order-SalesOrderID ) )
  TO reported-salesorder.`, 'Free text risks? | Severity for info?', '"MESSAGE ... TYPE E."', 'Message API'],
    [1, 'E', 'Which message severities can a RAP message have?', 'error, warning, information, success and none, from <code>if_abap_behv_message=>severity</code>.', '', '', 'Which block save? | UI display?', '"Only error and success."', 'Basics'],
    [2, 'M', 'What is %fail-cause used for?', 'It tells the consumer why an instance failed, with values from <code>if_abap_behv=>cause</code> such as not_found, unauthorized, locked, disabled, readonly, conflict or unspecific.', 'OData maps some causes to HTTP status codes.', '', 'Who sets it? | Default?', '"It holds the message text."', 'Failure semantics'],
    [2, 'H', 'What is %state_area and why do validations use it?', 'It groups state messages of one check. A validation first appends an entry with only %tky and %state_area to <code>reported</code>, which clears the old messages of that area, then adds new ones.', 'Without it, a fixed error can keep showing in the draft.', `APPEND VALUE #( %tky        = order-%tky
                %state_area = 'VALIDATE_DATES' ) TO reported-salesorder.`, 'Naming? | Determine actions?', '"It is the field the message belongs to."', 'Draft message handling'],
    [2, 'M', 'What is the difference between state and transition messages?', 'State messages describe the state of an instance (from validations, with %state_area) and stay with a draft until cleared. Transition messages relate only to the current request, e.g. an action result.', '', '', 'Which does Fiori keep? | Determinations?', '"Same thing."', 'Message types'],
    [2, 'H', 'A validation reports an error but the save still goes through. Why?', 'It filled <code>reported</code> but not <code>failed</code>. Only a key in failed stops the save.', '', '', 'Opposite case? | Warnings?', '"Severity error always blocks."', 'Common defect'],
    [1, 'E', 'Where does a Fiori Elements app show RAP messages?', 'In the message popover or a message dialog, and next to the field if the message is bound to an element.', '', '', 'Toast? | Transition messages?', '"Only in the browser console."', 'UI awareness'],
    [2, 'E', 'How do you attach a message to a specific field?', 'Set <code>%element-FieldName = if_abap_behv=>mk-on</code> in the reported entry.', '', '', 'Several fields? | Item fields?', '"Use the field label in the text."', 'Message targeting'],
    [3, 'M', 'What happens if an exception escapes a behavior handler method?', 'It is not converted to a message; the request ends in a runtime error. Catch exceptions and turn them into failed and reported entries.', '', '', 'Which exceptions to catch? | Logging?', '"The framework shows it as an error message."', 'Robustness'],
    [3, 'H', 'Why must checks not be left for the save method?', 'Save is the point of no return; errors must be found earlier, in validations or check_before_save, where failed can still stop the transaction.', 'Design the save so it only writes.', '', 'Unexpected DB error? | Unmanaged BAPI?', '"Save can still roll back with failed."', 'Save sequence discipline'],
    [2, 'M', 'How do you define an exception class for RAP messages?', 'Typically inherit from <code>CX_STATIC_CHECK</code> and implement <code>IF_ABAP_BEHV_MESSAGE</code> plus the T100 interfaces, with constants for each message and a severity attribute.', 'The SAP flight reference model uses this pattern.', '', 'Why not CX_NO_CHECK? | Severity default?', '"Any exception class works."', 'Message design'],
    [3, 'H', 'How do you evaluate the result of an EML statement in your own code?', 'Read <code>FAILED</code> and <code>REPORTED</code> of the statement; after <code>COMMIT ENTITIES</code> check sy-subrc and use <code>RESPONSE OF</code> to get late failed and reported.', '', `COMMIT ENTITIES RESPONSE OF zr_salesorder
  FAILED   DATA(failed_late)
  REPORTED DATA(reported_late).
IF sy-subrc <> 0.
  " evaluate failed_late-salesorder and reported_late-salesorder
ENDIF.`, 'ROLLBACK ENTITIES? | Logging?', '"EML raises an exception on error."', 'EML consumption'],
    [3, 'M', 'How do you show an item error on the item row and not only on the header?', 'Report it on the item entity with the item %tky and fill <code>%path</code> with the root key, so Fiori can navigate to the row.', '', '', 'Draft? | Missing %path?', '"Add the item number to the text."', 'Message targeting'],
    [4, 'H', 'How would you design error handling for a BO used by a Fiori app and a Web API?', 'Message class with stable numbers, an exception class per BO, consistent severities, %fail-cause for API consumers, technical errors logged instead of shown, and tests for every error path.', 'API clients often rely on message IDs, so do not renumber.', '', 'Translation? | Logging?', '"Free texts are enough."', 'Design maturity'],
    [4, 'H', 'Where do warnings and errors appear in the OData response?', 'Errors come in the error response body; non-error messages are returned in the <code>sap-messages</code> response header.', 'Check this in the network trace when a client misses warnings.', '', 'Batch responses? | Client handling?', '"Everything is in the body."', 'Protocol knowledge'],
    [2, 'H', 'What does the %msg component hold?', 'A reference to an object implementing <code>IF_ABAP_BEHV_MESSAGE</code>.', '', '', 'Own classes? | Null %msg?', '"A string."', 'Typing'],
    [1, 'M', 'Why use a message class instead of text literals?', 'T100 messages are translatable, reusable and identifiable by ID and number.', '', '', 'Long text? | Parameters?', '"Literals are faster."', 'Basics'],
    [3, 'E', 'Should a validation fill failed and reported for the same instance?', 'Yes: the key in failed blocks the save and the message in reported explains why.', '', '', 'Several messages? | Warnings only?', '"Only one of them."', 'Pattern'],
    [4, 'M', 'What makes an error message good for business users?', 'It says what is wrong, on which field, and what to do, in business terms, with parameters instead of internal codes.', '', '', 'Examples? | Review?', '"Technical detail helps users."', 'Communication'],
    [3, 'H', 'How do you handle messages from a legacy function module called in unmanaged code?', 'Map its return table (e.g. BAPIRET2) to RAP messages with <code>new_message</code> and the original ID and number, and set failed for errors.', 'Do this before the save phase when possible, e.g. with a test-run call.', '', 'Commit inside the FM? | Severity mapping?', '"Ignore them."', 'Legacy integration'],
    [2, 'E', 'What does mapped contain after a create?', 'The %cid sent by the consumer and the key of the new instance (or a preliminary %pid with late numbering).', '', '', 'Draft? | Late mapped?', '"The messages."', 'Basics']
  ]);

  Q('testing', [
    [1, 'E', 'Why write ABAP Unit tests for a RAP BO?', 'To check validations, determinations and actions quickly and repeatably, so changes do not break business rules.', '', '', 'Which layer first? | Cost?', '"Fiori testing is enough."', 'Motivation'],
    [1, 'M', 'What is CL_BOTD_TXBUFDBL_BO_TEST_ENV for?', 'It creates a transactional buffer test double for a BO, so EML calls to a dependent BO are served by a double instead of the real BO.', '', '', 'Mock EML alternative? | Release?', '"It mocks database tables."', 'Test doubles'],
    [2, 'H', 'How do you set up the transactional buffer double?', 'Create a config with the BDEF dependencies, create the environment, configure doubles if needed, clear doubles between tests and destroy it at the end.', '', `CLASS-METHODS class_setup.
...
METHOD class_setup.
  DATA(config) = cl_botd_txbufdbl_bo_test_env=>prepare_environment_config(
                   )->set_bdef_dependencies(
                        bdef_dependencies = VALUE #( ( 'ZR_CUSTOMER' ) ) ).
  env = cl_botd_txbufdbl_bo_test_env=>create( environment_config = config ).
ENDMETHOD.

METHOD setup.
  env->clear_doubles( ).
ENDMETHOD.

METHOD class_teardown.
  env->destroy( ).
ENDMETHOD.`, 'set_fields_handler? | Mock EML API double?', '"Inject it with a constructor."', 'Setup knowledge'],
    [2, 'M', 'How do you call a local handler method directly in a test?', 'Create the handler with <code>CREATE OBJECT cut FOR TESTING</code> in a test class that is a friend of the handler, then call the method with test keys.', '', '', 'Framework parameters? | Isolation?', '"NEW lhc_x( )."', 'Unit isolation'],
    [2, 'M', 'What is CL_CDS_TEST_ENVIRONMENT used for?', 'To test a CDS view with doubles for its underlying tables or views, inserting test data and asserting the view result.', '', '', 'Calculated fields? | DCL?', '"To test behavior pools."', 'CDS tests'],
    [2, 'M', 'What does CL_OSQL_TEST_ENVIRONMENT do?', 'It redirects ABAP SQL access to listed tables to test doubles, so code under test reads and writes test data.', '', '', 'Clear data? | Views?', '"It mocks EML."', 'SQL isolation'],
    [3, 'H', 'When do you use the mock EML API double instead of the transactional buffer double?', 'The mock EML API double (CL_BOTD_MOCKEMLAPI_BO_TEST_ENV) lets you define the response for specific EML statements; the buffer double keeps a real in-memory buffer. Use the mock when you need exact responses, such as a failure.', '', '', 'Expectations? | Maintenance?', '"There is no difference."', 'Double choice'],
    [3, 'H', 'How would you test a validation end to end?', 'In a test method, create invalid data with EML, call COMMIT ENTITIES with RESPONSE OF, assert failed and reported, isolate tables with CL_OSQL_TEST_ENVIRONMENT, and roll back in teardown.', 'This is a recommendation based on the documented APIs.', '', 'Draft path? | Message check?', '"Through the Fiori preview."', 'Test design'],
    [1, 'E', 'What do RISK LEVEL and DURATION on a test class mean?', 'They declare how dangerous the test is (HARMLESS, DANGEROUS, CRITICAL) and how long it runs (SHORT, MEDIUM, LONG); the system can refuse tests above its limits.', '', `CLASS ltc_validations DEFINITION FINAL FOR TESTING
  RISK LEVEL HARMLESS DURATION SHORT.`, 'Which for DB access? | Defaults?', '"Comments only."', 'ABAP Unit basics'],
    [2, 'E', 'Where do you put tests for a behavior pool?', 'In local test classes of the behavior pool (its test class include).', '', '', 'Separate class? | Friends?', '"In a separate report."', 'Structure'],
    [4, 'H', 'What test strategy would you propose for a RAP app?', 'Unit tests for handler logic with doubles, EML tests at BO level, CDS tests for calculations, OData tests for the service contract, OPA5 tests for key UI flows, and ATC checks in the pipeline.', '', '', 'Priorities? | Who owns which?', '"Manual testing by key users."', 'Strategy'],
    [3, 'M', 'How do you test authorization logic?', 'Isolate the authority checks behind an interface and inject a double in tests; some releases also offer an ABAP Unit authority-check double. Verify it in your release.', '', '', 'DCL testing? | Users?', '"Run with SAP_ALL."', 'Testability'],
    [3, 'E', 'Which assertion shows that an on-modify determination worked?', 'Change the trigger field with EML MODIFY, read the instance back and assert the derived value.', '', '', 'On save? | Draft?', '"Call it with a SELECT."', 'Test design'],
    [2, 'H', 'What does set_fields_handler on a test double configure?', 'Additional behaviour of the double, e.g. which fields it treats as read-only through IF_BOTD_BUFDBL_FIELDS_HANDLER.', '', '', 'Why needed? | Default?', '"Database fields."', 'Double configuration'],
    [4, 'M', 'How do you measure test coverage in ADT?', 'Run the tests with coverage (ABAP Unit with Coverage) and read statement and branch coverage per method.', '', '', 'Target? | Gaming the metric?', '"Count test methods."', 'Quality metrics'],
    [1, 'M', 'What is the ABAP Test Cockpit (ATC)?', 'The static check framework that runs code checks, including ABAP Cloud readiness and performance checks, in ADT and transports.', '', '', 'Exemptions? | CI?', '"A debugger."', 'Tooling'],
    [4, 'H', 'Why do RAP tests become flaky, and how do you fix it?', 'Dependence on real data, the current date, number ranges or row order. Use doubles, inject time, set test data explicitly and sort results before asserting.', '', '', 'Example? | CI impact?', '"Run them again."', 'Reliability'],
    [2, 'M', 'Why call clear_doubles in setup?', 'So each test starts with an empty double and no data from earlier tests.', '', '', 'destroy? | Order?', '"Not needed."', 'Isolation'],
    [3, 'H', 'How do you test an unmanaged query provider?', 'Custom entities cannot be read with ABAP SQL, so move the logic into a class with plain parameters and unit-test that; test the full query through the OData service.', '', '', 'io_request double? | Paging?', '"SELECT from the custom entity."', 'Practical limits'],
    [1, 'E', 'What is a test double?', 'A replacement for a dependency (table, BO, class) that returns controlled data in tests.', '', '', 'Stub vs mock? | When?', '"A copy of production."', 'Concept'],
    [4, 'M', 'What do you check about tests in a RAP code review?', 'Tests for each validation, action and determination, negative paths, no dependency on system data, readable names and assertions with messages.', '', '', 'Coverage? | Speed?', '"Whether tests exist."', 'Review practice'],
    [3, 'M', 'Should unit tests call COMMIT WORK?', 'No. Use COMMIT ENTITIES against doubles and test environments, and roll back so no real data changes.', '', '', 'OSQL environment? | Cleanup?', '"Yes, to see the data."', 'Safety']
  ]);

  Q('advanced-concepts', [
    [2, 'M', 'What are RAP business events?', 'Events declared in the BDEF (optionally with an abstract entity as payload), raised with RAISE ENTITY EVENT in the save sequence, and consumed locally or through an event broker.', '', `" BDEF
event Released parameter ZD_SalesOrderReleased;

" saver
RAISE ENTITY EVENT zr_salesorder~Released
  FROM VALUE #( ( %key-SalesOrderUUID = uuid ) ).`, 'Local consumer? | Payload size?', '"Events are raised in actions."', 'Events'],
    [3, 'H', 'Where can RAISE ENTITY EVENT be used?', 'Only in the save sequence: the adjust_numbers and save saver methods.', '', '', 'Why there? | Rollback?', '"In any handler method."', 'Precision'],
    [3, 'M', 'How are RAP events consumed locally?', 'With an event handler class declared FOR EVENTS OF the BDEF and a local handler method FOR ENTITY EVENT; it runs after the transaction commits, in its own transaction.', '', '', 'Errors there? | Order?', '"Synchronously in the same LUW."', 'Event consumption'],
    [3, 'H', 'What is the Background Processing Framework used for in RAP?', 'Starting follow-up work that runs after the commit, e.g. calling an external system. Create a process with CL_BGMC_PROCESS_FACTORY and an operation class, and start it in the save phase.', '', '', 'Controlled vs uncontrolled? | Monitoring?', '"It replaces jobs completely."', 'Asynchronous processing'],
    [3, 'H', 'What does the controlled SAP LUW with CL_ABAP_TX do?', 'It marks the modify and save phases (cl_abap_tx=>modify( ), cl_abap_tx=>save( )) so the runtime can check that forbidden statements are not used in the wrong phase.', '', '', 'Which statements? | RAP handlers?', '"It commits the work."', 'Transaction model'],
    [4, 'H', 'How do you extend a released SAP BO such as I_SALESORDERTP?', 'Use developer extensibility only where SAP allows it: extend the CDS model and the BDEF with an extension, follow the C0 contract, and change data through EML on the released interface.', '', '', 'Custom fields? | Upgrade risk?', '"Copy and change the SAP BDEF."', 'Clean core'],
    [3, 'M', 'What is a RAP BO interface?', 'An interface BDEF (define behavior for ... interface) with its CDS interface layer that gives consumers a stable, releasable contract.', '', '', 'Projection difference? | Side effects?', '"A Java-style interface."', 'Stable APIs'],
    [3, 'H', 'What does augment in a projection BDEF do?', 'The projection behavior pool can add data to the incoming request before it goes to the base BO, e.g. a text in the user language.', '', '', 'Implementation class? | Use cases?', '"It adds fields to the table."', 'Projection behaviour'],
    [3, 'M', 'What is a precheck?', 'A method (FOR PRECHECK) that checks the incoming modify request before it reaches the transactional buffer, so invalid input is rejected early.', '', '', 'Versus validation? | Draft?', '"Same as authorization."', 'Early checks'],
    [2, 'H', 'How can users see validation results before they press Save?', 'With a determine action, which runs listed determinations and validations on request, e.g. from a side effect, so users see check results before saving.', '', `determine action CheckDates {
  validation ValidateDates;
  determination CalcDuration;
}`, 'Side effects link? | Draft only?', '"A normal action."', 'Early feedback'],
    [4, 'M', 'When do you choose an unmanaged query over a CDS view entity?', 'When data does not come from SQL (remote API), needs ABAP logic that cannot be pushed down, or must be combined from several sources.', '', '', 'Paging cost? | Filters?', '"Always, it is faster."', 'Judgement'],
    [4, 'H', 'How do you design a mass update of 100,000 instances with RAP?', 'Process in chunks with EML and COMMIT ENTITIES per chunk, run it as an application job or background process, avoid draft, and log results per chunk.', '', '', 'Locks? | Restart?', '"One EML statement for all."', 'Scalability'],
    [3, 'E', 'How is an application job implemented in ABAP Cloud?', 'A class implementing IF_APJ_DT_EXEC_OBJECT (parameters) and IF_APJ_RT_EXEC_OBJECT (execute), plus a job catalog entry and a job template.', '', '', 'Scheduling? | Logging?', '"A report with SM36."', 'Background jobs'],
    [3, 'H', 'What do you expect when you add strict ( 2 ) to an older BDEF?', 'Stricter syntax checks of strict mode version 2 apply, so outdated or risky definitions now show errors that you fix one by one. Use it from the start in new BOs.', '', '', 'Upgrade an old BO? | Errors?', '"It makes the BO read-only."', 'Modern syntax'],
    [4, 'M', 'How do you keep two custom BOs consistent?', 'Change both in one LUW with EML so they are saved together, or decouple them with events when eventual consistency is acceptable.', '', '', 'Locks? | Failure handling?', '"Commit each separately."', 'Architecture'],
    [3, 'H', 'What does the PRIVILEGED addition in EML do?', 'It calls the BO in privileged mode, skipping the authorization checks that the BO allows to be skipped. Use it only for technical consumers.', 'Check how your release declares this in the BDEF.', '', 'Audit? | Risk?', '"It disables all checks."', 'Security nuance'],
    [2, 'M', 'What is an internal action?', 'An action declared internal that can only be called from the BO itself, with EML IN LOCAL MODE.', '', '', 'Use cases? | Projection?', '"An action without parameters."', 'Encapsulation'],
    [1, 'M', 'What does IN LOCAL MODE do?', 'It skips authorization and feature control checks for EML calls the BO makes on itself; it is allowed only in the BO own implementation.', '', '', 'Validations? | Misuse?', '"Runs without the buffer."', 'Basics'],
    [4, 'M', 'How do you design an event payload?', 'Keep it small, with keys and a few stable fields; consumers read details through an API. Version the payload when it changes.', '', '', 'Personal data? | Ordering?', '"Send the whole object."', 'Event design'],
    [2, 'M', 'Which action type do you use for a Copy button, and what does it return?', 'A factory action, which creates new instances; it returns the new keys in mapped.', '', `factory action copySalesOrder [1];`, 'Static factory? | Draft?', '"An action that returns a factory class."', 'Action types'],
    [3, 'M', 'What happens to locks when the save completes?', 'The framework releases them at the end of the transaction.', '', '', 'Draft locks? | Timeout?', '"They stay until logout."', 'Locking'],
    [4, 'H', 'What are the risks of calling an external HTTP service in the save sequence?', 'It cannot be rolled back and slows every save; run it after the commit with a background process or event, with retries and a status field.', '', '', 'Idempotency? | Monitoring?', '"None if it is fast."', 'Integration design']
  ]);

  Q('real-world-scenarios', [
    [2, 'M', 'The header total must update when an item quantity changes. How?', 'A determination on modify on the item for Quantity and Price that recalculates the header total through the association, plus a side effect so the UI refreshes the header.', '', '', 'Deleted items? | Performance?', '"Calculate it in the UI."', 'Design'],
    [3, 'H', 'How would you build an approve or reject flow in RAP?', 'A status field, actions approve and reject with instance feature control by status and authorization checks, a validation for mandatory comments, and a business event for notifications.', '', '', 'Multi-level approval? | Audit?', '"A popup with a button."', 'Process design'],
    [2, 'M', 'How do you implement "copy order with items"?', 'A factory action that reads the source header and items, creates the new header and items by association with %cid references, and returns mapped.', '', '', 'Draft? | Numbering?', '"Copy the database rows."', 'Factory action'],
    [3, 'H', 'You must wrap a legacy BAPI in an unmanaged BO. What are the main points?', 'Keep changes in a buffer in the handlers, check with a test-run call before save, call the BAPI in save without COMMIT WORK, and map its return messages. A BAPI that commits itself is not suitable.', '', '', 'Locks? | Late numbering?', '"Call the BAPI in the handler and commit."', 'Legacy integration'],
    [4, 'H', 'Users upload 10,000 rows from Excel. How do you design it?', 'Parse in an action or a separate upload step, validate and create in chunks, return a summary, and move large volumes to background processing.', '', '', 'Partial errors? | Re-upload?', '"One create of all rows."', 'Volume design'],
    [3, 'M', 'A field must be unique across all orders. How do you check it?', 'A validation that checks the database and the other instances in the current request; concurrent drafts can still clash, so a unique index or a check at activation is needed.', '', '', 'Draft? | Performance?', '"A UI check."', 'Data integrity'],
    [2, 'E', 'How do you set default values on create?', 'A determination on modify with trigger create, or default values passed from the UI.', '', '', 'Read-only defaults? | Draft?', '"In the database table."', 'Basics'],
    [3, 'H', 'On save, an external REST API must be informed. How?', 'Not inside the save sequence: start a background process or raise an event after the commit, with retries and a status field.', '', '', 'Failure? | Duplicates?', '"Call it in save."', 'Integration'],
    [4, 'M', 'How do you migrate a SEGW service to RAP?', 'Analyse the consumers, model CDS and BDEF (managed, or unmanaged reusing the old logic), build a new binding, run both in parallel and move consumers over.', '', '', 'V2 consumers? | Effort?', '"Generate it automatically."', 'Migration'],
    [2, 'M', 'You only need a read-only report with filters. Do you need a BDEF?', 'No. A CDS view with UI annotations, a service definition and a binding are enough.', '', '', 'Value helps? | Analytics?', '"Yes, always."', 'Right-sizing'],
    [3, 'M', 'How do you support file attachments in a RAP BO?', 'Store the content, MIME type and file name in fields annotated with @Semantics.largeObject and @Semantics.mimeType, or use a reuse attachment service.', '', '', 'Size? | Virus scan?', '"Base64 in a text field."', 'Media'],
    [4, 'H', 'Users may only see and change orders of their company codes. How?', 'DCL with PFCG mapping on the company code for reads, instance authorization for changes, and global authorization for create.', '', '', 'Performance? | Tests?', '"Filter in the UI."', 'Security design'],
    [3, 'E', 'You need numbers like SO-2026-0001. How?', 'A number range with a yearly interval, drawn in early or late numbering, and the formatting with prefix and year in the implementation.', '', '', 'Gaps? | Draft?', '"MAX( ) + 1."', 'Numbering'],
    [2, 'H', 'An API must create a header with items in one call. How?', 'A deep create in OData V4, which RAP processes as create plus create by association in one request.', '', '', '%cid_ref? | Errors?', '"Two requests."', 'API design'],
    [3, 'H', 'Two users change the same order. How does RAP protect the data?', 'The ETag detects that the instance changed since it was read; locks prevent parallel changes; in draft, the draft is exclusive to its owner.', '', '', 'Total etag? | Lock timeout?', '"Last one wins."', 'Concurrency'],
    [4, 'M', 'The object page with 2,000 items is slow. What do you do?', 'Trace first, page the items table, remove per-row calculations, load only needed columns and check side effects that reload everything.', '', '', 'Draft? | Expectations?', '"Show fewer items."', 'Performance'],
    [2, 'M', 'Fields must be read-only after release. How?', 'Instance feature control in get_instance_features, setting %field-X to read-only by status.', '', '', 'Actions? | Mandatory?', '"@UI.hidden."', 'Feature control'],
    [3, 'M', 'Records must never be deleted, only archived. How?', 'Disable delete, add an archive action that sets a flag, and filter archived records in the projection or with a default filter.', '', '', 'Restore? | Retention?', '"Delete and keep a copy."', 'Lifecycle'],
    [4, 'H', 'Your custom BO must create an SAP purchase requisition in the same transaction. How?', 'Use EML on the released interface I_PURCHASEREQUISITIONTP inside your BO transaction, check its failed and reported, and let both save together.', '', '', 'Errors there? | Locks?', '"Call BAPI_PR_CREATE with commit."', 'Clean core integration'],
    [2, 'E', 'How do you fill created by and changed at fields?', 'In managed BOs, annotate them with @Semantics.user.createdBy, @Semantics.systemDateTime.lastChangedAt and similar; the framework fills them.', '', '', 'Unmanaged? | Draft?', '"A trigger in the database."', 'Admin fields'],
    [3, 'H', 'Prices come from a slow pricing function. Where do you call it?', 'In an action or an on-save determination rather than on every field change, buffering results and calling it for all instances at once.', '', '', 'UI feedback? | Failures?', '"In a virtual element."', 'Performance design'],
    [4, 'M', 'How do you model header, item and schedule line?', 'Composition tree with lock master and etag master on the root, lock dependent and authorization dependent on children, and draft on all levels.', '', '', 'Deep paths? | Messages?', '"Three separate BOs."', 'Modelling']
  ]);

  Q('interview-prep', [
    [1, 'E', 'Explain RAP in one minute.', 'RAP is the ABAP model for building OData services and Fiori apps on CDS data models, with behavior definitions for transactional logic, implemented in ABAP and exposed through service definitions and bindings.', 'Mention layers, managed or unmanaged, and draft.', '', 'Versus BOPF? | Cloud?', '"It is a Fiori tool."', 'Communication'],
    [2, 'M', 'Walk through what happens when a user clicks Save in a draft app.', 'Fiori calls Prepare, which runs the validations and determinations listed in the draft determine action Prepare, then Activate, which copies the draft into the active buffer and runs the save sequence; on errors, messages return and the draft remains.', '', '', 'Locks? | Late numbering?', '"It runs an UPDATE."', 'Flow knowledge'],
    [2, 'M', 'How do you decide between managed and unmanaged?', 'Managed for new logic on new tables; unmanaged when existing code must do the save; managed with unmanaged save when the framework handles the buffer but persistence is special.', '', '', 'Mixed? | Migration?', '"Always managed."', 'Judgement'],
    [3, 'H', 'Explain the phases of the RAP LUW.', 'Interaction phase (modify and read into the buffer) and save sequence (finalize, check_before_save, adjust_numbers, save, cleanup), with no COMMIT WORK inside handlers.', '', '', 'Errors per phase? | Draft?', '"One phase."', 'Core knowledge'],
    [3, 'M', 'How would you explain EML to a classic ABAP developer?', 'It is ABAP syntax for reading and changing BO instances through the BO behaviour, like SQL but going through validations, authorizations and the buffer.', '', '', 'Example? | IN LOCAL MODE?', '"It is ABAP SQL."', 'Teaching'],
    [4, 'H', 'How do you approach a "design a BO for X" whiteboard question?', 'Clarify scope and users, sketch entities and composition, choose numbering, draft and implementation type, list actions, validations and authorizations, then talk about service and UI.', '', '', 'Time limits? | Trade-offs?', '"Start writing code."', 'Structured thinking'],
    [4, 'M', 'How do you answer "the hardest RAP issue you solved"?', 'Describe one concrete case with situation, task, action and result, including what you measured and what you would do differently.', '', '', 'Not enough experience? | Follow-ups?', '"Talk about the team."', 'Self-presentation'],
    [1, 'M', 'What is the difference between a determination and a validation?', 'A determination changes data; a validation checks data and reports failed and reported without changing it.', '', '', 'On modify? | Order?', '"No difference."', 'Basics'],
    [2, 'E', 'What is the difference between %key, %tky and %pky?', '<code>%key</code> is the primary key; <code>%pky</code> adds %pid; <code>%tky</code> adds %is_draft as well. Use %tky in handlers.', '', '', 'Draft? | Late numbering?', '"They are identical."', 'Derived types'],
    [2, 'H', 'What are %cid and %cid_ref?', '%cid is a content ID the consumer gives a new instance; %cid_ref refers to it in the same request, e.g. creating items for a new header.', '', '', 'mapped? | Unique?', '"Customer IDs."', 'Request linking'],
    [3, 'M', 'Which questions would you ask the interviewer about their RAP landscape?', 'Release and cloud or on-premise, managed or unmanaged share, draft use, Fiori V2 or V4, clean core rules, test and ATC practice.', '', '', 'Why ask? | Red flags?', '"None."', 'Engagement'],
    [3, 'H', 'Why is COMMIT WORK inside a RAP handler wrong?', 'The framework owns the transaction; a commit in a handler breaks the LUW and can save partial data. The runtime also forbids it in many contexts.', '', '', 'BAPIs? | Update tasks?', '"It is only slower."', 'Transaction safety'],
    [4, 'H', 'If you were the interviewer, how would you test RAP depth?', 'Ask for a design, then dig into the save sequence, messages, draft, performance and testing with follow-up questions on real cases.', '', '', 'Seniors? | Red flags?', '"Ask definitions."', 'Senior perspective'],
    [1, 'E', 'Name the layers of a RAP application.', 'Data model (CDS), behaviour (BDEF and implementation), projection, service definition, service binding and the UI or API consumer.', '', '', 'Metadata extensions? | Tables?', '"Model, View, Controller."', 'Overview'],
    [2, 'M', 'What are draft tables?', 'Tables that hold draft versions of instances with admin data; the framework reads and writes them.', '', '', 'Structure? | Cleanup?', '"Backups."', 'Draft basics'],
    [3, 'E', 'What is the difference between ABAP Cloud and RAP?', 'ABAP Cloud is the development model (language version, released APIs); RAP is its programming model for transactional apps and services.', '', '', 'On-premise? | Classic ABAP?', '"The same."', 'Terminology'],
    [4, 'M', 'How do you show clean core awareness in an interview?', 'Mention released APIs, checking release state, ATC cloud readiness checks, extension through allowed points, and wrappers for unreleased functions.', '', '', 'Examples? | Tier 2?', '"We avoid SAP code."', 'Architecture awareness'],
    [2, 'H', 'What does the use keyword do in a projection BDEF?', 'It exposes an operation, action or association of the base BO in the projection, e.g. use create; use action release.', '', '', 'Missing use? | Draft actions?', '"Imports a class."', 'Projection'],
    [3, 'H', 'Explain lock master and lock dependent.', 'The root is lock master; children are lock dependent and locking a child locks the root.', '', '', 'Unmanaged? | Draft?', '"Each entity locks itself."', 'Locking'],
    [4, 'H', 'What are the trade-offs of draft?', 'Better user experience and early checks, but more tables, more requests, the need for a total ETag and more complex testing.', '', '', 'APIs? | Performance?', '"No downsides."', 'Trade-offs'],
    [1, 'M', 'List the typical objects of a RAP BO.', 'Database tables, CDS interface views, projection views, metadata extensions, BDEF and projection BDEF, behavior pool, service definition and binding.', '', '', 'Draft tables? | Value helps?', '"A table and a report."', 'Overview'],
    [3, 'M', 'Why is a function sent as GET and an action as POST in OData V4?', 'A function must not change data, so it can be a GET; an action may change data, so it is a POST.', '', '', 'Static? | Result?', '"Same."', 'Operations']
  ]);

  Q('quick-reference', [
    [1, 'E', 'Which BDEF statement turns on draft?', '<code>with draft;</code> in the BDEF header, plus draft tables for each entity.', '', `managed implementation in class zbp_r_salesorder unique;
strict ( 2 );
with draft;`, 'Draft actions? | Total etag?', '"@Draft.enabled."', 'Syntax'],
    [1, 'M', 'How do you make a key field get a UUID automatically?', 'Declare <code>field ( readonly ) Key; field ( numbering : managed ) Key;</code> on a raw16 UUID key in a managed BO.', '', `field ( numbering : managed, readonly ) SalesOrderUUID;`, 'Semantic key? | Unmanaged?', '"Default value in the table."', 'Syntax'],
    [1, 'E', 'Which keyword makes a field mandatory?', '<code>field ( mandatory ) FieldName;</code>', '', '', 'Dynamic? | Create only?', '"@Mandatory."', 'Syntax'],
    [2, 'M', 'What does field ( readonly : update ) do?', 'The field can be set on create but not changed later, typical for external keys.', '', '', 'Mandatory : create? | Draft?', '"Read-only always."', 'Field characteristics'],
    [2, 'M', 'What is the syntax for an on-save validation?', '<code>validation ValidateX on save { create; field FieldA, FieldB; }</code>', '', `validation validateDates on save { create; field BeginDate, EndDate; }`, 'Delete trigger? | Draft prepare?', '"validation on modify."', 'Syntax'],
    [2, 'E', 'What is the syntax for a determination on modify?', '<code>determination SetStatus on modify { create; }</code>', '', `determination setInitialStatus on modify { create; }`, 'On save? | Field trigger?', '"trigger on insert."', 'Syntax'],
    [2, 'H', 'How do you declare an action that returns the changed instance?', '<code>action Name result [1] $self;</code>', '', `action release result [1] $self;`, 'Parameter? | Static?', '"returning self."', 'Syntax'],
    [2, 'M', 'How do you declare instance feature control on an action?', '<code>action ( features : instance ) Name ...;</code>, implemented in get_instance_features.', '', `action ( features : instance ) release result [1] $self;`, 'Global? | Fields?', '"@UI.enabled."', 'Syntax'],
    [2, 'E', 'How is a lock dependent child declared?', '<code>lock dependent by _Parent</code> on the child entity, with lock master on the root.', '', `define behavior for ZR_SalesOrderItem alias Item
  lock dependent by _SalesOrder
  authorization dependent by _SalesOrder`, 'etag dependent? | Unmanaged?', '"lock child."', 'Syntax'],
    [2, 'M', 'How do you declare authorization in the BDEF?', '<code>authorization master ( instance )</code> or <code>( global )</code> or both on the root, and authorization dependent by on children.', '', '', 'Methods? | Draft?', '"@Authorization."', 'Syntax'],
    [3, 'M', 'How do you map CDS element names to table fields?', 'With a mapping section: <code>mapping for zso_header corresponding { SalesOrderID = order_id; }</code>.', '', `mapping for zso_header corresponding
{
  SalesOrderID = order_id;
  CustomerID   = customer_id;
}`, 'Without corresponding? | Draft table?', '"Same names are required."', 'Syntax'],
    [3, 'H', 'How do you declare a side effect from a field to another field?', 'In a side effects block: <code>field Quantity affects field TotalPrice;</code>.', '', `side effects
{
  field Quantity affects field TotalPrice;
  action release affects $self;
}`, 'Entity targets? | Messages?', '"@UI.sideEffect."', 'Syntax'],
    [2, 'E', 'How do you read items of a header with EML?', '<code>READ ENTITIES OF ... ENTITY Header BY \\_Items ALL FIELDS WITH ...</code>', '', `READ ENTITIES OF zr_salesorder IN LOCAL MODE
  ENTITY SalesOrder BY \\_Item
    FIELDS ( Quantity Price ) WITH CORRESPONDING #( keys )
  RESULT DATA(items).`, 'LINK? | Draft?', '"JOIN in EML."', 'Syntax'],
    [3, 'M', 'How do you update only specific fields with EML?', '<code>MODIFY ENTITIES ... UPDATE FIELDS ( A B ) WITH ...</code>; FIELDS sets %control for those fields.', '', `MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
  ENTITY SalesOrder
    UPDATE FIELDS ( Status ) WITH VALUE #( FOR k IN keys ( %tky = k-%tky Status = 'R' ) )
  REPORTED DATA(rep).`, 'SET FIELDS? | %control?', '"UPDATE SET."', 'Syntax'],
    [1, 'M', 'Which BDEF statement turns on strict mode 2?', '<code>strict ( 2 );</code> in the BDEF header.', '', '', 'strict ( 1 )? | Errors?', '"strict on."', 'Syntax'],
    [2, 'H', 'How do you declare a total ETag?', '<code>total etag LastChangedAt</code> on the root entity, needed for draft.', '', '', 'etag master? | Field type?', '"etag total."', 'Syntax'],
    [3, 'E', 'Which saver method assigns final keys with late numbering?', '<code>adjust_numbers</code>.', '', '', 'Failed type? | Events?', '"save."', 'Saver methods'],
    [3, 'H', 'Which saver methods exist in an unmanaged BO?', 'finalize, check_before_save, adjust_numbers, save, cleanup and cleanup_finalize.', '', '', 'Order? | Managed?', '"save only."', 'Saver methods'],
    [2, 'M', 'How do you declare a static action?', '<code>static action Name ...;</code>; it has no instance keys.', '', `static action createFromTemplate parameter ZD_TemplateParam result [1] $self;`, 'Factory? | Side effects?', '"action ( static )."', 'Syntax'],
    [3, 'M', 'How does a projection reuse a side effect?', 'With <code>use side effects;</code> in the projection BDEF.', '', '', 'Own side effects? | Interface?', '"They are inherited automatically."', 'Syntax'],
    [1, 'E', 'Which annotation allows metadata extensions?', '<code>@Metadata.allowExtensions: true</code>', '', '', 'Layer? | Default?', '"@UI.extend."', 'Syntax']
  ]);

  Q('common-mistakes', [
    [1, 'E', 'What goes wrong with COMMIT WORK inside a determination?', 'It breaks the RAP transaction and can save partial data; the runtime blocks it in many cases. The framework commits.', '', '', 'Update tasks? | BAPIs?', '"Nothing."', 'Transaction'],
    [1, 'M', 'Why is a SELECT inside LOOP AT keys a mistake?', 'One database round trip per instance; read all keys in one statement.', '', '', 'EML loops? | FOR ALL ENTRIES?', '"It is clearer."', 'Performance'],
    [2, 'H', 'A determination fails to set a read-only field. What is the usual cause?', 'The EML MODIFY is missing IN LOCAL MODE, so feature control treats the field as read-only for the BO too.', '', '', 'Authorization? | Other BOs?', '"The field is wrong."', 'IN LOCAL MODE'],
    [2, 'M', 'Why does MODIFY ENTITIES UPDATE WITH change nothing?', 'Without FIELDS ( ... ) or %control set, no field is marked as changed, so nothing is updated.', '', '', 'SET FIELDS? | Create?', '"A DB lock."', 'EML'],
    [1, 'E', 'Why does a child entity not appear in the app?', 'It is not exposed in the service definition, or the composition is missing from the projection.', '', '', 'Facet? | Use association?', '"It needs a separate app."', 'Service scope'],
    [2, 'E', 'Why is @UI.hidden not a way to protect data?', 'The field is still sent in the OData response; use access control or do not expose it.', '', '', 'Masking? | Who sees?', '"It is safe."', 'Security'],
    [2, 'M', 'What goes wrong when FOR ALL ENTRIES gets an empty table?', 'The WHERE condition is ignored and all rows are read.', '', '', 'Guard? | Duplicates?', '"Nothing is read."', 'SQL'],
    [3, 'M', 'Why does a fixed error message keep showing in the draft?', 'The validation does not clear its %state_area before reporting, so the old message stays.', '', '', 'Pattern? | Naming?', '"Browser cache."', 'Messages'],
    [3, 'H', 'What is the risk of early numbering from a number range in a draft app?', 'Numbers are drawn when the draft is created, so discarded drafts leave gaps; use late numbering when gaps are not allowed.', '', '', 'Legal requirement? | Buffering?', '"No risk."', 'Numbering'],
    [3, 'E', 'Why does a new action not show in the app?', 'It is missing <code>use action</code> in the projection BDEF, or there is no @UI annotation for it.', '', '', 'Feature control? | Auth?', '"Cache."', 'Projection'],
    [2, 'M', 'Why is a value help empty or failing?', 'The value help entity is not exposed in the service or the annotation points to a wrong element.', '', '', 'Binding? | DCL?', '"Too much data."', 'Value help'],
    [3, 'H', 'Why is a direct UPDATE on the table in a managed handler a mistake?', 'It bypasses the transactional buffer, is not rolled back and conflicts with the framework save. Change data with EML.', '', '', 'Unmanaged? | Additional save?', '"It is faster."', 'Buffer'],
    [3, 'M', 'What goes wrong when you use %key instead of %tky in a draft BO?', '%key has no %is_draft, so you may read or change the active instance instead of the draft.', '', '', 'Where it matters? | Mapping?', '"Nothing."', 'Draft keys'],
    [2, 'E', 'Why avoid hard-coded message texts?', 'They cannot be translated or identified by consumers.', '', '', 'Message class? | Parameters?', '"Faster."', 'Messages'],
    [2, 'M', 'Why is READ ENTITIES ALL FIELDS everywhere a mistake?', 'It reads unneeded data in every call; read the fields you use.', '', '', 'Draft? | Associations?', '"No impact."', 'Performance'],
    [3, 'H', 'What do people assume about a WHERE condition in a projection view?', 'That it restricts changes too; for modify it is ignored unless the projection BDEF declares with managed instance filter.', '', '', 'DCL alternative? | Reads?', '"It filters everything."', 'Projection'],
    [2, 'E', 'Why is testing only the happy path a mistake?', 'Most defects are in error paths: validations, authorizations and failed saves.', '', '', 'Which first? | Coverage?', '"It is enough."', 'Testing'],
    [3, 'M', 'Why is filtering on a virtual element a problem?', 'It is calculated in ABAP after the database read, so it cannot be used to filter or sort in the database.', '', '', 'Alternative? | Count?', '"It works the same."', 'Calculated fields'],
    [3, 'H', 'What happens if a draft BO lacks a total ETag?', 'The BDEF does not activate: draft needs a total etag on the root.', '', '', 'Which field? | Admin fields?', '"Runtime error later."', 'Draft rules'],
    [4, 'M', 'Why is using sy-datum directly in BO logic a testing problem?', 'Tests then depend on the current date; read the date through an injectable helper so tests can control it.', '', '', 'ABAP Cloud? | Time zones?', '"No problem."', 'Testability'],
    [4, 'H', 'What is wrong with one huge behavior pool class for all entities?', 'It is hard to read, test and change in parallel; split handlers per entity and move logic into separate classes.', '', '', 'Saver? | Reuse?', '"Fewer objects."', 'Structure'],
    [4, 'M', 'Why is skipping the clean core check on a used API a mistake?', 'An unreleased API can change or vanish on upgrade; check its release state and use a released one or a wrapper.', '', '', 'ATC? | Wrapper?', '"SAP never changes code."', 'Clean core']
  ]);
})();
