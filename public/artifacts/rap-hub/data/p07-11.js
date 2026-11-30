/* Pages 07-11: BDEF, behavior pool, managed, unmanaged, managed with unmanaged save. */
(function () {
  var KD = HUBSRC.KD;

  /* ------------------------------------------------------------------ 07 */
  HUB.page('behavior-definition', function () {
    return {
      n: '07', title: 'Behavior Definitions', group: 'Behavior Definition & Pool',
      intro: 'A complete reference to the behavior definition language (BDL): header options, entity behavior characteristics, operations and their additions, field characteristics, draft, ETag, numbering, side effects, events, and the projection and interface variants.',
      env: [E('doc'), E('rel', 'syntax grows every release; strict(2) recommended')],
      ir: 5, irNote: 'Candidates are asked to write a BDEF from scratch.', df: 4, dfNote: 'Large syntax surface.',
      takeaways: ['Header: implementation type, implementation class, <code>unique</code>, <code>strict(2)</code>, <code>with draft</code>, save options.', 'Each entity must be lock master or lock dependent, and authorization master or dependent. The root must be master for both.', '<code>etag master</code> per instance; <code>total etag</code> on the draft root.', 'Field characteristics: readonly, readonly:update, mandatory, mandatory:create, features:instance, numbering:managed, notrigger, suppress.', 'Projection BDEFs only reuse (<code>use ...</code>) or add projection-specific behavior; they never re-implement the base.'],
      concepts: ['lock master', 'authorization master', 'etag master', 'total etag', 'field characteristics', 'operation additions', 'side effects', 'events'],
      related: ['behavior-implementation', 'managed-rap', 'unmanaged-rap', 'draft', 'numbering', 'authorization-feature-control', 'actions-functions'],
      keywords: ['managed', 'unmanaged', 'projection', 'interface', 'abstract', 'strict', 'with draft', 'lock master', 'lock dependent', 'authorization master', 'etag master', 'total etag', 'persistent table', 'draft table', 'mapping for', 'field ( readonly )', 'features : instance', 'precheck', 'internal', 'side effects', 'event', 'determine action', 'use create', 'use action', 'with privileged mode', 'extensible'],
      sources: [['ABAP Keyword Docs: RAP BDL', KD + 'ABENBDL.html'], ['ABAP Keyword Docs: BDEF header', KD + 'ABENBDL_BDEF_HEADER.html'], ['ABAP Keyword Docs: entity behavior characteristics', KD + 'ABENBDL_CHARACTER.html'], ['ABAP Keyword Docs: field characteristics', KD + 'ABENBDL_FIELD_CHAR.html'], ['ABAP Keyword Docs: side effects', KD + 'ABENBDL_SIDE_EFFECTS.html'], ['ABAP Keyword Docs: additional and unmanaged save', KD + 'ABENBDL_SAVING.html']],
      sections: [
        { id: 'skeleton', t: 'Full managed draft BDEF', h: `
${C('bdef', `
managed implementation in class zbp_r_salesorder unique;
strict ( 2 );
with draft;

define behavior for ZR_SalesOrder alias SalesOrder
persistent table zso_head
draft table zso_head_d
etag master LocalLastChangedAt
lock master total etag LastChangedAt
authorization master ( global, instance )
early numbering
{
  create;
  update ( features : instance );
  delete ( features : instance );

  field ( readonly ) SalesOrderUUID, SalesOrder, OverallStatus, NetAmount,
                     CreatedBy, CreatedAt, LocalLastChangedBy, LocalLastChangedAt, LastChangedAt;
  field ( mandatory ) SoldToParty, CurrencyCode;
  field ( readonly : update ) SalesOrganization;

  association _Item { create ( features : instance ); with draft; }

  action ( features : instance ) release result [1] $self;
  action ( features : instance ) block parameter ZD_BlockReason result [1] $self;
  internal action recalcTotal;
  static default factory action copyTemplate [1];

  determination setInitialStatus on modify { create; }
  determination drawSalesOrderNo on save { create; }
  validation validateCustomer on save { create; field SoldToParty; }
  validation validateCurrency on save { create; field CurrencyCode; }

  draft action Edit;
  draft action Activate optimized;
  draft action Discard;
  draft action Resume;
  draft determine action Prepare
  {
    validation validateCustomer;
    validation validateCurrency;
    validation Item~validateQuantity;
  }

  side effects
  {
    field CurrencyCode affects field NetAmount;
    action release affects field OverallStatus, permissions ( action release, action block );
  }

  mapping for zso_head
  {
    SalesOrderUUID     = so_uuid;
    SalesOrder         = sales_order;
    SoldToParty        = sold_to_party;
    SalesOrganization  = sales_organization;
    NetAmount          = net_amount;
    CurrencyCode       = currency_code;
    OverallStatus      = overall_status;
    CreatedBy          = created_by;
    CreatedAt          = created_at;
    LocalLastChangedBy = local_last_changed_by;
    LocalLastChangedAt = local_last_changed_at;
    LastChangedAt      = last_changed_at;
  }
}

define behavior for ZR_SalesOrderItem alias Item
persistent table zso_item
draft table zso_item_d
etag master LocalLastChangedAt
lock dependent by _Header
authorization dependent by _Header
early numbering
{
  update;
  delete;
  field ( readonly ) ItemUUID, SalesOrderUUID, NetAmount, LocalLastChangedAt;
  field ( mandatory ) Product, Quantity, QuantityUnit;

  association _Header { with draft; }

  determination calcItemAmount on modify { create; field Product, Quantity; }
  validation validateQuantity on save { create; field Quantity; }

  mapping for zso_item corresponding
  {
    ItemUUID       = item_uuid;
    SalesOrderUUID = so_uuid;
    ItemNo         = item_no;
    QuantityUnit   = quantity_unit;
    LocalLastChangedAt = local_last_changed_at;
  }
}`, 'Managed, draft-enabled sales order BDEF')}
${CO('note', 'About this example', `<p>The UUID keys are filled in an <code>early numbering</code> method here to show the pattern; with UUID keys you would more often write <code>field ( readonly, numbering : managed ) SalesOrderUUID;</code> and drop <code>early numbering</code>. <code>Item~validateQuantity</code> assigns a child validation to the root's Prepare. ${E('doc')}</p>`)}` },
        { id: 'header', t: 'Header options', h: `
${T(['Syntax', 'Meaning'],
  [['<code>managed | unmanaged | projection | interface | abstract</code>', 'Implementation type'],
   ['<code>implementation in class ZBP_... unique</code>', 'Behavior pool. <code>unique</code> means each operation is implemented exactly once (required in strict mode)'],
   ['<code>managed with additional save [and cleanup] [with full data] implementation in class ...</code>', 'Additional save for all entities (header variant) ' + E('doc')],
   ['<code>managed with unmanaged save [and cleanup] [with full data] ...</code>', 'Unmanaged save for all entities; no persistent table then'],
   ['<code>strict</code> / <code>strict ( 2 )</code>', 'Strict mode version'],
   ['<code>with draft;</code>', 'Draft for the whole BO (not per entity)'],
   ['<code>extensible { with determinations on modify; ... }</code>', 'Allows BDEF extensions ' + E('rel')],
   ['<code>with privileged mode disabling ...</code>', 'Defines what privileged EML access skips ' + E('rel')],
   ['<code>use draft; use side effects;</code>', 'Projection / interface: reuse base draft and side effects']])}` },
        { id: 'entity', t: 'Entity behavior characteristics', h: `
${T(['Characteristic', 'Where', 'Rule'],
  [['<code>alias Name</code>', 'Any entity', 'Name used in EML and in handler method signatures'],
   ['<code>persistent table</code>', 'Managed', 'Not allowed with unmanaged save'],
   ['<code>draft table</code>', 'Draft BOs, every entity', 'Generated via quick fix; must match the active structure plus draft admin include'],
   ['<code>lock master</code> / <code>lock dependent by _Assoc</code>', 'Every entity', 'Root must be lock master'],
   ['<code>authorization master ( global | instance | global, instance | none )</code> / <code>authorization dependent by _Assoc</code>', 'Every entity', 'Root must be authorization master'],
   ['<code>etag master Field</code> / <code>etag dependent by _Assoc</code>', 'Optional per entity', 'Optimistic concurrency per instance'],
   ['<code>total etag Field</code>', 'Root of draft BO', 'Mandatory with draft'],
   ['<code>early numbering</code> / <code>late numbering</code>', 'Entity', 'Numbering method; late numbering on parent requires it on the direct child'],
   ['<code>with additional save</code> / <code>with unmanaged save</code>', 'Entity (managed)', 'Per-entity variant of the save options'],
   ['<code>( lock, authorization, etag ) dependent by _Assoc</code>', 'Child entity', 'Short form ' + E('doc')]])}` },
        { id: 'operations', t: 'Operations and their additions', h: `
${T(['Operation', 'Syntax', 'Notes'],
  [['Create', '<code>create;</code>', 'Root only for composition children (children via cba)'],
   ['Update / delete', '<code>update; delete;</code>', ''],
   ['Create-by-association', '<code>association _Item { create; }</code>', 'Read-by-association is implicit for exposed associations'],
   ['Internal operation', '<code>internal create; internal action X;</code>', 'Only callable from the own behavior pool (IN LOCAL MODE)'],
   ['Feature control', '<code>( features : instance )</code> / <code>( features : global )</code>', 'Needs get_instance_features / get_global_features'],
   ['Precheck', '<code>( precheck )</code>', 'Handler FOR PRECHECK runs before the operation, can reject'],
   ['Authorization override', '<code>( authorization : none | update | global | instance )</code>', 'Per operation ' + E('doc')],
   ['No locking', '<code>( lock : none )</code>', 'For actions that do not change data ' + E('rel')]])}` },
        { id: 'fields', t: 'Field characteristics', h: `
${T(['Characteristic', 'Effect', 'Typical field'],
  [['<code>readonly</code>', 'Consumer cannot set it; your code can (IN LOCAL MODE)', 'Status, totals, admin fields'],
   ['<code>readonly : update</code>', 'Settable on create only', 'External key, organizational unit'],
   ['<code>mandatory</code>', 'Must have a value; checked by framework on save (managed: as error)', 'Customer'],
   ['<code>mandatory : create</code>', 'Must be supplied on create', 'Document type'],
   ['<code>features : instance</code>', 'Readonly/mandatory decided per instance in get_instance_features', 'Field editable only in status New'],
   ['<code>numbering : managed</code>', 'Framework fills a UUID on create (managed)', 'raw(16) key'],
   ['<code>notrigger [ : warn ]</code>', 'Field cannot be used as determination/validation trigger', 'Fields changed constantly'],
   ['<code>suppress</code>', 'Field removed from derived types and service', 'Technical fields ' + E('rel')]])}
${CO('warn', 'mandatory is not a validation', `<p>The framework check for <code>mandatory</code> only detects initial values. Business rules (customer exists, quantity &gt; 0) need a validation. ${E('obs')}</p>`)}` },
        { id: 'actions', t: 'Actions, functions, determine actions', h: `
${C('bdef', `
action release result [1] $self;                       // instance action returning the instance
action block parameter ZD_BlockReason result [1] $self; // abstract entity as parameter
static action massRelease parameter ZD_SoKeys;           // static: no instance key
factory action copy [1];                                // creates a new instance from an existing one
static default factory action copyTemplate [1];         // offered as default create in Fiori
function getPriceSimulation result [0..*] ZD_PriceLine; // read-only, no buffer change
internal action recalcTotal;                            // own BO only
repeatable action addNote parameter ZD_Note;            // can be executed several times per request
determine action checkCustomer { validation validateCustomer; }`, 'Action and function variants')}
<p>Details and handler signatures: ${L('actions-functions')}.</p>` },
        { id: 'side-effects', t: 'Side effects', h: `
${C('bdef', `
side effects
{
  field Quantity affects field NetAmount, field _Header.NetAmount;
  field Product affects field NetAmount, messages;
  $self affects permissions ( action release );
  action release affects field OverallStatus, permissions ( action release, action block );
  determine action checkCustomer executed on field SoldToParty affects messages;
}`, 'Side effect declarations')}
${UL(['Side effects tell the Fiori UI which data to re-read after a change. They do not execute logic.', 'Targets: fields (also via association), <code>*</code>, entity via association, permissions, messages.', 'Static actions cannot be side-effect sources. ' + E('doc'), 'Projection BDEF must say <code>use side effects;</code>.'])}` },
        { id: 'events', t: 'Business events', h: `
${C('bdef', `
define behavior for ZR_SalesOrder alias SalesOrder
...
{
  event Released parameter ZD_SoReleasedEvent;
  event Cancelled;
}`, 'Event declaration')}
${C('abap', `
METHOD save_modified.
  IF update-salesorder IS NOT INITIAL.
    RAISE ENTITY EVENT zr_salesorder~Released
      FROM VALUE #( FOR so IN update-salesorder
                    WHERE ( %control-OverallStatus = if_abap_behv=>mk-on AND OverallStatus = 'R' )
                    ( %key = so-%key  %param-ReleasedBy = cl_abap_context_info=>get_user_technical_name( ) ) ).
  ENDIF.
ENDMETHOD.`, 'Raising an event in save_modified (managed with additional save)')}
${CO('warn', 'Late save phase only', `<p><code>RAISE ENTITY EVENT</code> is only allowed in the late save phase (save, save_modified, adjust_numbers). In a managed BO the recommended place is save_modified with additional save. ${E('doc')} The <code>%control</code> check in the example works because update in save_modified flags the changed fields.</p>`)}` },
        { id: 'projection', t: 'Projection and interface BDEF', h: `
${C('bdef', `
projection implementation in class zbp_c_salesorder unique;
strict ( 2 );
use draft;
use side effects;

define behavior for ZC_SalesOrder alias SalesOrder
use etag
{
  use create ( augment );
  use update;
  use delete;

  use action release;
  use action Edit;
  use action Activate;
  use action Discard;
  use action Resume;
  use action Prepare;

  action ( authorization : none ) showHelp result [1] $self;   // projection-only action

  field ( readonly ) SalesOrganization;                         // stricter than base

  use association _Item { create; with draft; }
}`, 'Projection BDEF with augmentation and a projection action')}
${UL(['<code>augment</code> lets the projection add data to a create/update (e.g. default values for this app) in a FOR MODIFY ... AUGMENTING method.', 'Field characteristics in a projection can only make fields more restrictive.', 'Events cannot be reused in a projection BDEF; an interface BDEF can reuse them with <code>use event</code>. ' + E('doc')])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Forgetting <code>with draft;</code> on associations in a draft BO: activation error "association must be draft-enabled".', 'Naming a determination longer than 30 characters.', 'Using <code>update</code> alone as trigger for an on-save validation: it only works together with <code>create</code>. ' + E('doc'), 'Declaring <code>total etag</code> on a child: only the lock master root of a draft BO.', 'Defining draft actions on a child entity: only on the lock master.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 08 */
  HUB.page('behavior-implementation', function () {
    return {
      n: '08', title: 'Behavior Implementation', group: 'Behavior Definition & Pool',
      intro: 'The ABAP behavior pool: handler classes for the interaction phase, the single saver class for the save sequence, every method signature you will write, which statements each method may use, and a method availability matrix by implementation type.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'The matrix below answers a whole class of questions.', df: 4, dfNote: '',
      takeaways: ['The global class is empty: <code>CLASS zbp_r_salesorder DEFINITION PUBLIC ABSTRACT FINAL FOR BEHAVIOR OF zr_salesorder.</code>', 'Handler classes inherit from CL_ABAP_BEHAVIOR_HANDLER; one saver class per BO inherits from CL_ABAP_BEHAVIOR_SAVER (or _SAVER_FAILED).', 'Handler methods are typed by FOR MODIFY / READ / LOCK / DETERMINE / VALIDATE / FEATURES / AUTHORIZATION / NUMBERING / PRECHECK.', 'Never COMMIT WORK, never write to the DB in handler methods, never call EML MODIFY in validations.', 'Use READ ENTITIES ... IN LOCAL MODE inside the BO to read the buffer.'],
      concepts: ['behavior pool', 'handler class', 'saver class', 'IN LOCAL MODE', 'FOR MODIFY', 'FOR VALIDATE'],
      related: ['behavior-definition', 'managed-rap', 'unmanaged-rap', 'luw-save-sequence', 'eml', 'debugging'],
      keywords: ['cl_abap_behavior_handler', 'cl_abap_behavior_saver', 'cl_abap_behavior_saver_failed', 'FOR BEHAVIOR OF', 'get_instance_features', 'get_global_features', 'get_instance_authorizations', 'get_global_authorizations', 'FOR LOCK', 'FOR READ', 'rba', 'cba', 'FOR DETERMINE', 'FOR VALIDATE', 'FOR NUMBERING', 'earlynumbering_create', 'FOR PRECHECK', 'finalize', 'check_before_save', 'adjust_numbers', 'save', 'save_modified', 'cleanup', 'cleanup_finalize', 'map_messages'],
      sources: [['ABAP Keyword Docs: ABAP behavior pools', KD + 'ABENABAP_BEHAVIOR_POOLS.html'], ['ABAP Keyword Docs: RAP handler methods', KD + 'ABAPMETHODS_FOR_RAP_BEHV.html'], ['ABAP Keyword Docs: CL_ABAP_BEHAVIOR_SAVER', KD + 'ABENABP_CL_ABAP_BEH_SAVER.html'], ['ABAP Keyword Docs: restrictions in RAP methods', KD + 'ABAPINVALID_STMTS_IN_RAP_METHODS.html'], ['ABAP Keyword Docs: authorization (framework calls)', KD + 'ABENBDL_AUTHORIZATION.html']],
      sections: [
        { id: 'structure', t: 'Structure of a behavior pool', h: `
${D('handler-saver')}
${C('abap', `
CLASS zbp_r_salesorder DEFINITION PUBLIC ABSTRACT FINAL FOR BEHAVIOR OF zr_salesorder.
ENDCLASS.

CLASS zbp_r_salesorder IMPLEMENTATION.
ENDCLASS.`, 'Global class of the behavior pool')}
<p>All logic lives in the local types (CCIMP include): one or more handler classes <code>lhc_*</code> and exactly one saver class <code>lsc_*</code>. A BO can be split across several behavior pools with <code>implementation in class ... unique</code> per entity. ${E('doc')}</p>` },
        { id: 'handler', t: 'Handler method signatures (managed BO)', h: `
${C('abap', `
CLASS lhc_salesorder DEFINITION INHERITING FROM cl_abap_behavior_handler.
  PRIVATE SECTION.
    METHODS get_global_authorizations FOR GLOBAL AUTHORIZATION
      IMPORTING REQUEST requested_authorizations FOR SalesOrder RESULT result.
    METHODS get_instance_authorizations FOR INSTANCE AUTHORIZATION
      IMPORTING keys REQUEST requested_authorizations FOR SalesOrder RESULT result.
    METHODS get_instance_features FOR INSTANCE FEATURES
      IMPORTING keys REQUEST requested_features FOR SalesOrder RESULT result.
    METHODS earlynumbering_create FOR NUMBERING
      IMPORTING entities FOR CREATE SalesOrder.
    METHODS earlynumbering_cba_item FOR NUMBERING
      IMPORTING entities FOR CREATE SalesOrder\\_Item.
    METHODS release FOR MODIFY
      IMPORTING keys FOR ACTION SalesOrder~release RESULT result.
    METHODS block FOR MODIFY
      IMPORTING keys FOR ACTION SalesOrder~block RESULT result.
    METHODS recalctotal FOR MODIFY
      IMPORTING keys FOR ACTION SalesOrder~recalcTotal.
    METHODS copytemplate FOR MODIFY
      IMPORTING keys FOR ACTION SalesOrder~copyTemplate.
    METHODS setinitialstatus FOR DETERMINE ON MODIFY
      IMPORTING keys FOR SalesOrder~setInitialStatus.
    METHODS drawsalesorderno FOR DETERMINE ON SAVE
      IMPORTING keys FOR SalesOrder~drawSalesOrderNo.
    METHODS validatecustomer FOR VALIDATE ON SAVE
      IMPORTING keys FOR SalesOrder~validateCustomer.
    METHODS validatecurrency FOR VALIDATE ON SAVE
      IMPORTING keys FOR SalesOrder~validateCurrency.
ENDCLASS.`, 'lhc_salesorder: declarations generated from the BDEF')}
${CO('tip', 'Let ADT generate them', `<p>After activating the BDEF, the quick fix on the implementation class line creates the pool with all method declarations. Rename the methods if you like; the binding is by the FOR clause, not by name. ${E('doc')}</p>`)}` },
        { id: 'unmanaged-handler', t: 'Additional handler methods (unmanaged)', h: `
${C('abap', `
CLASS lhc_salesorder DEFINITION INHERITING FROM cl_abap_behavior_handler.
  PRIVATE SECTION.
    METHODS create FOR MODIFY
      IMPORTING entities FOR CREATE SalesOrder.
    METHODS update FOR MODIFY
      IMPORTING entities FOR UPDATE SalesOrder.
    METHODS delete FOR MODIFY
      IMPORTING keys FOR DELETE SalesOrder.
    METHODS read FOR READ
      IMPORTING keys FOR READ SalesOrder RESULT result.
    METHODS lock FOR LOCK
      IMPORTING keys FOR LOCK SalesOrder.
    METHODS rba_item FOR READ
      IMPORTING keys_rba FOR READ SalesOrder\\_Item FULL result_requested RESULT result LINK association_links.
    METHODS cba_item FOR MODIFY
      IMPORTING entities_cba FOR CREATE SalesOrder\\_Item.
ENDCLASS.`, 'CRUD, read, lock, rba and cba in an unmanaged BO')}
<p><code>FULL result_requested</code> tells you whether the consumer wants the full target data or only the links. Fill <code>association_links</code> always, <code>result</code> only when requested. ${E('doc')}</p>` },
        { id: 'saver', t: 'Saver class', h: `
${C('abap', `
CLASS lsc_zr_salesorder DEFINITION INHERITING FROM cl_abap_behavior_saver.
  PROTECTED SECTION.
    METHODS finalize          REDEFINITION.   " optional, early save phase
    METHODS check_before_save REDEFINITION.   " optional, early save phase
    METHODS adjust_numbers    REDEFINITION.   " only and mandatory with late numbering
    METHODS save              REDEFINITION.   " mandatory
    METHODS map_messages      REDEFINITION.   " optional
    METHODS cleanup           REDEFINITION.   " optional
    METHODS cleanup_finalize  REDEFINITION.   " optional
ENDCLASS.`, 'Unmanaged saver: documented method set')}
${C('abap', `
CLASS lsc_zr_salesorder DEFINITION INHERITING FROM cl_abap_behavior_saver.
  PROTECTED SECTION.
    METHODS adjust_numbers REDEFINITION.   " only with late numbering
    METHODS save_modified  REDEFINITION.   " mandatory with additional / unmanaged save
    METHODS cleanup        REDEFINITION.   " only with "... and cleanup"
ENDCLASS.`, 'Managed with additional or unmanaged save: documented method set')}
${CO('obs', 'What ADT generates', `<p>The keyword documentation lists only adjust_numbers, save_modified and cleanup for managed BOs with additional/unmanaged save. ADT's quick fix for <code>with additional save</code> also generates a <code>cleanup_finalize</code> redefinition. ${E('obs')} Keep managed business logic in determinations and validations rather than redefining finalize or check_before_save.</p>`)}` },
        { id: 'matrix', t: 'Method availability matrix', wide: true, h: `
<p>Legend: <b>Y</b> you implement it (if declared in the BDEF), <b>F</b> the framework provides it, <b>–</b> not available, <b>!</b> available with a restriction (see notes). Draft columns refer to the business logic for active instances; draft instances themselves are always handled by the framework. ${E('doc')}</p>
${T(['Method', 'Managed', 'Managed + additional save', 'Managed + unmanaged save', 'Unmanaged', 'Late numbering (any)', 'Draft managed', 'Draft unmanaged'],
  [['get_global_authorizations', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y'],
   ['get_instance_authorizations', 'y:Y', 'y:Y', 'y:Y', 'm:! (1)', 'y:Y', 'y:Y', 'y:Y'],
   ['get_global_features / get_instance_features', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y'],
   ['create / update / delete', 'n:F', 'n:F', 'n:F', 'y:Y', 'n:as type', 'n:F', 'm:Y (active)'],
   ['read / rba', 'n:F', 'n:F', 'n:F', 'y:Y', 'n:as type', 'n:F', 'm:Y (active)'],
   ['cba', 'n:F', 'n:F', 'n:F', 'y:Y', 'n:as type', 'n:F', 'm:Y (active)'],
   ['lock', 'n:F', 'n:F', 'n:F', 'y:Y', 'n:as type', 'n:F', 'm:Y (active)'],
   ['actions (non-draft)', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y'],
   ['draft actions Edit / Activate / Discard / Resume / Prepare', 'n:–', 'n:–', 'n:–', 'n:–', 'n:–', 'n:F (2)', 'n:F (2)'],
   ['determinations on modify / on save', 'y:Y', 'y:Y', 'y:Y', 'n:– (3)', 'n:as type', 'y:Y', 'y:Y'],
   ['validations on save', 'y:Y', 'y:Y', 'y:Y', 'n:– (3)', 'n:as type', 'y:Y', 'y:Y'],
   ['earlynumbering_create / _cba', 'y:Y (4)', 'y:Y (4)', 'y:Y (4)', 'n:in create', 'n:–', 'y:Y (4)', 'n:in create'],
   ['precheck', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y', 'y:Y'],
   ['finalize / check_before_save', 'n:F (5)', 'n:F (5)', 'n:F (5)', 'y:Y opt.', 'n:as type', 'n:F (5)', 'y:Y opt.'],
   ['cleanup_finalize', 'n:F', 'm:! (6)', 'm:! (6)', 'y:Y opt.', 'n:as type', 'n:F', 'y:Y opt.'],
   ['adjust_numbers', 'n:–', 'n:–', 'n:–', 'n:–', 'y:Y mandatory', 'n:–', 'n:–'],
   ['save', 'n:F', 'n:F', 'n:–', 'y:Y mandatory', 'n:as type', 'n:F', 'y:Y mandatory'],
   ['save_modified', 'n:–', 'y:Y mandatory', 'y:Y mandatory', 'n:–', 'n:as type', 'm:with add./unm. save', 'n:–'],
   ['cleanup', 'n:F', 'm:with "and cleanup"', 'm:with "and cleanup"', 'y:Y opt.', 'n:as type', 'n:F', 'y:Y opt.'],
   ['map_messages', 'n:–', 'n:–', 'n:–', 'y:Y opt.', 'n:as type', 'n:–', 'y:Y opt.']], 'matrix')}
${OL(['Unmanaged non-draft: the framework does <b>not</b> call the instance authorization method. Check authorization in each modify method. In UI scenarios the method still affects consumer hints. ' + E('doc'), 'Draft actions are provided by the managed draft provider; Edit/Activate/Discard/Resume can be given <code>with additional implementation</code>.', 'Determinations and validations are not available in unmanaged non-draft BOs. ' + E('doc'), 'Only when the BDEF says <code>early numbering</code>; with <code>numbering : managed</code> the framework draws UUIDs.', 'In managed BOs the framework runs on-save determinations during finalize and validations during check_before_save. ' + E('doc'), 'Generated by ADT, not listed in the documented managed saver syntax. ' + E('obs')])}` },
        { id: 'statement-rules', t: 'What each method may do', wide: true, h: `
<p>Extract from the keyword documentation table "Restrictions in RAP handler and saver methods". ${E('doc')}</p>
${T(['Statement / API', 'finalize', 'check_before_save', 'cleanup', 'cleanup_finalize', 'adjust_numbers', 'save / save_modified', 'map_messages'],
  [['EML MODIFY', 'y:yes', 'n:no', 'n:no', 'y:yes', 'n:no', 'n:no', 'n:no'],
   ['EML READ', 'y:yes', 'y:yes', 'y:yes', 'y:yes', 'm:managed, IN LOCAL MODE', 'm:managed, IN LOCAL MODE', 'y:yes'],
   ['RAISE ENTITY EVENT', 'n:no', 'n:no', 'n:no', 'n:no', 'y:yes', 'y:yes', 'n:no'],
   ['CONVERT KEY', 'n:no', 'n:no', 'n:no', 'n:no', 'y:yes', 'y:yes', 'n:no'],
   ['SET LOCKS', 'y:yes', 'n:no', 'n:no', 'n:no', 'n:no', 'n:no', 'n:no'],
   ['Update task FM, bgRFC', 'n:no', 'n:no', 'n:no', 'n:no', 'y:yes', 'y:yes', 'n:no'],
   ['DB modification (standard connection)', 'n:no', 'n:no', 'n:no', 'n:no', 'y:yes', 'y:yes', 'n:no'],
   ['COMMIT/ROLLBACK WORK or ENTITIES', 'n:no', 'n:no', 'n:no', 'n:no', 'n:no', 'n:no', 'n:no'],
   ['SELECT', 'y:yes', 'y:yes', 'y:yes', 'y:yes', 'y:yes', 'y:yes', 'y:yes']])}
${UL(['In handler methods, DB modifications, update-task registration, COMMIT and ROLLBACK are forbidden everywhere. EML MODIFY is allowed in create/update/delete, on-modify and on-save determinations and actions, not in validations, features, authorization or functions. ' + E('doc'), 'Breaking a rule raises a runtime error (for example BEHAVIOR_ILLEGAL_STATEMENT or ABAPINVALID_STMTS_IN_TX when the controlled SAP LUW checks are active).'])}` },
        { id: 'local-mode', t: 'IN LOCAL MODE and privileged access', h: `
${C('abap', `
METHOD setinitialstatus.
  READ ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder
      FIELDS ( OverallStatus ) WITH CORRESPONDING #( keys )
    RESULT DATA(orders).

  DELETE orders WHERE OverallStatus IS NOT INITIAL.   " idempotent: only initial ones
  CHECK orders IS NOT INITIAL.

  MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
    ENTITY SalesOrder
      UPDATE FIELDS ( OverallStatus )
      WITH VALUE #( FOR o IN orders ( %tky = o-%tky  OverallStatus = 'N' ) )
    REPORTED DATA(upd_reported).

  reported = CORRESPONDING #( DEEP upd_reported ).
ENDMETHOD.`, 'Determination writing a readonly field with IN LOCAL MODE')}
${UL(['<code>IN LOCAL MODE</code> skips authorization and feature control, so your code can set readonly fields. Only allowed for the BO you implement.', '<code>PRIVILEGED</code> is for consumers that need to bypass checks defined as privileged contexts (e.g. DCL in privileged mode). ' + E('rel')])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Using %key instead of %tky (draft breaks).', 'Clearing <code>reported</code> at method start: other methods may have filled it already.', 'Looping with READ ENTITIES per key: read all keys in one statement.', 'Two saver classes for one BO: syntax error, only one is allowed.', 'Calling COMMIT ENTITIES inside an action: dump.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 09 */
  HUB.page('managed-rap', function () {
    return {
      n: '09', title: 'Managed RAP', group: 'Behavior Definition & Pool',
      intro: 'In a managed BO the framework owns the transactional buffer, standard operations, locking, ETag checks and persistence. You add authorization, feature control, numbering, determinations, validations and actions.',
      env: [E('doc'), E('all')],
      ir: 5, irNote: 'Default implementation type for new development.', df: 2, dfNote: '',
      takeaways: ['Managed = framework buffer + framework SQL save. Your code never writes tables.', 'Admin fields with @Semantics are filled automatically.', 'Locking: framework locks the lock master instance on modify; draft uses an exclusive lock from Edit until Activate/Discard.', 'Use <code>mapping for</code> when CDS names differ from table field names.', 'Extend with additional save (change documents, events) or unmanaged save (BAPI persistence).'],
      concepts: ['managed buffer', 'mapping', 'persistent table', 'numbering:managed', 'ETag'],
      related: ['behavior-definition', 'managed-unmanaged-save', 'determinations', 'validations', 'draft', 'luw-save-sequence'],
      keywords: ['managed', 'persistent table', 'mapping for', 'numbering : managed', 'managed buffer'],
      sources: [['ABAP Keyword Docs: managed RAP BO', KD + 'ABENMANAGED_RAP_BO_GLOSRY.html'], ['ABAP Keyword Docs: BDEF mapping', KD + 'ABENBDL_TYPE_MAPPING.html'], ['ABAP Keyword Docs: save_modified', KD + 'ABAPRAP_SAVER_METH_SAVE_MODIFIED.html']],
      sections: [
        { id: 'flow', t: 'Runtime flow', h: `${D('managed-flow')}
${T(['Step', 'Who', 'Data available', 'Can modify buffer', 'Can fail'],
  [['Authorization, features', 'Your methods', 'Keys (instance), request flags', 'No', 'Yes: failed'],
   ['Lock', 'Framework', 'Keys', 'No', 'Yes: locked'],
   ['ETag check', 'Framework', 'If-Match vs etag field', 'No', 'Yes: conflict'],
   ['Create/update/delete', 'Framework', 'Entities', 'Yes', 'Yes (duplicate key, not found)'],
   ['Determinations on modify', 'Your methods', 'Keys; read buffer', 'Yes (IN LOCAL MODE)', 'Report messages'],
   ['finalize → on-save determinations', 'Framework calls yours', 'Keys of triggered instances', 'Yes', 'Yes'],
   ['check_before_save → validations', 'Framework calls yours', 'Keys of triggered instances', 'No', 'Yes: rejects whole buffer'],
   ['save', 'Framework', 'Buffer', '–', 'Must not fail']])}` },
        { id: 'example', t: 'A complete managed example', h: `
${C('abap', `
CLASS lhc_salesorder IMPLEMENTATION.

  METHOD get_instance_features.
    READ ENTITIES OF zr_salesorder IN LOCAL MODE
      ENTITY SalesOrder FIELDS ( OverallStatus ) WITH CORRESPONDING #( keys )
      RESULT DATA(orders) FAILED failed.

    result = VALUE #( FOR o IN orders
      ( %tky                 = o-%tky
        %update              = COND #( WHEN o-OverallStatus = 'R' THEN if_abap_behv=>fc-o-disabled ELSE if_abap_behv=>fc-o-enabled )
        %delete              = COND #( WHEN o-OverallStatus = 'R' THEN if_abap_behv=>fc-o-disabled ELSE if_abap_behv=>fc-o-enabled )
        %action-release      = COND #( WHEN o-OverallStatus = 'N' THEN if_abap_behv=>fc-o-enabled  ELSE if_abap_behv=>fc-o-disabled )
        %action-block        = COND #( WHEN o-OverallStatus = 'B' THEN if_abap_behv=>fc-o-disabled ELSE if_abap_behv=>fc-o-enabled )
        %assoc-_Item         = COND #( WHEN o-OverallStatus = 'R' THEN if_abap_behv=>fc-o-disabled ELSE if_abap_behv=>fc-o-enabled ) ) ).
  ENDMETHOD.

  METHOD release.
    MODIFY ENTITIES OF zr_salesorder IN LOCAL MODE
      ENTITY SalesOrder
        UPDATE FIELDS ( OverallStatus )
        WITH VALUE #( FOR k IN keys ( %tky = k-%tky  OverallStatus = 'R' ) )
      FAILED failed REPORTED reported.

    READ ENTITIES OF zr_salesorder IN LOCAL MODE
      ENTITY SalesOrder ALL FIELDS WITH CORRESPONDING #( keys )
      RESULT DATA(orders).

    result = VALUE #( FOR o IN orders ( %tky = o-%tky  %param = o ) ).
  ENDMETHOD.

  METHOD validatecustomer.
    READ ENTITIES OF zr_salesorder IN LOCAL MODE
      ENTITY SalesOrder FIELDS ( SoldToParty ) WITH CORRESPONDING #( keys )
      RESULT DATA(orders).

    IF orders IS NOT INITIAL.
      SELECT FROM I_Customer FIELDS Customer
        FOR ALL ENTRIES IN @orders WHERE Customer = @orders-SoldToParty
        INTO TABLE @DATA(customers).
    ENDIF.

    LOOP AT orders INTO DATA(o).
      APPEND VALUE #( %tky = o-%tky  %state_area = 'VAL_CUSTOMER' ) TO reported-salesorder.  " clear old state message
      IF o-SoldToParty IS INITIAL OR NOT line_exists( customers[ Customer = o-SoldToParty ] ).
        APPEND VALUE #( %tky = o-%tky ) TO failed-salesorder.
        APPEND VALUE #( %tky        = o-%tky
                        %state_area = 'VAL_CUSTOMER'
                        %msg        = new_message_with_text( severity = if_abap_behv_message=>severity-error
                                                             text     = |Customer { o-SoldToParty } does not exist| )
                        %element-SoldToParty = if_abap_behv=>mk-on ) TO reported-salesorder.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.

ENDCLASS.`, 'Feature control, action and validation in a managed BO')}
${CO('warn', 'FOR ALL ENTRIES with an empty table', `<p>The <code>IF orders IS NOT INITIAL</code> guard is not style: an empty FOR ALL ENTRIES table selects every customer. ${E('doc')}</p>`)}` },
        { id: 'mapping', t: 'Mapping CDS names to table fields', h: `
${C('bdef', `
mapping for zso_head corresponding
{
  SalesOrderUUID = so_uuid;
  SoldToParty    = sold_to_party;
}`, 'mapping for ... corresponding')}
<p><code>corresponding</code> maps fields with identical names automatically; list only the differences. Without a mapping the managed save cannot match CDS element names (CamelCase) to table fields (snake_case). ${E('doc')}</p>` },
        { id: 'locking', t: 'Locking and ETag', h: `
${UL(['The lock master instance is locked when a modifying operation reaches it; dependents lock their master. Locks are released at the end of the request (non-draft) or kept as exclusive draft lock until Activate/Discard (draft).', 'ETag: the client sends If-Match with the value of the etag master field; the framework compares it with the current value and rejects with conflict (HTTP 412) if it differs.', 'Managed updates the etag field automatically when it is annotated localInstanceLastChangedAt.'])}` },
        { id: 'debug', t: 'Debugging managed BOs', h: `
${UL(['The framework CRUD has no code of yours: set breakpoints in determinations, validations, features and actions.', 'To see the buffer, put a breakpoint in any of your methods and READ ENTITIES IN LOCAL MODE in the debugger variable view, or step into the EML statement with system debugging off.', 'Wrong value persisted? Check the <code>mapping</code> first, then determinations that run on save.'])}
<p>Full manual: ${L('debugging')}.</p>` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Writing to zso_head with UPDATE in an action: forbidden in the interaction phase, and bypasses the buffer.', 'Missing mapping → fields saved empty.', 'Using numbering:managed on a non-raw(16) key.', 'Expecting determinations in a fixed order.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 10 */
  HUB.page('unmanaged-rap', function () {
    return {
      n: '10', title: 'Unmanaged RAP', group: 'Behavior Definition & Pool',
      intro: 'In an unmanaged BO you implement the transactional buffer, all standard operations, locking and every saver method. It fits existing applications that already have a buffer and save logic.',
      env: [E('doc'), E('all')],
      ir: 4, irNote: 'Brownfield projects ask this a lot.', df: 4, dfNote: 'You own buffer consistency.',
      takeaways: ['You write create, update, delete, read, lock, rba, cba and the saver.', 'Keep the buffer in a static class so all handler and saver methods share it; reset it in cleanup and cleanup_finalize.', 'No determinations or validations in unmanaged non-draft BOs: put checks in check_before_save or the modify methods.', 'Instance authorization is not called by the framework in unmanaged non-draft BOs.', 'With draft, the framework handles draft instances; your code runs for active instances only.'],
      concepts: ['transactional buffer', 'lock method', 'ENQUEUE', 'cleanup', 'legacy API'],
      related: ['behavior-implementation', 'managed-unmanaged-save', 'luw-save-sequence', 'numbering', 'debugging'],
      keywords: ['unmanaged', 'buffer class', 'FOR LOCK', 'ENQUEUE', 'cleanup', 'cleanup_finalize', 'save'],
      sources: [['ABAP Keyword Docs: unmanaged RAP BO', KD + 'ABENUNMANAGED_RAP_BO_GLOSRY.html'], ['ABAP Keyword Docs: Example saver class (unmanaged)', KD + 'ABENABP_SAVER_CLASS_ABEXA.html'], ['ABAP Keyword Docs: with draft (unmanaged example)', KD + 'ABENBDL_WITH_DRAFT.html']],
      sections: [
        { id: 'flow', t: 'Runtime flow', h: D('unmanaged-flow') },
        { id: 'bdef', t: 'Unmanaged BDEF', h: `
${C('bdef', `
unmanaged implementation in class zbp_r_legacyorder unique;
strict ( 2 );

define behavior for ZR_LegacyOrder alias Order
lock master
authorization master ( global )
etag master LastChangedAt
{
  create;
  update;
  delete;
  field ( readonly ) OrderId, LastChangedAt;
  association _Item { create; }
  action cancel result [1] $self;
}

define behavior for ZR_LegacyOrderItem alias Item
lock dependent by _Order
authorization dependent by _Order
{
  update;
  delete;
  field ( readonly ) OrderId, ItemNo;
  association _Order;
}`, 'Unmanaged BDEF')}
<p>No <code>persistent table</code>, no <code>mapping</code>: you decide how data reaches the database. ${E('doc')}</p>` },
        { id: 'buffer', t: 'Buffer class pattern', h: `
${C('abap', `
CLASS lcl_buffer DEFINITION FINAL CREATE PRIVATE.
  PUBLIC SECTION.
    TYPES: BEGIN OF ty_order,
             data   TYPE zlegacy_order,
             cid    TYPE abp_behv_cid,
             change TYPE c LENGTH 1,      " C create, U update, D delete
           END OF ty_order,
           tt_order TYPE SORTED TABLE OF ty_order WITH UNIQUE KEY data-order_id.
    CLASS-DATA orders TYPE tt_order.
    CLASS-METHODS reset.
ENDCLASS.

CLASS lcl_buffer IMPLEMENTATION.
  METHOD reset.
    CLEAR orders.
  ENDMETHOD.
ENDCLASS.`, 'A minimal static buffer in the CCIMP include')}
${CO('obs', 'Prefer the existing buffer', `<p>If the legacy application already buffers (many document APIs have CREATE/CHANGE/CHECK/SAVE function modules), call it instead of building a second buffer. Double buffering is the most common source of inconsistent unmanaged BOs. ${E('obs')}</p>`)}` },
        { id: 'create-update', t: 'create, update, read, lock', h: `
${C('abap', `
METHOD create.
  LOOP AT entities INTO DATA(e).
    " numbering: early, own logic (here: next number from a number range)
    TRY.
        cl_numberrange_runtime=>number_get( EXPORTING nr_range_nr = '01' object = 'ZLEGORD'
                                            IMPORTING number = DATA(nr) ).
      CATCH cx_number_ranges INTO DATA(nr_error).
        APPEND VALUE #( %cid = e-%cid ) TO failed-order.
        APPEND VALUE #( %cid = e-%cid  %msg = new_message_with_text( text = nr_error->get_text( ) ) ) TO reported-order.
        CONTINUE.
    ENDTRY.
    DATA(order_id) = CONV zlegacy_order-order_id( nr+10 ).
    INSERT VALUE #( data = VALUE #( order_id = order_id customer = e-Customer last_changed_at = utclong_current( ) )
                    cid  = e-%cid  change = 'C' ) INTO TABLE lcl_buffer=>orders.
    APPEND VALUE #( %cid = e-%cid  OrderId = order_id ) TO mapped-order.
  ENDLOOP.
ENDMETHOD.

METHOD update.
  LOOP AT entities INTO DATA(e).
    ASSIGN lcl_buffer=>orders[ data-order_id = e-OrderId ] TO FIELD-SYMBOL(<b>).
    IF sy-subrc <> 0.
      SELECT SINGLE * FROM zlegacy_order WHERE order_id = @e-OrderId INTO @DATA(db).
      IF sy-subrc <> 0.
        APPEND VALUE #( %tky = e-%tky  %fail-cause = if_abap_behv=>cause-not_found ) TO failed-order.
        CONTINUE.
      ENDIF.
      INSERT VALUE #( data = db change = 'U' ) INTO TABLE lcl_buffer=>orders ASSIGNING <b>.
    ENDIF.
    IF e-%control-Customer = if_abap_behv=>mk-on.
      <b>-data-customer = e-Customer.
    ENDIF.
    <b>-data-last_changed_at = utclong_current( ).
    IF <b>-change <> 'C'.
      <b>-change = 'U'.
    ENDIF.
  ENDLOOP.
ENDMETHOD.

METHOD lock.
  LOOP AT keys INTO DATA(k).
    CALL FUNCTION 'ENQUEUE_EZLEGORD'
      EXPORTING order_id = k-OrderId
      EXCEPTIONS foreign_lock = 1 system_failure = 2 OTHERS = 3.
    IF sy-subrc <> 0.
      APPEND VALUE #( %tky = k-%tky  %fail-cause = if_abap_behv=>cause-locked ) TO failed-order.
      APPEND VALUE #( %tky = k-%tky  %msg = new_message_with_text( text = |Order { k-OrderId } is locked by { sy-msgv1 }| ) ) TO reported-order.
    ENDIF.
  ENDLOOP.
ENDMETHOD.`, 'Unmanaged handler methods (classic ABAP; on BTP use released lock APIs)')}
${CO('warn', 'Environment', `<p>ENQUEUE function modules and the SELECT on a custom table are fine on-premise. In ABAP Cloud, use a lock object with the released API <code>cl_abap_lock_object_factory</code> and released number range APIs. ${E('rel')} CL_NUMBERRANGE_RUNTIME is released (Level A). ${E('doc', 'Checked: Cloudification Repository')}</p>`)}
${CO('note', 'utclong_current( )', `<p>The example stores a UTCLONG timestamp. If the table field is a packed timestamp, use <code>GET TIME STAMP FIELD</code> instead. Match the type of your ETag field. ${E('rec')}</p>`)}` },
        { id: 'saver', t: 'Saver implementation', h: `
${C('abap', `
CLASS lsc_zr_legacyorder IMPLEMENTATION.

  METHOD check_before_save.
    LOOP AT lcl_buffer=>orders INTO DATA(b) WHERE change <> 'D'.
      IF b-data-customer IS INITIAL.
        APPEND VALUE #( OrderId = b-data-order_id ) TO failed-order.
        APPEND VALUE #( OrderId = b-data-order_id
                        %msg = new_message_with_text( text = |Order { b-data-order_id }: customer missing| ) ) TO reported-order.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.

  METHOD save.
    DATA ins TYPE STANDARD TABLE OF zlegacy_order.
    DATA upd TYPE STANDARD TABLE OF zlegacy_order.
    DATA del TYPE STANDARD TABLE OF zlegacy_order.
    LOOP AT lcl_buffer=>orders INTO DATA(b).
      CASE b-change.
        WHEN 'C'. APPEND b-data TO ins.
        WHEN 'U'. APPEND b-data TO upd.
        WHEN 'D'. APPEND b-data TO del.
      ENDCASE.
    ENDLOOP.
    INSERT zlegacy_order FROM TABLE @ins.
    UPDATE zlegacy_order FROM TABLE @upd.
    DELETE zlegacy_order FROM TABLE @del.
    " no COMMIT WORK: the RAP framework commits
  ENDMETHOD.

  METHOD cleanup.
    lcl_buffer=>reset( ).
  ENDMETHOD.

  METHOD cleanup_finalize.
    " early save phase failed: undo what finalize changed; here nothing was derived
  ENDMETHOD.

ENDCLASS.`, 'Saver with checks, persistence and cleanup')}
${CO('fix', 'cleanup_finalize is not cleanup', `<p>A preliminary note claimed cleanup_finalize "runs after every save". It runs only when finalize or check_before_save report failures, before control returns to the interaction phase. cleanup runs at the end of every save sequence and after ROLLBACK ENTITIES. ${E('doc')}</p>`)}` },
        { id: 'auth', t: 'Authorization in unmanaged BOs', h: `
${CO('bad', 'Instance authorization is not called', `<p>In unmanaged non-draft BOs the framework does not call the method FOR INSTANCE AUTHORIZATION. If instance checks matter, implement them inside update, delete, cba and actions. The method still influences UI consumer hints. ${E('doc')}</p>`)}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Not resetting the buffer in cleanup → data of the previous request leaks into the next one in the same session (EML loops, tests).', 'Filling mapped with the wrong key in create → follow-up cba with %cid_ref fails.', 'Calling the legacy SAVE FM with COMMIT inside → dump in the controlled SAP LUW.', 'Expecting validations to run.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 11 */
  HUB.page('managed-unmanaged-save', function () {
    return {
      n: '11', title: 'Managed with Unmanaged Save', group: 'Behavior Definition & Pool',
      intro: 'Keep the managed buffer, locking, determinations and validations, and replace only the persistence with your own save_modified, typically a BAPI or a released API. Also covers the related additional save and CL_ABAP_BEHAVIOR_SAVER_FAILED.',
      env: [E('doc'), E('all')],
      ir: 4, irNote: 'Common in S/4 extension projects.', df: 4, dfNote: '',
      takeaways: ['<code>with unmanaged save</code> replaces the SQL save; <code>with additional save</code> keeps it and adds yours.', 'With unmanaged save there is no persistent table, but there can be a draft table.', 'save_modified receives create/update/delete with keys and changed fields, or all fields with <code>with full data</code>.', 'A BAPI that can fail in save needs CL_ABAP_BEHAVIOR_SAVER_FAILED; with late numbering call it in adjust_numbers.', 'Fields not changed and not requested via full data must not be evaluated in save_modified.'],
      concepts: ['save_modified', 'with full data', 'CL_ABAP_BEHAVIOR_SAVER_FAILED', 'BAPI in save'],
      related: ['managed-rap', 'unmanaged-rap', 'luw-save-sequence', 'numbering', 'real-world-scenarios'],
      keywords: ['with unmanaged save', 'with additional save', 'save_modified', 'with full data', 'and cleanup', 'REQUEST FOR CHANGE', 'REQUEST FOR DELETE', 'cl_abap_behavior_saver_failed'],
      sources: [['ABAP Keyword Docs: additional and unmanaged save', KD + 'ABENBDL_SAVING.html'], ['ABAP Keyword Docs: save_modified', KD + 'ABAPRAP_SAVER_METH_SAVE_MODIFIED.html'], ['ABAP Keyword Docs: CL_ABAP_BEHAVIOR_SAVER_FAILED', KD + 'ABENABP_CL_ABAP_BEH_SAVER_FAILED.html'], ['ABAP Keyword Docs: example managed with unmanaged save', KD + 'ABENRAP_MANAGED_UNM_SAVE_ABEXA.html']],
      sections: [
        { id: 'flow', t: 'Runtime flow', h: D('mus-flow') },
        { id: 'bdef', t: 'BDEF variants', h: `
${C('bdef', `
managed with unmanaged save implementation in class zbp_r_bankchange unique;
strict ( 2 );

define behavior for ZR_BankChangeRequest alias Request
lock master
authorization master ( instance )
etag master LocalLastChangedAt
{
  create;
  update;
  delete;
  field ( readonly, numbering : managed ) RequestUUID;
  validation validateIban on save { create; field Iban; }
  determination setStatus on modify { create; }
}`, 'Header variant: unmanaged save for all entities')}
${C('bdef', `
managed implementation in class zbp_r_salesorder unique;
strict ( 2 );

define behavior for ZR_SalesOrder alias SalesOrder
persistent table zso_head
with additional save with full data
lock master
authorization master ( instance )
{
  create; update; delete;
}`, 'Entity variant: additional save with full data')}` },
        { id: 'save-modified', t: 'save_modified implementation', h: `
${C('abap', `
CLASS lsc_zr_bankchange IMPLEMENTATION.

  METHOD save_modified.
    " create-request / update-request / delete-request: TYPE REQUEST FOR CHANGE / DELETE
    LOOP AT create-request INTO DATA(c).
      INSERT zbank_chg_req FROM @( VALUE #( request_uuid = c-RequestUUID
                                            supplier     = c-Supplier
                                            iban         = c-Iban
                                            status       = c-Status ) ).
    ENDLOOP.

    LOOP AT update-request INTO DATA(u).
      " only fields flagged in %control were changed; without "with full data" others are not reliable
      IF u-%control-Status = if_abap_behv=>mk-on.
        UPDATE zbank_chg_req SET status = @u-Status WHERE request_uuid = @u-RequestUUID.
      ENDIF.
      IF u-%control-Iban = if_abap_behv=>mk-on.
        UPDATE zbank_chg_req SET iban = @u-Iban WHERE request_uuid = @u-RequestUUID.
      ENDIF.
    ENDLOOP.

    LOOP AT delete-request INTO DATA(d).
      DELETE FROM zbank_chg_req WHERE request_uuid = @d-RequestUUID.
    ENDLOOP.
  ENDMETHOD.

ENDCLASS.`, 'save_modified with %control evaluation')}
${CO('note', 'Why a custom table and not a persistent table?', `<p>Here the table is written by your own code, so it is not declared as <code>persistent table</code>. The same pattern applies when the target is a BAPI: replace the SQL with the BAPI call. Field names follow the CDS aliases of the entity. ${E('doc')}</p>`)}` },
        { id: 'bapi', t: 'Calling a BAPI in the save', h: `
${C('abap', `
CLASS lsc_zr_journalreq DEFINITION INHERITING FROM cl_abap_behavior_saver_failed.
  PROTECTED SECTION.
    METHODS save_modified REDEFINITION.
ENDCLASS.

CLASS lsc_zr_journalreq IMPLEMENTATION.
  METHOD save_modified.
    LOOP AT create-journalrequest INTO DATA(c).
      DATA(ok) = zcl_journal_poster=>post( c ).          " wraps the BAPI, no COMMIT inside
      IF ok = abap_false.
        APPEND VALUE #( %key = c-%key ) TO failed-journalrequest.
        APPEND VALUE #( %key = c-%key
                        %msg = new_message_with_text( text = 'Posting rejected by the accounting interface' ) )
          TO reported-journalrequest.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.
ENDCLASS.`, 'Saver inheriting from CL_ABAP_BEHAVIOR_SAVER_FAILED')}
${UL(['With CL_ABAP_BEHAVIOR_SAVER_FAILED, adjust_numbers, save and save_modified get a <code>failed</code> parameter. COMMIT ENTITIES then returns sy-subrc 8 and the consumer must call ROLLBACK ENTITIES; otherwise CX_SADL_DUMP_APPL_MODEL_ERROR is raised. ' + E('doc'), 'Use it only when the persistence API can fail and cannot be checked earlier (for example a BAPI without a test mode). Prefer a simulation/test run in check_before_save or a validation.', 'With late numbering, the document number usually comes from the BAPI: call it in adjust_numbers and return the number in mapped. ' + E('doc'), 'The BAPI must not commit and must not open dialogs. Wrap BAPI_TRANSACTION_COMMIT out: the framework commits.'])}
${CO('warn', 'Released APIs in ABAP Cloud', `<p>BAPIs are not released for ABAP Cloud. On S/4HANA Cloud and in tier-1 code use the released RAP BO interfaces (e.g. the <code>I_..TP</code> interfaces) via EML instead. Check release status with the Cloudification Repository. ${E('rel')}</p>`)}` },
        { id: 'compare', t: 'Additional save vs unmanaged save vs unmanaged', h: `
${T(['', 'Managed + additional save', 'Managed + unmanaged save', 'Unmanaged'],
  [['Framework buffer', 'Yes', 'Yes', 'No'],
   ['Framework SQL save', 'Yes, then yours', 'No', 'No'],
   ['persistent table', 'Required', 'Not allowed', 'Not used'],
   ['Determinations / validations', 'Yes', 'Yes', 'Only with draft'],
   ['Your saver methods', 'save_modified (+cleanup)', 'save_modified (+cleanup)', 'save + optional ones'],
   ['Typical use', 'Change documents, events, app log', 'BAPI / legacy persistence', 'Legacy app with own buffer']])}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Reading unchanged fields in save_modified without <code>with full data</code>: their values are not reliable. ' + E('doc'), 'Calling BAPI_TRANSACTION_COMMIT: forbidden.', 'Trying to define <code>persistent table</code> together with unmanaged save: syntax error.', 'Implementing <code>save</code> instead of <code>save_modified</code>: not available in managed BOs.'])}` }
      ]
    };
  });
})();
