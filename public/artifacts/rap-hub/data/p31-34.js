/* Pages 31-34: real-world scenarios, interview preparation, quick reference, common mistakes. */
(function () {
  var KD = HUBSRC.KD;
  var RAPDG = HUBSRC.RAPDG;
  var REL = E('doc', 'Released BO interface (checked: Cloudification Repository, public cloud)');

  /* Scenario renderer: [title, domain, requirement, design html, lang|null, code|null, alternatives html, pitfalls html] */
  function RW(list) {
    return list.map(function (s, i) {
      return '<details class="sq"><summary><span class="sqn">S' + (i + 1) + ' · ' + s[1] + '</span>' + s[0] + '</summary><div class="sqb">' +
        '<h5>Requirement</h5><p>' + s[2] + '</p><h5>Design</h5>' + s[3] +
        (s[5] ? C(s[4], s[5], 'Scenario: ' + s[0]) : '') +
        '<h5>Alternatives</h5>' + s[6] + '<h5>Pitfalls</h5>' + s[7] + '</div></details>';
    }).join('');
  }

  /* ------------------------------------------------------------------ 31 */
  HUB.page('real-world-scenarios', function () {
    return {
      n: '31', title: 'Real-World Scenarios', group: 'Advanced & Career',
      intro: '22 business requirements from FI, procurement, SD, MM and PM. Each one has a RAP design, a BDEF or code sketch, design alternatives, and the pitfalls seen in projects. The designs are recommendations. Where they use SAP BO interfaces, the release status was checked.',
      env: [E('rec'), E('rel', 'Released BO interfaces checked for S/4HANA Cloud Public Edition; on-premise availability depends on release')],
      ir: 5, irNote: 'Scenario questions decide senior interviews.', df: 4, dfNote: '',
      takeaways: ['Start with the business object and its lifecycle (status model), not the tables.', 'Use SAP\'s released BO interfaces (I_*TP) through EML instead of BAPIs where they exist.', 'Approval flows: actions + status + feature control + authorization; long-running approvals belong in workflow.', 'External calls: in the interaction phase (validation/action) or after commit (bgPF), never in save.', 'Large volumes: background processing with EML in packages, not one huge transaction.'],
      concepts: ['status model', 'approval action', 'I_JournalEntryTP', 'I_PurchaseRequisitionTP', 'I_SalesOrderTP', 'bgPF', 'custom entity'],
      related: ['managed-unmanaged-save', 'actions-functions', 'authorization-feature-control', 'numbering', 'advanced-concepts', 'interview-prep'],
      keywords: ['scenario', 'approval', 'journal entry', 'purchase requisition', 'sales order', 'goods receipt', 'maintenance notification', 'maintenance order', 'supplier invoice', 'mass upload', 'background job', 'four-eyes'],
      sources: [['SAP Business Accelerator Hub / Cloudification Repository (release states)', 'https://github.com/SAP/abap-atc-cr-cv-s4hc'], ['RAP Development Guide', RAPDG], ['ABAP Keyword Docs: EML', KD + 'ABENEML.html']],
      sections: [
        { id: 'method', t: 'How to approach any scenario', h: `
${OL(['Name the business object and its states (draft, submitted, approved, posted, cancelled).', 'Decide ownership: is the data yours (Z tables → managed) or SAP\'s/legacy (released BO interface or unmanaged wrapper)?', 'List operations: CRUD, actions (state transitions), functions (calculations without change).', 'Place each rule: derived value → determination; consistency rule → validation; who may → authorization; possible now → feature control.', 'Numbering: is a gap-free number required? → late numbering.', 'Integration: synchronous call in the interaction phase, or asynchronous after commit.', 'UI: draft yes/no, list report + object page, side effects.'])} ${E('rec')}` },
        { id: 'matrix', t: 'Design decision matrix', wide: true, h: `
${T(['Requirement signal', 'Typical RAP answer'],
  [['"Users save half-finished entries"', 'Draft'],
   ['"Number must be gap-free / legal"', 'Late numbering with number range in adjust_numbers'],
   ['"Existing BAPI/function module must be used"', 'Unmanaged BO or managed with unmanaged save'],
   ['"Must create an SAP document (JE, PO, SO)"', 'EML on the released I_*TP interface, in the same LUW'],
   ['"Approval by a second person"', 'Status + actions + instance authorization (approver ≠ creator)'],
   ['"Multi-level approvals with escalation"', 'Flexible workflow / SAP Build Process Automation; RAP BO provides actions/events'],
   ['"Notify another system after posting"', 'Business event or bgPF after commit'],
   ['"Read data from another system"', 'Custom entity with IF_RAP_QUERY_PROVIDER'],
   ['"Upload thousands of lines"', 'Background processing in packages; one LUW per package']])} ${E('rec')}` },
        { id: 'scenarios', t: 'Scenarios (22)', wide: true, h: RW([
          ['Manual journal entry request with approval', 'FI', 'Accountants enter journal entry requests; a second accountant approves; on approval the journal entry is posted in SAP and the document number is shown.',
            UL(['Own managed BO ZR_JEReq (header + lines) with draft, status N/S/A/P/R.', 'Actions submit, approve, reject; approve calls EML on I_JournalEntryTP (released) ' + REL + ' in the same LUW.', 'The posted document number comes back late: read it via CONVERT KEY between COMMIT ENTITIES BEGIN/END in a consumer, or store it in your BO by reacting in the save phase. ' + E('obs'), 'Instance authorization: approver must not be the creator.']),
            'pseudo:abap', `
" in action approve (interaction phase)
MODIFY ENTITIES OF i_journalentrytp
  ENTITY journalentry EXECUTE post FROM <%cid + %param with header and GL items built from the request>
  MAPPED DATA(je_mapped) FAILED DATA(je_failed) REPORTED DATA(je_reported).
" propagate je_failed / je_reported into failed / reported of the request
" final document number: late numbering in I_JournalEntryTP -> obtain with CONVERT KEY`,
            UL(['Post via a background job after approval (decouples posting errors from the approval click).', 'Use SAP\'s standard "Verify General Journal Entries" process if it covers the need.']),
            UL(['Calling COMMIT inside the action.', 'Ignoring je_failed: the request is marked approved although posting failed.', 'Validating account determination only at posting: validate earlier in Prepare.'])],
          ['Vendor bank details change with four-eyes check', 'FI', 'Bank detail changes for suppliers must be requested and confirmed by a second person before they become effective.',
            UL(['Own request BO with old/new values (snapshot) and status.', 'Validation: requester ≠ confirmer; IBAN check.', 'On confirm: update the supplier through the released API or the standard four-eyes feature if available.', 'Business event "BankChangeConfirmed" for audit/notification.']),
            null, null,
            UL(['Standard SAP sensitive-field confirmation (check whether your release covers it).', 'Change documents on the request BO for audit.']),
            UL(['Storing full bank data in an unprotected Z table without DCL.', 'Letting the same user confirm via the API (authorization only in UI).'])],
          ['Expense claim with receipts', 'FI', 'Employees submit expense claims with line items and receipts; finance checks and releases for payment.',
            UL(['Managed BO with draft; composition Claim → Item; attachments via the attachment reuse service or a separate attachment entity.', 'Determination: totals on the header from items (on modify, side effect to header).', 'Validation: receipt required above an amount; currency consistency.']),
            'bdef', `
// header: managed implementation in class zbp_r_claim unique; strict ( 2 ); with draft;
// draft actions (Edit, Activate optimized, Discard, Resume, Prepare) omitted for brevity
define behavior for ZR_Claim alias Claim
persistent table zclaim draft table zclaim_d
lock master total etag LastChangedAt
authorization master ( instance )
etag master LocalLastChangedAt
{
  create; update; delete;
  association _Item { create; with draft; }
  action ( features : instance ) submit result [1] $self;
  action ( features : instance ) release result [1] $self;
}

define behavior for ZR_ClaimItem alias Item
persistent table zclaim_item draft table zclaim_item_d
lock dependent by _Claim
authorization dependent by _Claim
etag master LocalLastChangedAt
{
  update; delete;
  association _Claim { with draft; }
  determination calcTotal on modify { create; field Amount; }        " updates Claim.TotalAmount via EML IN LOCAL MODE
  validation checkReceipt on save { create; field Amount, ReceiptAttached; }
  side effects { field Amount affects field _Claim.TotalAmount; }
}`,
            UL(['SAP Concur or standard travel management where available.']),
            UL(['Recalculating the total from only the changed item: always read all items of the claim and sum them, otherwise deletes and parallel changes give wrong totals.'])],
          ['Payment block release', 'FI', 'Treasury users release blocked supplier invoices for payment, only for their company codes.',
            UL(['Read-only list from released views of supplier invoices; custom action on your own projection that calls the released API for invoices (I_SupplierInvoiceTP is released ' + REL + '); otherwise wrap a released API.', 'Instance authorization by company code; static action for mass release with a parameter.']),
            null, null,
            UL(['Standard "Manage Supplier Line Items" apps with own authorizations.']),
            UL(['Global authorization only: users release blocks in all company codes.'])],
          ['Intercompany balance view from two systems', 'FI', 'Show open intercompany balances from S/4 and a non-SAP ledger side by side.',
            UL(['Custom entity with IF_RAP_QUERY_PROVIDER calling the remote API (communication arrangement), merging with local released views.', 'Implement paging/filter yourself; cache remote results only per request.']),
            null, null,
            UL(['Replicate the remote data into a table nightly and use a normal view (faster, but stale).']),
            UL(['Fetching everything from the remote system and paging in ABAP.', 'No timeout handling: the UI hangs.'])],
          ['Purchase requisition approval app', 'Procurement', 'Approvers see requisitions above a value and approve or reject them with a reason.',
            UL(['Use the standard flexible workflow if possible; else own approval BO referencing the requisition.', 'Reading/changing the requisition through I_PurchaseRequisitionTP ' + REL + '.', 'Action reject with parameter (abstract entity: reason code + text).']),
            'bdef', `
action ( features : instance ) approve result [1] $self;
action ( features : instance ) reject parameter ZA_RejectParam result [1] $self;`,
            UL(['SAP Build Process Automation for multi-step approval with mail/Teams notification.']),
            UL(['Hard-coded approval thresholds in ABAP; put them in a configuration table.'])],
          ['Supplier onboarding with multi-step form', 'Procurement', 'Buyers capture new supplier data over several days; legal and tax data are validated before submission.',
            UL(['Draft BO; sections as field groups; validations assigned to Prepare.', 'State messages per section (%state_area per check).', 'On approval, create the business partner via the released API or MDG.']),
            null, null,
            UL(['MDG for business partner with its own change request process.']),
            UL(['Validations on modify that block saving drafts with incomplete data.'])],
          ['PO price tolerance check', 'Procurement', 'An own PO request app must warn when the price is more than 5% above the last purchase price, and block above 20%.',
            UL(['Validation on save, triggered by price/quantity fields on items.', 'Read last prices for all items in one SELECT.', 'Warning: a message with severity warning and no failed entry; block: failed + error.']),
            'abap', `
LOOP AT items INTO DATA(i).
  DATA(last) = VALUE #( last_prices[ material = i-Material ]-price OPTIONAL ).
  CHECK last > 0.
  DATA(dev) = ( i-NetPrice - last ) * 100 / last.
  IF dev > 20.
    APPEND VALUE #( %tky = i-%tky ) TO failed-item.
    APPEND VALUE #( %tky = i-%tky %state_area = 'PRICE' %element-NetPrice = if_abap_behv=>mk-on
                    %path = VALUE #( porequest-%tky = VALUE #( %is_draft = i-%is_draft RequestUUID = i-RequestUUID ) )
                    %msg = new_message( id = 'ZPO' number = '010' severity = if_abap_behv_message=>severity-error v1 = dev ) ) TO reported-item.
  ELSEIF dev > 5.
    APPEND VALUE #( %tky = i-%tky %state_area = 'PRICE'
                    %msg = new_message( id = 'ZPO' number = '011' severity = if_abap_behv_message=>severity-warning v1 = dev ) ) TO reported-item.
  ENDIF.
ENDLOOP.`,
            UL(['Standard price tolerance configuration in MM if the process is standard PO.']),
            UL(['Warnings with a failed entry (they then block).'])],
          ['Contract consumption overview', 'Procurement', 'Show consumed vs target value of purchase contracts with traffic lights.',
            UL(['Read-only projection on released contract views; criticality calculated in CDS; no BDEF needed.', 'Analytical query if aggregation across many contracts is needed.']),
            null, null,
            UL(['Analytical list page with chart.']),
            UL(['Building a transactional BO for read-only data.'])],
          ['Quotation to sales order conversion', 'SD', 'Users convert an own quotation object into an SAP sales order with one click.',
            UL(['Action createOrder on the quotation BO; EML CREATE on I_SalesOrderTP ' + REL + ' with %cid; store the reference after save.', 'Feature control: only for accepted quotations not yet converted.']),
            null, null,
            UL(['Standard SD quotation → order flow if the quotation can be an SD document.']),
            UL(['Storing the sales order number before it is final (late numbering on the SAP side).'])],
          ['Credit check before order release', 'SD', 'An order cannot be released if the customer exceeds the credit limit in an external credit system.',
            UL(['Validation on release (or precheck of the action) calling the credit API synchronously in the interaction phase.', 'Timeout and fallback rules agreed with the business (block or warn).']),
            null, null,
            UL(['SAP Credit Management integration.']),
            UL(['Calling the API in the save phase (sRFC/HTTP there breaks the transaction rules).'])],
          ['Pricing simulation', 'SD', 'Sales reps simulate a price for customer/material/quantity without creating anything.',
            UL(['Static function with parameter (abstract entity) and result (abstract entity).', 'Functions do not change data; no save sequence.']),
            'bdef', `static function simulatePrice parameter ZA_PriceSimParam result [1] ZA_PriceSimResult;`,
            UL(['A custom entity with parameters as read-only service.']),
            UL(['Implementing it as an action (implies modification).'])],
          ['Customer returns with items and inspection', 'SD', 'Return requests with items; warehouse records inspection results per item.',
            UL(['Composition Return → Item → InspectionResult (three levels).', 'Lock master on root; authorization dependent.', 'Determination on item for refund amount; side effect to header total.']),
            null, null,
            UL(['Standard advanced returns management.']),
            UL(['Making inspection a separate root BO, so locking is inconsistent.'])],
          ['Goods receipt with batch split', 'MM', 'Receiving clerks post goods receipts where one PO item is split into several batches.',
            UL(['Own capture BO (draft) with items and batch lines; on post action: EML on I_MaterialDocumentTP ' + REL + '.', 'Validation: batch quantities sum to the item quantity.']),
            null, null,
            UL(['Standard Fiori app "Post Goods Receipt for Purchasing Document".']),
            UL(['Posting the material document line by line in separate LUWs.'])],
          ['Mass stock transfer request upload', 'MM', 'Users upload an Excel file with up to 20,000 transfer lines.',
            UL(['Upload staging BO (header with file, lines created by a background process).', 'bgPF / application job processes lines in packages (e.g. 500 per LUW), with status per line.', 'UI shows progress and line errors.']),
            null, null,
            UL(['Standard migration cockpit for one-time loads.']),
            UL(['Processing 20,000 lines in one RAP transaction: memory and lock problems.'])],
          ['Material extension request', 'MM', 'Requests to extend a material to new plants/sales orgs, checked and executed centrally.',
            UL(['Request BO with organizational level items; validations against org-level customizing views.', 'Execution via released product API or MDG.']),
            null, null,
            UL(['MDG material change request.']),
            UL(['Executing the extension in the save phase via BAPI with COMMIT inside.'])],
          ['Physical inventory count on mobile', 'MM', 'Counters enter quantities on a tablet; offline is not required.',
            UL(['Draft BO per count document; Fiori Elements object page with editable item table.', 'Side effects for differences; validation on Activate.', 'Web API binding for a scanner integration.']),
            null, null,
            UL(['Standard inventory apps; SAP Mobile Development Kit if offline is needed.']),
            UL(['Many small PATCH calls without draft on a slow network: use draft and batch.'])],
          ['Maintenance notification from the shop floor', 'PM', 'Operators create notifications with photo and short text in under a minute.',
            UL(['Simple non-draft creation through an own thin BO or directly I_MaintenanceNotificationTP_2 ' + REL + '.', 'Value help for technical object with search.']),
            null, null,
            UL(['Standard "Create Maintenance Request" app.']),
            UL(['Forcing draft for a one-screen create (extra round trips).'])],
          ['Work order time confirmation', 'PM', 'Technicians confirm hours per operation at the end of the day.',
            UL(['Own capture BO with entries per operation; action confirm posts via the released API; I_MaintenanceOrderTP is released ' + REL + ' for order changes.', 'Validation: hours per day per technician ≤ limit.']),
            null, null,
            UL(['Standard confirmation apps.']),
            UL(['Duplicate confirmations because the confirm action has no feature control.'])],
          ['Equipment inspection checklist', 'PM', 'Checklists differ by equipment type; some answers make other questions mandatory.',
            UL(['Checklist header + answer items; questions from a configuration table.', 'Instance feature control sets fields mandatory/read-only by previous answers; side effects refresh permissions.']),
            'bdef', `side effects { field Answer affects permissions ( field Comment ), field Comment; }`,
            UL(['Forms built with a dynamic UI (freestyle) if layout varies too much.']),
            UL(['Hard-coding question logic in the UI controller.'])],
          ['Spare part availability check', 'PM', 'Planners check availability of spare parts in several plants and other systems.',
            UL(['Custom entity reading local stock views and a remote API; parameters for material and date.', 'Function on the order BO to return availability for its components.']),
            null, null,
            UL(['Standard ATP checks via released APIs.']),
            UL(['Calling the remote API per row of the list report.'])],
          ['Nightly mass status update', 'Cross', 'Every night, all orders older than 90 days in status "open" are set to "expired".',
            UL(['Application job (or bgPF) running EML MODIFY ... EXECUTE expire in packages, COMMIT ENTITIES per package.', 'Use the BO action so validations, events and change documents run.']),
            'abap', `
SELECT FROM zr_salesorder FIELDS SalesOrderUUID
  WHERE OverallStatus = 'O' AND CreatedAt < @limit
  INTO TABLE @DATA(keys) UP TO 50000 ROWS.
DATA chunk TYPE TABLE FOR ACTION IMPORT zr_salesorder~expire.
WHILE keys IS NOT INITIAL.
  chunk = VALUE #( FOR k IN keys FROM 1 TO 500 ( %key-SalesOrderUUID = k-SalesOrderUUID ) ).
  MODIFY ENTITIES OF zr_salesorder ENTITY SalesOrder EXECUTE expire FROM chunk
    FAILED DATA(f) REPORTED DATA(r).
  COMMIT ENTITIES RESPONSES FAILED DATA(cf) REPORTED DATA(cr).
  " log f / cf per package; continue with the next package
  DELETE keys FROM 1 TO 500.
ENDWHILE.`,
            UL(['Direct UPDATE on the table (fast, but bypasses all BO logic and events).']),
            UL(['One COMMIT for 50,000 instances.', 'Running the job without a technical user that has the needed authorizations.'])]
        ]) }
      ]
    };
  });

  /* ------------------------------------------------------------------ 32 */
  HUB.page('interview-prep', function () {
    return {
      n: '32', title: 'Interview Preparation', group: 'Advanced & Career',
      intro: 'How RAP interviews are run at each experience level, what interviewers actually test, how to structure answers, and a two-week preparation plan. The question bank itself is in the Interview Engine.',
      env: [E('rec')],
      ir: 5, irNote: '', df: 2, dfNote: '',
      takeaways: ['Juniors are tested on vocabulary and flow; seniors on decisions and trade-offs; leads on architecture and risk.', 'Answer pattern: definition → where it runs (phase) → example → pitfall.', 'Always mention draft, numbering and authorization when designing a BO.', 'Say "I would verify in the keyword documentation" rather than inventing syntax.', 'Practise drawing the save sequence and the VDM stack from memory.'],
      concepts: ['interview levels', 'answer structure', 'scenario question', 'system design'],
      related: ['real-world-scenarios', 'quick-reference', 'common-mistakes', 'rap-architecture', 'luw-save-sequence'],
      keywords: ['interview', 'preparation', 'senior', 'lead', 'architect', 'study plan', 'mock interview'],
      sources: [['ABAP Keyword Docs: RAP', KD + 'ABENABAP_RAP.html'], ['RAP Development Guide', RAPDG]],
      sections: [
        { id: 'levels', t: 'What each level is tested on', wide: true, h: `
${T(['Level', 'Years', 'Expect questions on', 'Interviewer evaluates'],
  [['L1', '3–4', 'Managed BO end to end, CDS layers, BDEF basics, determinations vs validations, EML READ/MODIFY, service binding', 'Correct vocabulary; can build a simple app'],
   ['L2', '4–6', 'Draft, numbering, authorization/feature control, actions with parameters, messages, performance basics', 'Knows where code runs and why; debugging approach'],
   ['L3', '6–8', 'Unmanaged/legacy integration, save sequence rules, late numbering, cross-BO, events, testing, paging', 'Design decisions with trade-offs; can find root causes'],
   ['L4', '8–10+', 'Architecture across apps, clean core, released APIs, extensibility, migration from BOPF/SEGW, volume and operations', 'Risk management, standards, team guidance']])}
<p><a href="#interview">Open the Interview Engine</a> to practise by level, topic and difficulty.</p>` },
        { id: 'answers', t: 'How to structure answers', h: `
${T(['Question type', 'Structure', 'Example opening'],
  [['"What is X?"', 'Definition → phase/where → example → pitfall', '"A validation is a check that runs in the early save phase, in check_before_save ..."'],
   ['"Difference between X and Y"', 'One-line each → table of 3 criteria → when to choose which', '"Both derive behaviour, but a determination changes data while a validation only checks ..."'],
   ['"How would you build ..."', 'Object & states → operations → rules placement → numbering → auth → UI → integration', '"First I would name the business object and its status model ..."'],
   ['"It does not work, why?"', 'Reproduce → narrow layer (UI, OData, BO, DB) → tool → hypothesis', '"I would first look at the $batch request to see whether the BO is reached ..."'],
   ['"Tell me about a project"', 'Context → your decision → alternative rejected and why → result', '"We had to post journal entries after approval; we chose EML on I_JournalEntryTP because ..."']])}` },
        { id: 'redflags', t: 'Answers that cost points', h: `
${UL(['Using COMMIT WORK in a behavior implementation.', 'Saying validations can change data, or determinations can reject a save.', '"Draft is a table": draft is a lifecycle with exclusive locking, ETag and Prepare/Activate.', 'Claiming fixed numbers (page sizes, limits) without a source.', 'Confusing projection views with consumption (analytical) queries.', 'Not knowing what %tky contains.'])}` },
        { id: 'plan', t: 'Two-week plan', h: `
${T(['Days', 'Topic', 'Hub pages'],
  [['1–2', 'Architecture, CDS layers, BDEF', L('rap-architecture') + ', ' + L('cds-architecture') + ', ' + L('behavior-definition')],
   ['3–4', 'Lifecycle and save sequence', L('transactional-lifecycle') + ', ' + L('luw-save-sequence')],
   ['5–6', 'Determinations, validations, actions', L('determinations') + ', ' + L('validations') + ', ' + L('actions-functions')],
   ['7', 'Numbering', L('numbering')],
   ['8', 'Authorization and feature control', L('authorization-feature-control')],
   ['9', 'Draft', L('draft')],
   ['10', 'EML and testing', L('eml') + ', ' + L('testing')],
   ['11', 'Service, OData, Fiori', L('service-definition') + ', ' + L('odata-v2-v4') + ', ' + L('fiori-elements')],
   ['12', 'Debugging, performance, errors', L('debugging') + ', ' + L('performance') + ', ' + L('error-handling')],
   ['13', 'Scenarios', L('real-world-scenarios')],
   ['14', 'Mock interview + assessment', 'Interview Engine and Scenario Assessment']])}` },
        { id: 'whiteboard', t: 'Whiteboard exercises', h: `
${OL(['Draw the save sequence with the methods, which are called in managed vs unmanaged, and where failures go back to the interaction phase.', 'Draw a three-level composition with lock master, authorization master, draft tables and ETag fields.', 'Design a BO for a leave request with approval, including status, actions, feature control and authorization.', 'Explain how a PATCH from Fiori reaches your determination in a draft BO.', 'Sketch an unmanaged query with paging and count.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 33 */
  HUB.page('quick-reference', function () {
    return {
      n: '33', title: 'Quick Reference', group: 'Advanced & Career',
      intro: 'Sixteen side-by-side comparisons (A to P) and a cheat sheet of BDEF keywords and derived-type components. For revision before an interview or while coding.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: '', df: 2, dfNote: '',
      takeaways: ['Use comparisons A–P for "difference between" questions.', 'Derived type components (%cid, %tky, %control, ...) are the vocabulary of every handler.', 'Each row links to the page with the details and sources.'],
      concepts: ['%cid', '%tky', '%control', '%param', '%fail', '%msg'],
      related: ['interview-prep', 'common-mistakes', 'behavior-definition', 'behavior-implementation'],
      keywords: ['quick reference', 'cheat sheet', 'comparison', 'difference', '%cid', '%cid_ref', '%key', '%tky', '%pky', '%pid', '%tmp', '%pre', '%control', '%data', '%param', '%fail', '%msg', '%element', '%state_area', '%path', '%other', '%is_draft', '%target', '%assoc', '%action', '%field', '%features'],
      sources: [['ABAP Keyword Docs: components of BDEF derived types', KD + 'ABAPDERIVED_TYPES_COMP.html'], ['ABAP Keyword Docs: RAP BDL', KD + 'ABENBDL.html']],
      sections: [
        { id: 'a', t: 'A · Managed vs unmanaged vs managed with unmanaged save', h: T(['', 'Managed', 'Unmanaged', 'Managed + unmanaged save'],
          [['Buffer', 'Framework', 'You', 'Framework'], ['Persistence', 'Framework (persistent table)', 'You (save)', 'You (save_modified)'], ['Locking', 'Framework (lock master)', 'You (lock method)', 'Framework'], ['Typical use', 'New apps on Z tables', 'Legacy logic owns the data', 'Legacy save API, new interaction logic'], ['Page', L('managed-rap'), L('unmanaged-rap'), L('managed-unmanaged-save')]]) },
        { id: 'b', t: 'B · Determination vs validation', h: T(['', 'Determination', 'Validation'],
          [['Purpose', 'Derive/change data', 'Check consistency'], ['Runs', 'On modify or on save (finalize)', 'On save (check_before_save) / Prepare'], ['EML MODIFY', 'y:Allowed (IN LOCAL MODE)', 'n:Not allowed'], ['Can reject save', 'n:No', 'y:Yes (failed)'], ['Page', L('determinations'), L('validations')]]) },
        { id: 'c', t: 'C · Action vs function vs determine action', h: T(['', 'Action', 'Function', 'Determine action'],
          [['Changes data', 'y:Yes', 'n:No', 'y:Yes (runs assigned determinations/validations)'], ['HTTP (V4)', 'POST', 'GET', 'POST'], ['Result', 'Optional', 'Required', 'Optional'], ['Use', 'State transitions', 'Calculations, reads', 'On-demand checks, Prepare'], ['Page', L('actions-functions'), L('actions-functions'), L('draft')]]) },
        { id: 'd', t: 'D · Early vs late numbering', h: T(['', 'Early', 'Late'],
          [['Key known', 'At create', 'In adjust_numbers'], ['Identifier before', '%cid → key', '%pid / %tmp'], ['Gap-free', 'n:No', 'y:Possible'], ['Consumer gets key', 'mapped', 'CONVERT KEY in COMMIT ENTITIES BEGIN/END'], ['Page', L('numbering'), L('numbering')]]) },
        { id: 'e', t: 'E · Global vs instance authorization', h: T(['', 'Global', 'Instance'],
          [['Instance data', 'n:No', 'y:Yes'], ['create', 'y:Yes', 'n:No'], ['Typical check', 'Activity only', 'Org unit of the instance'], ['Page', L('authorization-feature-control'), L('authorization-feature-control')]]) },
        { id: 'f', t: 'F · Static vs instance feature control', h: T(['', 'Static', 'Instance'],
          [['Defined', 'BDEF field ( readonly / mandatory )', 'features : instance + get_instance_features'], ['Depends on data', 'n:No', 'y:Yes'], ['Cost', 'None', 'Method call per request with keys'], ['Page', L('authorization-feature-control'), L('authorization-feature-control')]]) },
        { id: 'g', t: 'G · Draft vs non-draft', h: T(['', 'Draft', 'Non-draft'],
          [['Save behaviour', 'Every change stored as draft; Activate makes it active', 'Changes saved at once'], ['Locking', 'Exclusive lock while draft exists', 'Optimistic (ETag) during the request'], ['Validations', 'On Prepare/Activate', 'On save'], ['Extra objects', 'Draft tables, total etag', '—'], ['Page', L('draft'), L('transactional-lifecycle')]]) },
        { id: 'h', t: 'H · Interface (R_/I_) view vs projection (C_) view', h: T(['', 'Interface / BO view', 'Projection view'],
          [['Role', 'Data model of the BO', 'Service-specific view of the BO'], ['BDEF', 'Base BDEF (implementation)', 'Projection BDEF (use ...)'], ['Annotations', 'Semantics', 'UI (via MDE), search, value help'], ['Provider contract', '—', 'transactional_query / transactional_interface / analytical_query'], ['Page', L('interface-views'), L('projection-views')]]) },
        { id: 'i', t: 'I · Association vs composition', h: T(['', 'Association', 'Composition'],
          [['Meaning', 'Reference', 'Part-of (child lifecycle depends on parent)'], ['Create by association', 'n:—', 'y:Yes'], ['Locking/auth dependent', 'n:No', 'y:Yes'], ['Page', L('associations-compositions'), L('associations-compositions')]]) },
        { id: 'j', t: 'J · READ ENTITIES vs SELECT', h: T(['', 'READ ENTITIES', 'SELECT'],
          [['Sees', 'Transactional buffer (incl. unsaved changes, drafts)', 'Database only'], ['Checks', 'Authorization/features unless IN LOCAL MODE', 'DCL for CDS views (if not privileged)'], ['Inside handler', 'Preferred for own BO', 'For other data'], ['Page', L('eml'), L('eml')]]) },
        { id: 'k', t: 'K · Normal EML vs IN LOCAL MODE vs PRIVILEGED', h: T(['', 'Normal', 'IN LOCAL MODE', 'PRIVILEGED'],
          [['Where', 'Any consumer', 'Own behavior implementation only', 'Consumer with own authority check'], ['Authorization', 'Checked', 'Skipped', 'Skipped for privileged contexts'], ['Feature control', 'Checked', 'Skipped', 'Checked'], ['Page', L('eml'), L('eml'), L('advanced-concepts')]]) },
        { id: 'l', t: 'L · OData V2 vs V4', h: T(['', 'V2', 'V4'],
          [['Count', '$inlinecount=allpages', '$count=true'], ['Next link', '__next', '@odata.nextLink'], ['Functions/actions', 'Function imports', 'Bound/unbound actions and functions'], ['Page', L('odata-v2-v4'), L('odata-v2-v4')]]) },
        { id: 'm', t: 'M · View entity vs abstract entity vs custom entity', h: T(['', 'View entity', 'Abstract entity', 'Custom entity'],
          [['Data source', 'Database (SQL)', 'None', 'ABAP query class'], ['Use', 'BO data model, read services', 'Parameters/results', 'Remote/computed reads'], ['Page', L('cds-architecture'), L('advanced-concepts'), L('advanced-concepts')]]) },
        { id: 'n', t: 'N · State vs transition message', h: T(['', 'State', 'Transition'],
          [['%state_area', 'y:Set', 'n:Not set'], ['Lifetime', 'Until cleared', 'This response'], ['Typical', 'Validations', 'Actions'], ['Page', L('error-handling'), L('error-handling')]]) },
        { id: 'o', t: 'O · CL_ABAP_BEHAVIOR_SAVER vs CL_ABAP_BEHAVIOR_SAVER_FAILED', h: T(['', 'SAVER', 'SAVER_FAILED'],
          [['failed in late phase', 'n:No (errors are runtime errors)', 'y:Yes (adjust_numbers, save)'], ['Consumer after failure', '—', 'sy-subrc 8, must ROLLBACK ENTITIES'], ['Use', 'Default', 'Legacy save that can fail legitimately'], ['Page', L('luw-save-sequence'), L('luw-save-sequence')]]) },
        { id: 'p', t: 'P · Determination on modify vs on save', h: T(['', 'On modify', 'On save'],
          [['Runs', 'Right after the triggering modify', 'In finalize'], ['UI feedback', 'Immediately (draft PATCH)', 'At Save/Activate'], ['Use', 'Defaults, UI-visible derivations', 'Numbers, final totals, data for save'], ['Page', L('determinations'), L('determinations')]]) },
        { id: 'derived', t: 'Derived type components', wide: true, h: T(['Component', 'Meaning', 'Typical place'],
          [['%cid', 'Content ID of a new instance in a request', 'CREATE, mapped'], ['%cid_ref', 'Refers to a %cid in the same request', 'cba / action on new instance'], ['%key', 'Primary key', 'Everywhere'], ['%tky', 'Transactional key: %is_draft + %pid + %key', 'All handler methods'], ['%pky', '%pid + %key', 'Late numbering'], ['%pid / %tmp / %pre', 'Preliminary ID / key values / both', 'Late numbering'], ['%is_draft', 'Draft or active instance', 'Draft BOs'], ['%control', 'Which fields are provided/requested', 'MODIFY / READ'], ['%data', 'All non-key fields as a structure', 'Results, CREATE'], ['%param', 'Action/function parameter or result', 'Actions/functions'], ['%target', 'Child instances in a cba', 'Create by association'], ['%fail-cause', 'Reason of a failure', 'failed'], ['%msg', 'Message object', 'reported'], ['%element', 'Field(s) a message refers to', 'reported'], ['%state_area', 'State message area', 'reported'], ['%path', 'Path to the root for child messages', 'reported'], ['%other', 'Messages without instance', 'reported'], ['%assoc / %action / %field / %features / %update / %delete', 'Permission flags', 'authorization/feature results']]) + ' ' + E('doc') }
      ]
    };
  });

  /* ------------------------------------------------------------------ 34 */
  HUB.page('common-mistakes', function () {
    return {
      n: '34', title: 'Common Mistakes and Troubleshooting', group: 'Advanced & Career',
      intro: '35 mistakes seen in RAP projects, each with symptom, cause and fix, grouped by area. Use it as a review checklist before transporting a BO.',
      env: [E('rec'), E('doc')],
      ir: 4, irNote: '', df: 2, dfNote: '',
      takeaways: ['Most bugs are wrong keys (%tky vs %key), missing %control, or failed without reported.', 'Transaction rules: no COMMIT, no DB writes before save.', 'UI annotations do not secure anything; authorization and feature control do.', 'Measure before optimizing.', 'Run the review checklist before every transport.'],
      concepts: ['%tky', '%control', 'failed', 'COMMIT WORK', 'draft', 'review checklist'],
      related: ['debugging', 'error-handling', 'performance', 'quick-reference', 'luw-save-sequence', 'metadata-extensions'],
      keywords: ['mistake', 'error', 'troubleshooting', 'not working', 'checklist', 'review'],
      sources: [['ABAP Keyword Docs: invalid statements in RAP methods', KD + 'ABAPINVALID_STMTS_IN_RAP_METHODS.html'], ['ABAP Keyword Docs: RAP BO contract', KD + 'ABENRAP_BO_CONTRACT.html'], ['RAP Development Guide', RAPDG]],
      sections: [
        { id: 'model', t: 'Data model and BDEF', h: T(['Mistake', 'Symptom', 'Fix'],
          [['No lastChangedAt / localInstanceLastChangedAt annotations', 'ETag conflicts not detected, or 412 always', 'Admin fields with @Semantics.systemDateTime annotations'],
           ['Child entity without lock dependent / authorization dependent', 'Activation errors or inconsistent locks', 'lock dependent by _Parent; authorization dependent by _Parent'],
           ['Projection without redirected to composition child', 'Navigation/creation of items fails', 'Redirect compositions in the projection'],
           ['strict mode missing', 'Bad practices only fail at runtime', 'strict ( 2 ) in new BDEFs'],
           ['Late numbering on parent only', 'Syntax error', 'Late numbering on direct children too ' + E('doc')],
           ['Field readonly in BDEF but set by consumers', 'Changes ignored / errors', 'Use IN LOCAL MODE inside the BO, or make it readonly : update only']]) },
        { id: 'impl', t: 'Behavior implementation', h: T(['Mistake', 'Symptom', 'Fix'],
          [['%key instead of %tky', 'Draft instances "not found"', 'Use %tky in READ, failed, reported, result'],
           ['MODIFY without %control / FIELDS', 'Fields not written', 'Use FIELDS ( ... ) WITH or set %control'],
           ['failed without reported', 'Generic error in UI', 'Always add a message'],
           ['EML or SELECT in a loop', 'Slow with many instances', 'One statement for all keys'],
           ['MODIFY in a validation', 'Syntax/runtime error', 'Move the change into a determination ' + E('doc')],
           ['Determination modifying its own trigger field', 'Unexpected loops or missing re-trigger', 'Separate trigger and target fields'],
           ['Exceptions not caught', 'Short dump', 'Catch and convert to messages'],
           ['sy-uname / sy-datum in ABAP Cloud', 'Syntax error in cloud', 'cl_abap_context_info=>get_user_technical_name( ) / get_system_date( )']]) },
        { id: 'tx', t: 'Transaction and save', h: T(['Mistake', 'Symptom', 'Fix'],
          [['COMMIT WORK in a handler', 'Runtime error', 'Never commit; the framework does ' + E('doc')],
           ['DB write in a determination/action', 'Runtime error or data written on failure', 'Write only in save/save_modified ' + E('doc')],
           ['Remote call (sRFC/HTTP) in save', 'Transaction rule violation', 'Call in interaction phase or after commit (bgPF) ' + E('doc')],
           ['Check in save instead of check_before_save', 'Inconsistent data or dumps', 'Validate before the point of no return'],
           ['Ignoring sy-subrc after COMMIT ENTITIES', 'Consumer assumes saved data', 'Check sy-subrc and the responses'],
           ['Clearing the unmanaged buffer in cleanup_finalize wrongly', 'Lost changes after failed finalize', 'cleanup_finalize only undoes finalize changes ' + E('doc')]]) },
        { id: 'draft', t: 'Draft', h: T(['Mistake', 'Symptom', 'Fix'],
          [['Draft table not regenerated after new fields', 'Activation error / field not saved in draft', 'Regenerate the draft table (quick fix)'],
           ['%is_draft missing in mapped (early numbering)', 'Draft create fails', 'Copy %is_draft'],
           ['Numbers drawn on modify', 'Number gaps from discarded drafts', 'Late numbering or on-save determination'],
           ['No validation for Activate authorization', 'User without authorization activates a draft', 'Authorization check in a Prepare validation ' + E('doc')],
           ['Never cleaning up drafts', 'Growing tables, old locks', 'Draft lifetime and cleanup']]) },
        { id: 'service', t: 'Service and UI', h: T(['Mistake', 'Symptom', 'Fix'],
          [['@Metadata.allowExtensions missing', 'MDE ignored', 'Add it to the annotated view'],
           ['Value help entity not exposed', 'Empty value help', 'Expose it in the service definition'],
           ['Binding not published', '404 / service not found', 'Publish the binding'],
           ['UI and API in one service', 'API breaks with UI changes', 'Separate service definitions/bindings'],
           ['Buttons hidden by annotation instead of feature control', 'API still allows the action', 'Feature control + authorization'],
           ['Side effects not reused in projection', 'Fields not refreshed', 'use side effects / define in projection ' + E('obs')]]) },
        { id: 'ops', t: 'Operations', h: T(['Mistake', 'Symptom', 'Fix'],
          [['Unmanaged query without paging', 'Slow and memory-heavy with volume', 'Push $top/$skip into SQL'],
           ['Session breakpoints for Fiori debugging', 'Debugger never stops', 'External breakpoints'],
           ['Tests writing to real tables', 'Flaky tests, polluted data', 'SQL/CDS test doubles'],
           ['Optimizing without a trace', 'Time spent in the wrong place', 'ST05 / SQLM / profiler first']]) },
        { id: 'checklist', t: 'Review checklist before transport', h: OL(['strict ( 2 ), lock/authorization master and dependents defined.', 'All handler methods use %tky and fill failed + reported together.', 'No COMMIT, no DB writes outside save, no MODIFY in validations.', 'Mass-enabled code: no EML/SELECT in loops.', 'Draft: draft tables current, total etag, Prepare has the validations.', 'Authorization: global + instance, Edit uses create auth, Activate protected by validation.', 'Messages translatable (T100), with %element/%state_area where useful.', 'MDE on the exposed entity; value helps exposed.', 'Unit tests for validations and actions (positive and negative).', 'Performance check of the list report with realistic data volume.']) }
      ]
    };
  });
})();
