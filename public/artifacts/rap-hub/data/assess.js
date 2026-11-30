/* Scenario assessment: [topic, scenario, options, correct index, explanation html]. */
HUB.assess([
  ['rap-architecture', 'The same sales order BO must serve a Fiori app and an external Web API. How do you layer it?', ['One projection and one binding for both consumers', 'Expose the R_ interface views directly in both services', 'Separate projections, service definitions and bindings for UI and API on one base BO', 'Two BOs with their own tables'], 2, 'One base BO keeps the logic in one place; separate projections let the UI carry annotations and draft while the API stays stable and versioned.'],
  ['rap-architecture', 'Where should the rule "end date must be after start date" be implemented?', ['In the Fiori controller', 'As a validation in the BO behaviour', 'As a CDS annotation', 'As a database trigger'], 1, 'Every consumer (UI, API, EML) goes through the BO, so the rule belongs in a validation. A UI check can be added for comfort, never instead.'],
  ['rap-architecture', 'A colleague wants to build a new transactional app on S/4HANA with SEGW. What do you recommend?', ['SEGW, it is the recommended model', 'BOPF', 'A classic report with ALV', 'RAP, the recommended model for new transactional apps and services'], 3, 'SAP recommends RAP for new development; SEGW and BOPF remain for existing applications.'],

  ['rap-fundamentals', 'Which object decides whether the service is OData V2 or V4?', ['Service definition', 'Service binding', 'Behavior definition', 'CDS projection view'], 1, 'The service definition names the entities; the binding chooses protocol and scenario.'],
  ['rap-fundamentals', 'Which object declares create, update, delete and actions for an entity?', ['Behavior definition', 'Metadata extension', 'Service definition', 'Access control'], 0, 'Operations and their characteristics are declared in the BDEF and implemented in the behavior pool.'],
  ['rap-fundamentals', 'New BO, new tables, no legacy code to reuse. Which implementation type?', ['Unmanaged', 'Managed with unmanaged save', 'Managed', 'Query only'], 2, 'Managed lets the framework handle buffer and persistence, so you only write business logic.'],

  ['cds-architecture', 'Which CDS type should a new RAP data model use?', ['DDIC-based view (define view)', 'View entity (define view entity)', 'External view', 'Table function for every view'], 1, 'CDS view entities are the current recommended type; DDIC-based views are obsolete for new development.'],
  ['cds-architecture', 'Users may only read orders of their own company codes. Where do you enforce this?', ['A WHERE condition in the projection', 'get_global_authorizations', 'An access control (DCL) on the CDS entity', '@UI.hidden on the field'], 2, 'DCL adds the restriction to every read through the entity. Projection WHERE is not an authorization and UI annotations are not security.'],
  ['cds-architecture', 'A display-only field needs ABAP logic that SQL cannot express. What fits?', ['A virtual element with a calculation exit class', 'A determination', 'A metadata extension', 'A table function'], 0, 'Virtual elements are calculated by a class implementing IF_SADL_EXIT_CALC_ELEMENT_READ. They cannot be used for database filtering or sorting.'],

  ['interface-views', 'What is the role of the R_ (interface) view in a RAP BO?', ['It holds the UI annotations', 'It stores the draft', 'It defines the data model and the composition tree the BDEF is based on', 'It publishes the service'], 2, 'The interface layer is the BO data model; projections and services build on it.'],
  ['interface-views', 'How is the root entity of a BO declared in CDS?', ['define root view entity', '@ObjectModel.root: true', 'define behavior root', 'define view entity with a root association'], 0, 'The root keyword in the view entity definition marks the root of the composition tree.'],
  ['interface-views', 'Should @UI annotations be placed in the interface view?', ['Yes, always', 'No, put them in the projection or its metadata extension', 'Only @UI.lineItem', 'Only in access control'], 1, 'The interface layer stays consumer-neutral; UI annotations belong to the UI projection, usually in an MDE.'],

  ['projection-views', 'A projection has WHERE Status <> \'X\'. Can an API consumer still update an instance with status X?', ['No, WHERE always applies', 'Only in draft', 'Yes, unless the projection BDEF declares with managed instance filter', 'Only with PRIVILEGED'], 2, 'For modify operations the projection WHERE is ignored unless <code>with managed instance filter</code> is declared.'],
  ['projection-views', 'Which clause defines a projection view?', ['as select from', 'as projection on', 'extend view entity', 'define projection'], 1, '<code>define view entity ZC_X as projection on ZR_X</code>.'],
  ['projection-views', 'Two apps need different operations of the same BO. What do you do?', ['Two projections with their own projection BDEFs', 'One projection with a flag field', 'Copy the BO', 'Feature control by app name'], 0, 'Each projection BDEF exposes only what its app needs with <code>use</code> statements.'],

  ['associations-compositions', 'Deleting a header must delete its items. How do you model the relation?', ['Association', 'Join in the projection', 'Foreign key in the table only', 'Composition'], 3, 'A composition makes items existence-dependent on the header; deleting the parent deletes the children.'],
  ['associations-compositions', 'How does the child view point back to its parent?', ['association to parent', 'composition of', 'join on the parent key', 'association [1..*]'], 0, '<code>association to parent _Header on ...</code> is the counterpart of the composition.'],
  ['associations-compositions', 'Which declaration fits a header with any number of items?', ['association [1] to', 'composition [1..1] of', 'composition [0..*] of', 'inner join'], 2, 'Items are optional and unlimited, so [0..*].'],

  ['behavior-definition', 'A field may be set on create but never changed. Which characteristic?', ['readonly', 'readonly : update', 'mandatory', 'features : global'], 1, '<code>readonly : update</code> allows the value on create only.'],
  ['behavior-definition', 'Which declarations does a draft BO need at minimum?', ['A draft table only', 'with draft only', 'lock dependent on the root', 'with draft, draft tables and a total etag on the root'], 3, 'Draft requires draft tables for each entity and a total ETag on the root.'],
  ['behavior-definition', 'How is locking declared for an item entity?', ['lock master', 'lock dependent by _Header', 'No declaration needed', 'etag master'], 1, 'Children are lock dependent; the root is lock master.'],

  ['behavior-implementation', 'Which key component should handler methods use in a draft BO?', ['%key', '%cid', '%tky', '%pid'], 2, '%tky contains %is_draft, so the handler works on the right version.'],
  ['behavior-implementation', 'Where are handler methods implemented?', ['In local handler classes of the behavior pool', 'In function modules', 'In the projection view', 'In a report'], 0, 'The behavior pool is a global class whose local classes inherit from CL_ABAP_BEHAVIOR_HANDLER.'],
  ['behavior-implementation', 'A handler needs current values including unsaved changes. How does it read them?', ['SELECT from the table', 'READ ENTITIES ... IN LOCAL MODE', 'Read the draft table directly', 'Call the OData service'], 1, 'EML reads the transactional buffer, which includes changes not yet saved.'],

  ['managed-rap', 'Who writes the data to the database in a managed BO?', ['Your save method', 'A determination', 'The framework', 'The Fiori app'], 2, 'In managed BOs the framework persists the buffer during the save sequence.'],
  ['managed-rap', 'A managed BO must also write a change log table. What do you use?', ['with additional save', 'unmanaged save', 'An INSERT in a determination', 'A database trigger'], 0, 'Additional save keeps the framework save and calls your save_modified for the extra writes.'],
  ['managed-rap', 'How are created-by and changed-at fields filled in a managed BO?', ['In a determination', 'By @Semantics user and systemDateTime annotations, filled by the framework', 'By database defaults', 'By the Fiori app'], 1, 'Annotated admin fields are set automatically in managed BOs.'],

  ['unmanaged-rap', 'Existing function modules must do the save. Which type?', ['Managed', 'Query only', 'Unmanaged, with your own buffer and saver', 'Projection only'], 2, 'Unmanaged gives you control over buffer and persistence, so legacy code can do the work.'],
  ['unmanaged-rap', 'Where does an unmanaged BO keep changes until save?', ['In draft tables', 'In your own buffer, e.g. class attributes', 'Directly in the database', 'In the framework buffer'], 1, 'Unmanaged handlers write into a buffer you implement; the saver writes it.'],
  ['unmanaged-rap', 'Where do you call the BAPI that writes the data?', ['In the modify handler, with COMMIT WORK', 'In cleanup', 'In the save method of the saver, without COMMIT WORK', 'In the UI'], 2, 'Writing belongs to the save phase; the framework commits.'],

  ['managed-unmanaged-save', 'The framework should manage the buffer, but an existing update module must persist. Which type?', ['Managed with unmanaged save', 'Unmanaged', 'Managed with additional save', 'Managed'], 0, 'Unmanaged save replaces the framework DB write with your save_modified.'],
  ['managed-unmanaged-save', 'Which saver method is mandatory with unmanaged save?', ['save', 'finalize', 'save_modified', 'adjust_numbers'], 2, 'save_modified receives create, update and delete tables.'],
  ['managed-unmanaged-save', 'When is cleanup called in a managed BO with additional save?', ['Always', 'Never', 'Only in draft', 'Only if "and cleanup" is declared'], 3, 'The cleanup method is part of the saver only when declared.'],

  ['transactional-lifecycle', 'In which order do the phases run?', ['Save sequence, then interaction phase', 'Interaction phase, then save sequence', 'Both in parallel', 'Only the save sequence'], 1, 'Changes collect in the buffer during the interaction phase; the save sequence persists them.'],
  ['transactional-lifecycle', 'When do on-save validations run?', ['On every PATCH', 'In the save sequence, or when a draft is prepared', 'Only on read', 'Never for draft'], 1, 'They run before save; for drafts in Prepare, as listed in the draft determine action.'],
  ['transactional-lifecycle', 'Which statement ends a RAP transaction in a consumer program?', ['COMMIT WORK', 'SAVE ENTITIES', 'COMMIT ENTITIES', 'MODIFY ENTITIES'], 2, 'COMMIT ENTITIES runs the save sequence and commits.'],

  ['luw-save-sequence', 'In which saver methods is EML MODIFY allowed?', ['save', 'finalize and cleanup_finalize', 'adjust_numbers', 'check_before_save'], 1, 'Changes to the BO in the save sequence are only allowed in finalize and cleanup_finalize.'],
  ['luw-save-sequence', 'Where are database writes allowed?', ['finalize', 'check_before_save', 'cleanup', 'adjust_numbers and save'], 3, 'Writes, RAISE ENTITY EVENT and CONVERT KEY belong to adjust_numbers and save.'],
  ['luw-save-sequence', 'Where does SET LOCKS belong in the save sequence?', ['finalize', 'save', 'cleanup', 'adjust_numbers'], 0, 'SET LOCKS is allowed only in finalize.'],
  ['luw-save-sequence', 'Is COMMIT WORK allowed in the saver?', ['Yes, in save', 'Yes, in cleanup', 'No, the framework commits', 'Only with update tasks'], 2, 'No COMMIT in any RAP handler or saver method.'],

  ['determinations', 'The total must change as soon as the quantity changes, and the UI must show it. What do you build?', ['An on-save determination', 'An on-modify determination on Quantity plus a side effect', 'A validation', 'An action'], 1, 'On modify gives the value immediately in the buffer; the side effect tells Fiori to reload it.'],
  ['determinations', 'How does a determination change fields of its own BO?', ['MODIFY ENTITIES ... IN LOCAL MODE', 'A direct UPDATE on the table', 'COMMIT ENTITIES', 'An UPDATE in the save method'], 0, 'IN LOCAL MODE skips feature control and authorization of the own BO.'],
  ['determinations', 'A value is needed only once, just before saving. Which timing?', ['On modify', 'Feature control', 'On save', 'In the MDE'], 2, 'On-save determinations run once in the save sequence.'],

  ['validations', 'A validation reports an error but the save still goes through. What is missing?', ['Severity warning', 'The key in failed', 'A COMMIT', 'An on-modify trigger'], 1, 'Only failed stops the save; reported only explains.'],
  ['validations', 'After the user fixes the data, the old error is still shown in the draft. Why?', ['The validation does not clear its state area', 'Browser cache', 'It is a transition message', 'The draft must be deleted'], 0, 'Append an entry with %tky and %state_area first, which clears earlier messages of that check.'],
  ['validations', 'What should trigger a date validation?', ['Every field always', 'Delete only', 'create and the date fields', 'No trigger'], 2, 'List create plus the fields the check reads.'],

  ['actions-functions', 'Release may only be pressed in status New. What do you implement?', ['A global authorization', 'Instance feature control on the action', 'A validation', 'An MDE'], 1, 'get_instance_features enables or disables the action per instance.'],
  ['actions-functions', 'Reject must ask the user for a reason. How?', ['A custom dialog in the UI', 'A virtual element', 'A function', 'An abstract entity as action parameter'], 3, 'Fiori builds the parameter dialog from the abstract entity.'],
  ['actions-functions', 'You need a read-only simulated price without changing data. Which operation?', ['Action', 'Function', 'Determination', 'Validation'], 1, 'Functions do not change data and return a result.'],

  ['numbering', 'Numbers must be gapless, in a draft app. Which numbering?', ['Early numbering when the draft is created', 'Late numbering in adjust_numbers', 'Managed UUID', 'MAX + 1 in a determination'], 1, 'Late numbering draws the number only at save, so discarded drafts leave no gaps.'],
  ['numbering', 'You need a technical key without business meaning. What do you use?', ['Managed numbering on a UUID key', 'A number range', 'Late numbering', 'MAX + 1'], 0, 'numbering : managed fills a UUID automatically.'],
  ['numbering', 'Late numbering combined with draft requires what?', ['No draft table', 'Early numbering for drafts', 'A DRAFTUUID key field, as documented for draft with late numbering', 'Removing the total etag'], 2, 'The draft needs its own key until the final number exists.'],

  ['authorization-feature-control', 'Create is allowed only for users with a specific authorization. What do you implement?', ['Global authorization', 'Instance authorization', 'DCL', 'Feature control'], 0, 'Create has no instance yet, so it is checked globally.'],
  ['authorization-feature-control', 'Delete must be unavailable for released orders. What do you use?', ['DCL', '@UI.hidden', 'A validation', 'Instance feature control on delete'], 3, 'Feature control by status disables the operation for that instance.'],
  ['authorization-feature-control', 'A field is mandatory only when the type is X. How?', ['Static mandatory', 'Dynamic feature control on the field', 'A UI annotation', 'DCL'], 1, 'With field ( features : instance ), get_instance_features can set it mandatory per instance; a validation still checks it on save.'],

  ['draft', 'Where are drafts stored?', ['In draft tables', 'In the active table with a flag', 'In the browser', 'In memory only'], 0, 'Each draft entity has its own draft table, handled by the framework.'],
  ['draft', 'The user discards a draft. What happens?', ['The active instance is deleted', 'The draft is saved', 'The draft is deleted and the active instance stays unchanged', 'Nothing'], 2, 'Discard removes the draft only.'],
  ['draft', 'What is the total ETag used for in draft?', ['Locking', 'Numbering', 'Authorization', 'Detecting that the active instance changed since the draft was created'], 3, 'On activation the framework compares it to prevent overwriting newer active data.'],
  ['draft', 'Activation fails because a validation reports an error. What happens to the draft?', ['It is deleted', 'It stays, with the messages', 'It becomes active anyway', 'It is locked forever'], 1, 'The user fixes the data and activates again.'],

  ['eml', 'You want to change only the Status field. Which statement?', ['UPDATE FIELDS ( Status ) WITH ...', 'UPDATE WITH ... without FIELDS', 'UPDATE SET Status = ...', 'MODIFY ztable FROM ...'], 0, 'FIELDS sets %control for the named fields; without it nothing is marked as changed.'],
  ['eml', 'Create a header and its items in one statement. How?', ['Two COMMIT ENTITIES', 'INSERT into both tables', 'CREATE plus CREATE BY \\_Item with %cid_ref', 'Two separate LUWs'], 2, '%cid_ref links the items to the new header in the same request.'],
  ['eml', 'A consumer program outside the BO must persist its EML changes. What does it call?', ['Nothing', 'COMMIT ENTITIES', 'COMMIT WORK only', 'SAVE ENTITIES'], 1, 'COMMIT ENTITIES triggers the save sequence.'],
  ['eml', 'You need all items of several headers. Which read?', ['One READ ENTITIES BY \\_Item for all header keys', 'A READ per header in a loop', 'SELECT per item', 'Read the draft table'], 0, 'One statement for all keys avoids N+1 reads.'],

  ['metadata-extensions', 'A PARTNER and a CORE MDE both set the position of a column. Which wins?', ['CORE', 'PARTNER', 'They merge', 'Activation error'], 1, 'Layer priority is CUSTOMER > PARTNER > INDUSTRY > LOCALIZATION > CORE.'],
  ['metadata-extensions', 'A new MDE has no effect. What do you check first?', ['The binding', 'The DCL', 'That the entity has @Metadata.allowExtensions: true', 'The table'], 2, 'Without it, MDEs are not allowed for the entity.'],
  ['metadata-extensions', 'Two MDEs in the same layer set the same annotation. Which applies?', ['The last one alphabetically', 'Both, merged', 'An activation error', 'The first found, in an undefined but stable order'], 3, 'The result is not predictable by name, so avoid this situation.'],

  ['service-definition', 'A value help shows no data. What is a typical cause?', ['The value help entity is not exposed in the service', 'Missing BDEF', 'Missing MDE', 'Wrong binding version'], 0, 'Value help entities must be part of the service.'],
  ['service-definition', 'Where does the external entity set name come from?', ['The table name', 'The alias in expose ... as ...', 'The BDEF alias', 'The binding'], 1, 'The alias becomes the OData name.'],
  ['service-definition', 'What must a provider contract in a service definition match?', ['The BDEF', 'The UI5 version', 'The binding type', 'The table'], 2, 'The contract and the binding type must fit together.'],

  ['service-binding', 'An external system must call your Web API in S/4HANA Cloud. What do you set up?', ['A communication scenario, system, user and arrangement', 'A business user password', 'An SICF node', 'An RFC destination'], 0, 'Inbound APIs in the cloud are reached through communication arrangements.'],
  ['service-binding', 'The Fiori app gets 404 after you created the binding. What is missing?', ['Activating the MDE', 'A restart', 'Publishing the binding', 'A transport'], 2, 'Publishing registers the service.'],
  ['service-binding', 'Which binding type supports UI annotations and draft for Fiori Elements?', ['OData V4 Web API', 'InA', 'SQL', 'OData V4 UI'], 3, 'UI bindings carry UI annotations and draft.'],

  ['odata-v2-v4', 'An API consumer receives only part of the rows. What is the most likely cause?', ['It does not follow the next link', 'A database bug', 'The timeout', 'OData V4 itself'], 0, 'Server-driven paging returns a next link that the client must follow.'],
  ['odata-v2-v4', 'Which protocol for a new Fiori Elements app?', ['OData V2 always', 'OData V4', 'SOAP', 'RFC'], 1, 'Use V4 unless a consumer requires V2.'],
  ['odata-v2-v4', 'Several changes must succeed or fail together. How are they sent?', ['Separate GETs', '$expand', 'In one $batch change set', '$apply'], 2, 'A change set is processed as one transaction.'],

  ['fiori-elements', 'A derived field updates only after a page refresh. What is missing?', ['A side effect', 'A manifest reload', 'A virtual element', 'A new determination'], 0, 'Side effects tell the UI what to reload after a change.'],
  ['fiori-elements', 'The Create button is missing. What do you check?', ['The MDE', 'DCL', '"use create" in the projection BDEF', 'The binding name'], 2, 'Operations reach the UI only if the projection exposes them.'],
  ['fiori-elements', 'An item error should show on the item row. What do you fill?', ['The header key only', 'The item %tky and %path to the root', 'A toast message', 'The text with the row number'], 1, 'Fiori uses %path to locate the row.'],

  ['debugging', 'A breakpoint is not hit when testing from Fiori. What do you set?', ['A session breakpoint', 'An external (user) breakpoint for the right user', 'A watchpoint in SM50', 'Nothing, it cannot be debugged'], 1, 'Fiori requests run in an HTTP session; external breakpoints stop them.'],
  ['debugging', 'A determination does not run. What do you check first?', ['Whether the trigger fields are in %control of the request', 'The database', 'The binding', 'The MDE'], 0, 'If the PATCH does not change a trigger field, the determination is not triggered.'],
  ['debugging', 'Where do you see OData errors on-premise?', ['SM37', 'SE11', 'SPRO', '/IWFND/ERROR_LOG'], 3, 'The Gateway error log holds the details and the call stack.'],

  ['performance', 'The trace shows one SELECT per row in get_instance_features. What do you do?', ['Add a database index', 'Read all keys with one statement', 'Cache in the UI', 'Remove feature control'], 1, 'Mass-enabled code reads for all keys at once.'],
  ['performance', 'FOR ALL ENTRIES reads the whole table. Why?', ['The driver table was empty', 'Missing index', 'Wrong sort', 'Buffering'], 0, 'With an empty driver table the condition is ignored. Check it first.'],
  ['performance', 'Filtering on a virtual element is slow. What helps?', ['More hardware', 'Fewer columns', 'Persist the value or calculate it in CDS', 'OData V2'], 2, 'Virtual elements are calculated in ABAP after the database read.'],
  ['performance', 'A list on 500,000 rows is slow even with filters. What first?', ['Rewrite in freestyle UI5', 'Remove draft', 'Add more columns', 'Trace to find the expensive statement'], 3, 'Measure before changing anything.'],

  ['error-handling', 'A message should highlight a specific field. What do you set?', ['%element-Field', '%path', 'The severity', 'The text'], 0, '%element binds the message to the field.'],
  ['error-handling', 'An exception escapes a handler method. What happens?', ['It becomes a message', 'It is ignored', 'The request ends in a runtime error', 'It is retried'], 2, 'Catch exceptions and convert them to failed and reported entries.'],
  ['error-handling', 'An API client misses your warnings. Where are they?', ['In the response body', 'In the sap-messages response header', 'Only in the log', 'Warnings are not sent'], 1, 'Non-error messages are sent in the sap-messages header.'],

  ['testing', 'A unit test must isolate a dependent BO. What do you use?', ['CL_OSQL_TEST_ENVIRONMENT', 'CL_CDS_TEST_ENVIRONMENT', 'CL_BOTD_TXBUFDBL_BO_TEST_ENV', 'A copy of the BO'], 2, 'The transactional buffer double replaces the dependent BO for EML calls.'],
  ['testing', 'You want to test a CDS calculation. What do you use?', ['CL_CDS_TEST_ENVIRONMENT', 'A Fiori test', 'Production data', 'CL_BOTD_MOCKEMLAPI_BO_TEST_ENV'], 0, 'It doubles the underlying tables and lets you assert the view result.'],
  ['testing', 'How do you unit-test an unmanaged query provider?', ['SELECT from the custom entity', 'Move the logic into a class with plain parameters and test that', 'You cannot test it', 'Only through Fiori'], 1, 'Custom entities cannot be read with ABAP SQL.'],

  ['advanced-concepts', 'Another system must be informed after a successful save. What fits?', ['An HTTP call in save', 'A COMMIT in the action', 'A business event or background process after the commit', 'A determination'], 2, 'Work that cannot be rolled back runs after the commit.'],
  ['advanced-concepts', 'Where can RAISE ENTITY EVENT be used?', ['In determinations', 'In actions', 'In validations', 'In adjust_numbers and save'], 3, 'Events are raised in the save sequence only.'],
  ['advanced-concepts', 'Users want to see check results before pressing Save. What do you add?', ['A determine action, triggered by a side effect', 'A new validation on modify', 'A function', 'A UI check only'], 0, 'A determine action runs listed validations and determinations on request.'],

  ['real-world-scenarios', 'You need a Copy button for orders with items. Which operation?', ['Static action', 'Factory action', 'Function', 'Determination'], 1, 'Factory actions create new instances and return them in mapped.'],
  ['real-world-scenarios', 'Your BO must create an SAP purchase requisition in the same transaction. How?', ['A BAPI with COMMIT WORK', 'A separate background job', 'A direct INSERT', 'EML on the released I_PURCHASEREQUISITIONTP'], 3, 'EML on a released BO keeps both changes in one LUW.'],
  ['real-world-scenarios', 'Orders must never be deleted, only archived. How?', ['Disable delete and add an archive action that sets a flag', 'Delete and copy to a history table', 'Hide the Delete button', 'A DB trigger'], 0, 'The record remains and the flag can filter it out.'],

  ['interview-prep', 'The interviewer asks what %tky contains. Best answer?', ['Only the key fields', '%key plus %pid and %is_draft', 'The content ID', 'The ETag'], 1, '%tky is the transactional key including draft indicator.'],
  ['interview-prep', 'Why is COMMIT WORK wrong in a RAP handler?', ['It is slow', 'It is deprecated', 'The framework owns the transaction, a commit breaks the LUW', 'It is not wrong'], 2, 'The framework commits after the save sequence.'],
  ['interview-prep', 'How do determinations and validations differ?', ['Determinations change data; validations only check and report', 'They are the same', 'Validations change data', 'Determinations run only on read'], 0, 'Keep the roles separate.'],

  ['quick-reference', 'Which statement makes an action return the changed instance?', ['returning $self', 'result [1] $self', 'export self', 'result entity'], 1, '<code>action release result [1] $self;</code>'],
  ['quick-reference', 'How is an action without instance keys declared?', ['action ( global )', 'internal action', 'static action', 'factory action'], 2, 'Static actions work without instance keys.'],
  ['quick-reference', 'Which statement enables strict mode version 2?', ['strict on;', 'strict mode 2;', '@Strict: 2', 'strict ( 2 );'], 3, 'It goes in the BDEF header.'],

  ['common-mistakes', 'MODIFY ENTITIES UPDATE WITH changes nothing. Why?', ['No FIELDS ( ) and no %control set', 'Missing COMMIT WORK', 'Lock error', 'Wrong table'], 0, 'Without %control no field is marked as changed.'],
  ['common-mistakes', 'A developer writes a direct UPDATE on the table in a managed handler. The problem?', ['None', 'It bypasses the buffer and is not rolled back', 'It is too fast', 'It needs a COMMIT'], 1, 'Change data through EML in managed BOs.'],
  ['common-mistakes', 'A draft app uses early numbering from a number range. What appears?', ['Duplicate numbers', 'Locks', 'Gaps from discarded drafts', 'Nothing'], 2, 'Numbers are drawn when the draft is created.']
]);
