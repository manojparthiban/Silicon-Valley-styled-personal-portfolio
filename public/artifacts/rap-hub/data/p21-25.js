/* Pages 21-25: metadata extensions, service definition, service binding, OData V2 vs V4, Fiori Elements. */
(function () {
  var KD = HUBSRC.KD;
  var RAPDG = HUBSRC.RAPDG;

  /* Scenario Q&A renderer: [question, answer html, lang|null, code|null, alternative, mistake] */
  function SQ(list) {
    return list.map(function (s, i) {
      return '<details class="sq"><summary><span class="sqn">Q' + (i + 1) + '</span>' + s[0] + '</summary><div class="sqb">' +
        '<h5>Answer</h5><p>' + s[1] + '</p>' +
        (s[3] ? C(s[2], s[3], 'MDE scenario: ' + s[0].replace(/<[^>]+>/g, '')) : '') +
        '<h5>Alternative</h5><p>' + s[4] + '</p>' +
        '<h5>Common mistake</h5><p>' + s[5] + '</p></div></details>';
    }).join('');
  }

  /* ------------------------------------------------------------------ 21 */
  HUB.page('metadata-extensions', function () {
    return {
      n: '21', title: 'Metadata Extensions', group: 'Service & UI',
      intro: 'Metadata extensions (DDLX) keep UI and consumption annotations out of the data model. This page covers how layers and inheritance are evaluated, the 18 @UI annotations that shape a Fiori Elements app, illustrated layouts, and 33 scenario Q&As.',
      env: [E('doc'), E('all')],
      ir: 4, irNote: 'Frequently asked as "why is my field not showing".', df: 2, dfNote: '',
      takeaways: ['The annotated entity needs <code>@Metadata.allowExtensions: true</code>.', 'Evaluation per annotation: CUSTOMER > PARTNER > INDUSTRY > LOCALIZATION > CORE, then the entity\'s own and inherited annotations.', 'Several MDEs in one layer: the first one found wins, in an undefined but stable order. Avoid it.', 'An MDE can only add annotations that are not evaluated at activation (no @AbapCatalog, no @AccessControl).', 'Report ABAP_DOCU_MDE_ANNOS lists every annotation allowed in an MDE.'],
      concepts: ['@Metadata.layer', '@Metadata.allowExtensions', '@UI.lineItem', '@UI.facet', '@UI.headerInfo', '@Metadata.ignorePropagatedAnnotations'],
      related: ['projection-views', 'fiori-elements', 'service-definition', 'cds-architecture', 'common-mistakes'],
      keywords: ['metadata extension', 'DDLX', 'annotate entity', '@Metadata.layer', '#CORE', '#CUSTOMER', '@UI.lineItem', '@UI.selectionField', '@UI.facet', '@UI.identification', '@UI.fieldGroup', '@UI.headerInfo', '@UI.dataPoint', '@UI.chart', '@UI.hidden', '@UI.textArrangement', '@UI.presentationVariant', '@UI.selectionVariant', '@UI.multiLineText', '@UI.masked', '@UI.placeholder', 'criticality', 'importance', '#FOR_ACTION', 'valueHelpDefinition'],
      sources: [['ABAP Keyword Docs: CDS metadata extensions', KD + 'ABENCDS_META_DATA_EXTENSIONS.html'], ['ABAP Keyword Docs: evaluation of metadata extensions', KD + 'ABENCDS_META_DATA_EXTENSION_EVAL.html'], ['ABAP Keyword Docs: ANNOTATE ENTITY', KD + 'ABENCDS_F1_ANNOTATE_VIEW.html'], ['ABAP Keyword Docs: @Metadata.layer', KD + 'ABENCDS_F1_METADATA_EXT_ANNOS.html'], ['RAP Development Guide: UI annotations', RAPDG, 'Section "Develop UI Specifics"'], ['SAP Fiori Elements feature showcase (RAP)', 'https://github.com/SAP-samples/abap-platform-fiori-feature-showcase']],
      sections: [
        { id: 'layers', t: 'Layers and evaluation order', h: `${D('mde-layers')}
${OL(['Annotations in metadata extensions are evaluated first, by layer: CUSTOMER, then PARTNER, INDUSTRY, LOCALIZATION, CORE. An annotation found in a higher layer is not searched for in lower layers. ' + E('doc'), 'Then the entity\'s own annotations (DDL source) and inherited annotations that have no MDE entry are added. ' + E('doc'), 'For inherited annotations, the metadata extensions of the source entity are evaluated first, in the same hierarchy. ' + E('doc')])}
${CO('note', 'What "per annotation" means in practice', `<p>The override works per annotation on each element. A CUSTOMER MDE that sets <code>@UI.lineItem</code> on <code>NetAmount</code> replaces the CORE <code>@UI.lineItem</code> of <code>NetAmount</code> only; all other elements keep their CORE lineItem. ${E('obs', 'Observation: derived from the evaluation rule')}</p>`)}
${C('cds', `
@Metadata.layer: #CORE
@UI.headerInfo: { typeName: 'Sales Order', typeNamePlural: 'Sales Orders',
                  title: { type: #STANDARD, value: 'SalesOrder' },
                  description: { value: 'SoldToPartyName' } }
@UI.presentationVariant: [{ sortOrder: [{ by: 'CreatedAt', direction: #DESC }],
                            visualizations: [{ type: #AS_LINEITEM }] }]
annotate entity ZC_SalesOrder with
{
  @UI.facet: [
    { id: 'Header',  purpose: #HEADER,   type: #DATAPOINT_REFERENCE, targetQualifier: 'Amount', position: 10 },
    { id: 'General', purpose: #STANDARD, type: #COLLECTION, label: 'General Information', position: 10 },
    { id: 'Basic',   parentId: 'General', type: #FIELDGROUP_REFERENCE, targetQualifier: 'Basic', label: 'Basic Data', position: 10 },
    { id: 'Items',   purpose: #STANDARD, type: #LINEITEM_REFERENCE, targetElement: '_Item', label: 'Items', position: 20 } ]
  @UI.hidden: true
  SalesOrderUUID;

  @UI.lineItem:       [{ position: 10, importance: #HIGH }]
  @UI.selectionField: [{ position: 10 }]
  @UI.fieldGroup:     [{ qualifier: 'Basic', position: 10 }]
  SalesOrder;

  @UI.lineItem:       [{ position: 20, importance: #HIGH }]
  @UI.selectionField: [{ position: 20 }]
  @UI.fieldGroup:     [{ qualifier: 'Basic', position: 20 }]
  @UI.textArrangement: #TEXT_FIRST
  SoldToParty;

  @UI.lineItem:  [{ position: 30, importance: #MEDIUM }]
  @UI.dataPoint: { qualifier: 'Amount', title: 'Net Amount' }
  NetAmount;

  @UI.lineItem: [{ position: 40, criticality: 'StatusCriticality', importance: #HIGH },
                 { type: #FOR_ACTION, dataAction: 'release', label: 'Release' }]
  @UI.identification: [{ type: #FOR_ACTION, dataAction: 'release', label: 'Release', position: 10 }]
  @UI.selectionField: [{ position: 30 }]
  OverallStatus;

  @UI.hidden: true
  StatusCriticality;
}`, 'Complete MDE for a list report and object page')}
${UL(['The annotated view (usually the C_ projection) needs <code>@Metadata.allowExtensions: true</code> in its DDL source. ' + E('doc'), 'Entity annotations go before <code>annotate entity</code>; element annotations go inside the braces, one element per statement, ending with a semicolon.', 'Annotations needed for activation (<code>@AbapCatalog</code>, <code>@AccessControl</code>) cannot be put in an MDE. ' + E('doc'), 'You can switch MDEs on and off with the Switch Framework. ' + E('doc')])}` },
        { id: 'ui18', t: 'The 18 @UI annotations that matter', wide: true, h: `
${T(['#', 'Annotation', 'Scope', 'Fiori Elements effect', 'Key properties'],
  [['1', '<code>@UI.headerInfo</code>', 'Entity', 'Object page title/subtitle; list table title (plural)', 'typeName, typeNamePlural, title.value, description.value, imageUrl'],
   ['2', '<code>@UI.lineItem</code>', 'Element', 'Columns of the list report table and of item tables', 'position, label, importance, criticality, type, qualifier'],
   ['3', '<code>@UI.selectionField</code>', 'Element', 'Filter fields shown in the filter bar by default', 'position'],
   ['4', '<code>@UI.facet</code>', 'Element (any one)', 'Object page sections, subsections and header facets', 'id, purpose, type, targetQualifier, targetElement, parentId, position, label'],
   ['5', '<code>@UI.identification</code>', 'Element', 'Default form on the object page; header/footer actions', 'position, label, type #FOR_ACTION'],
   ['6', '<code>@UI.fieldGroup</code>', 'Element', 'Named form groups referenced by facets', 'qualifier, position, label'],
   ['7', '<code>@UI.dataPoint</code>', 'Element', 'KPI tiles in the header, progress bars, ratings', 'qualifier, title, criticality, targetValue, visualization'],
   ['8', '<code>@UI.chart</code>', 'Entity', 'Charts in an object page section (via #CHART_REFERENCE)', 'qualifier, chartType, dimensions, measures'],
   ['9', '<code>@UI.hidden</code>', 'Element', 'Field never shown; still part of the OData entity', 'true/false'],
   ['10', '<code>@UI.textArrangement</code>', 'Element', 'How ID and text are combined', '#TEXT_FIRST, #TEXT_LAST, #TEXT_ONLY, #TEXT_SEPARATE'],
   ['11', '<code>@UI.presentationVariant</code>', 'Entity', 'Default sort, grouping, visualization of the table', 'sortOrder, groupBy, visualizations, qualifier'],
   ['12', '<code>@UI.selectionVariant</code>', 'Entity', 'Predefined filter sets, used for multiple table views (manifest config)', 'qualifier, text, filter'],
   ['13', '<code>@UI.multiLineText</code>', 'Element', 'Text area instead of an input field', 'true'],
   ['14', '<code>@UI.masked</code>', 'Element', 'Input shown as dots (not a security feature)', 'true'],
   ['15', '<code>@UI.placeholder</code>', 'Element', 'Placeholder text in empty inputs', 'string'],
   ['16', '<code>type: #FOR_ACTION</code> (lineItem / identification)', 'Element', 'Action button in table toolbar or object page header', 'dataAction, label, invocationGrouping'],
   ['17', '<code>criticality</code> (lineItem / dataPoint)', 'Element', 'Semantic colour and icon: 0 neutral, 1 negative, 2 critical, 3 positive', 'element name holding the value; criticalityRepresentation'],
   ['18', '<code>importance</code> (lineItem / fieldGroup)', 'Element', 'Which columns stay visible on small screens', '#HIGH, #MEDIUM, #LOW']])}
${CO('note', 'Annotations close to @UI that you need alongside', `<p><code>@Consumption.valueHelpDefinition</code> (value help), <code>@ObjectModel.text.element</code> (text for an ID), <code>@Consumption.semanticObject</code> (navigation), <code>@Search.searchable</code> / <code>@Search.defaultSearchElement</code> (search field), <code>@EndUserText.label</code> (labels). Whether a given annotation is allowed in an MDE is listed by report ABAP_DOCU_MDE_ANNOS. ${E('doc')}</p>`)}` },
        { id: 'mock-lr', t: 'Illustration: what the annotations produce', h: `
<div class="mock"><div class="mcap">List report built from @UI.selectionField, @UI.lineItem, criticality, #FOR_ACTION and headerInfo.typeNamePlural</div><div class="mb">
<div class="mrow"><span class="mf"><i>Sales Order</i>&nbsp;</span><span class="mf"><i>Sold-To Party</i>&nbsp;</span><span class="mf"><i>Overall Status</i>&nbsp;</span><span class="mbtn">Go</span></div>
<div class="mrow"><b>Sales Orders (3)</b><span style="flex:1"></span><span class="mbtn">Create</span><span class="mbtn off">Release</span><span class="mbtn">Delete</span></div>
<table><thead><tr><th>Sales Order</th><th>Sold-To Party</th><th>Net Amount</th><th>Overall Status</th></tr></thead><tbody>
<tr><td>4500001</td><td>Ocean Retail (100001)</td><td>12,400.00 EUR</td><td class="crit3">Released</td></tr>
<tr><td>4500002</td><td>Alpine Foods (100002)</td><td>860.00 EUR</td><td class="crit2">New</td></tr>
<tr><td>4500003</td><td>Delta Parts (100007)</td><td>3,150.00 EUR</td><td class="crit1">Blocked</td></tr></tbody></table>
<div class="mrow" style="color:var(--muted);font-size:12px">"Release" is greyed out until a row is selected and feature control enables it.</div></div></div>
<div class="mock"><div class="mcap">Object page built from @UI.headerInfo, header #DATAPOINT_REFERENCE, #COLLECTION, #FIELDGROUP_REFERENCE and #LINEITEM_REFERENCE</div><div class="mb">
<div class="mrow"><b style="font-size:16px">4500002</b><span style="color:var(--muted)">Alpine Foods</span><span style="flex:1"></span><span class="mbtn">Edit</span><span class="mbtn">Release</span></div>
<div class="mrow"><span class="mf"><i>Net Amount</i>860.00 EUR</span></div>
<div class="mrow"><span class="mtab">General Information</span><span>Items</span></div>
<div class="mrow"><span class="mf"><i>Sales Order</i>4500002</span><span class="mf"><i>Sold-To Party</i>Alpine Foods (100002)</span></div>
<table><thead><tr><th>Item</th><th>Product</th><th>Quantity</th></tr></thead><tbody><tr><td>10</td><td>Coffee beans 1 kg</td><td>40 PC</td></tr></tbody></table></div></div>` },
        { id: 'scenarios', t: 'Scenario Q&A (33)', wide: true, h: SQ([
          ['A field is in @UI.lineItem but not in the table.', 'Check in this order. Is the element in the projection view exposed by the service? Does the annotated entity have <code>@Metadata.allowExtensions: true</code>? Does a higher-layer MDE override <code>@UI.lineItem</code> for that element? Is <code>@UI.hidden</code> set on it? Is the column hidden by a saved table variant? If <code>importance</code> is low and the screen is small, the column may be hidden on purpose.', 'cds', "@Metadata.allowExtensions: true\ndefine root view entity ZC_SalesOrder provider contract transactional_query as projection on ZR_SalesOrder { ... }", 'Put the annotation in the DDL source of the projection while you test. If it shows up, the MDE is not being evaluated.', 'Editing the MDE of the interface view while the projection has its own MDE with the same annotation, which wins.'],
          ['Show a field in the filter bar.', 'Add <code>@UI.selectionField: [{ position: n }]</code>. Positions sort the fields; gaps are fine.', 'cds', "@UI.selectionField: [{ position: 40 }]\nCreatedAt;", 'Users can still add any filterable field through "Adapt Filters".', 'Expecting a filter for a field that is not exposed or carries <code>@Consumption.filter.hidden: true</code>.'],
          ['Make a filter mandatory.', 'Use <code>@Consumption.filter.mandatory: true</code> on the element. Fiori marks the filter as required and does not load data until it is filled. If activation of the MDE rejects it, put it into the projection DDL and check ABAP_DOCU_MDE_ANNOS.', 'cds', "@UI.selectionField: [{ position: 5 }]\n@Consumption.filter.mandatory: true\nCompanyCode;", 'For large tables, combine it with a default filter value (<code>@Consumption.filter.defaultValue</code>) so the first load is selective.', 'Making many filters mandatory, which forces users to fill fields they do not care about.'],
          ['Show the customer name instead of the number.', 'Define the text in the data model with <code>@ObjectModel.text.element: [\'SoldToPartyName\']</code> on the ID (or a text association). Then choose the layout in the MDE with <code>@UI.textArrangement</code>.', 'cds', "// projection view\n@ObjectModel.text.element: ['SoldToPartyName']\nSoldToParty,\n_Customer.CustomerName as SoldToPartyName,\n\n// MDE\n@UI.textArrangement: #TEXT_FIRST\nSoldToParty;", '<code>#TEXT_ONLY</code> hides the number completely; <code>#TEXT_SEPARATE</code> shows two columns.', 'Putting <code>@UI.textArrangement</code> on the text field instead of on the ID field.'],
          ['Add a value help for the customer.', 'Use <code>@Consumption.valueHelpDefinition</code> pointing to a value help entity, and expose that entity in the service definition. I_Customer is released for ABAP Cloud ' + E('doc', 'Checked: Cloudification Repository') + '; on-premise, check its release state before using it.', 'cds', "@Consumption.valueHelpDefinition: [{ entity: { name: 'I_Customer', element: 'Customer' } }]\nSoldToParty;\n\n// service definition\nexpose I_Customer as Customer;", 'Build your own value help view with only the fields users need, with <code>@Search.searchable</code>.', 'Not exposing the value help entity; the input then has no value help or returns an error.'],
          ['Filter the value help by another field (dependent value help).', 'Use <code>additionalBinding</code> with <code>usage: #FILTER</code> to pass the local field as a filter. <code>#RESULT</code> copies a value back, and <code>#FILTER_AND_RESULT</code> does both.', 'cds', "@Consumption.valueHelpDefinition: [{ entity: { name: 'ZI_ProductPlantVH', element: 'Product' },\n  additionalBinding: [{ localElement: 'Plant', element: 'Plant', usage: #FILTER }] }]\nProduct;", 'Use a value help view with parameters, bound with <code>additionalBinding.localParameter</code>.', 'Binding the wrong direction: <code>localElement</code> is in your view, <code>element</code> is in the value help view.'],
          ['Group fields into sections on the object page.', 'Use one <code>#COLLECTION</code> facet as the section and <code>#FIELDGROUP_REFERENCE</code> child facets (with <code>parentId</code>) as subsections. Each field group has a qualifier.', 'cds', "@UI.facet: [{ id: 'Gen', type: #COLLECTION, label: 'General', position: 10 },\n            { id: 'Org', parentId: 'Gen', type: #FIELDGROUP_REFERENCE, targetQualifier: 'Org', label: 'Organization', position: 10 },\n            { id: 'Pri', parentId: 'Gen', type: #FIELDGROUP_REFERENCE, targetQualifier: 'Price', label: 'Pricing', position: 20 }]", 'Use <code>#IDENTIFICATION_REFERENCE</code> for one simple form without qualifiers.', 'A <code>targetQualifier</code> that matches no <code>@UI.fieldGroup</code> qualifier: the section renders empty.'],
          ['Show the items table on the object page.', 'Add a <code>#LINEITEM_REFERENCE</code> facet with <code>targetElement</code> set to the composition name exposed in the projection. The item entity needs its own <code>@UI.lineItem</code> annotations in its own MDE.', 'cds', "{ id: 'Items', purpose: #STANDARD, type: #LINEITEM_REFERENCE, targetElement: '_Item', label: 'Items', position: 20 }", 'To show a second table for the same association, use a qualified lineItem and <code>targetQualifier</code>.', 'Using the interface association name when the projection renamed or redirected it, or forgetting <code>redirected to composition child</code>.'],
          ['Put status and amount into the object page header.', 'Define <code>@UI.dataPoint</code> with a qualifier on each element. Then reference each one with a header facet: <code>purpose: #HEADER, type: #DATAPOINT_REFERENCE</code>.', 'cds', "@UI.facet: [{ id: 'HdrAmt', purpose: #HEADER, type: #DATAPOINT_REFERENCE, targetQualifier: 'Amount', position: 10 }]\n...\n@UI.dataPoint: { qualifier: 'Amount', title: 'Net Amount' }\nNetAmount;", 'A header <code>#FIELDGROUP_REFERENCE</code> shows several fields as one block.', 'Leaving out <code>purpose: #HEADER</code>, so the data point becomes a body section instead.'],
          ['Colour the status column.', 'Calculate a criticality element (0 neutral, 1 negative, 2 critical, 3 positive) in the projection, then reference it by name in <code>criticality</code>.', 'cds', "// projection\ncase OverallStatus when 'R' then 3 when 'N' then 2 when 'B' then 1 else 0 end as StatusCriticality,\n// MDE\n@UI.lineItem: [{ position: 40, criticality: 'StatusCriticality' }]\nOverallStatus;", 'For logic that SQL cannot express, use a virtual element (<code>@ObjectModel.virtualElementCalculatedBy</code>). Virtual elements cannot be filtered or sorted.', 'Putting the colour logic in a determination and persisting it. It is presentation logic and belongs in the view.'],
          ['Add an action button to the list report.', 'Add <code>{ type: #FOR_ACTION, dataAction: \'release\', label: \'Release\' }</code> to <code>@UI.lineItem</code> on any element. On the object page, use <code>@UI.identification</code> with the same type. The action must be defined and exposed in the projection BDEF (<code>use action release;</code>).', 'cds', "@UI.lineItem: [{ position: 40 }, { type: #FOR_ACTION, dataAction: 'release', label: 'Release' }]\n@UI.identification: [{ type: #FOR_ACTION, dataAction: 'release', label: 'Release' }]\nOverallStatus;", 'Static actions do not need a selected row. Factory actions create a new instance.', 'A <code>dataAction</code> that differs from the action name in the projection (it is case-sensitive in the metadata).'],
          ['The action button is always enabled, even for released orders.', 'Annotations do not decide whether a button is enabled. Use <code>action ( features : instance ) release</code> and return <code>fc-o-disabled</code> in get_instance_features. Fiori reads the operation control from the metadata and from the instance data.', null, null, 'Add a side effect <code>action release affects permissions ( action release )</code> so the button state refreshes after the action.', 'Trying to hide the button with <code>@UI.hidden</code>. That hides fields, not actions.'],
          ['Show a field on the list but not on the object page.', 'Annotate the element with <code>@UI.lineItem</code> only, and leave it out of <code>@UI.identification</code> and the field groups. Placement is decided per annotation.', null, null, 'Use separate qualified field groups for each section.', 'Using <code>@UI.hidden</code>, which hides the field everywhere.'],
          ['Hide the technical UUID key.', 'Set <code>@UI.hidden: true</code> on the UUID, and give the BO a readable semantic key with <code>@ObjectModel.semanticKey: [\'SalesOrder\']</code> on the projection. Fiori uses the semantic key for the draft indicator and the object page title link.', 'cds', "@ObjectModel.semanticKey: ['SalesOrder']\ndefine root view entity ZC_SalesOrder ...", 'For pure display apps, consider a non-UUID key.', 'Hiding the UUID without a semantic key, so the draft indicator ("Draft", "Unsaved changes") is missing in the list.'],
          ['Sort the list by creation date, newest first.', 'Use the entity-level <code>@UI.presentationVariant</code> with <code>sortOrder</code> and <code>visualizations: [{ type: #AS_LINEITEM }]</code>.', 'cds', "@UI.presentationVariant: [{ sortOrder: [{ by: 'CreatedAt', direction: #DESC }], visualizations: [{ type: #AS_LINEITEM }] }]\nannotate entity ZC_SalesOrder with { ... }", 'Users can save their own sort in a variant.', 'Putting the presentationVariant on an element instead of before <code>annotate entity</code>.'],
          ['Show tabs for "Open" and "Released" in the list report.', 'Define qualified <code>@UI.selectionVariant</code> entries (for example qualifier \'Open\' with filter \'OverallStatus EQ N\'), then configure multiple views in the app manifest that refer to these qualifiers. The tabs come from the manifest; the annotation only defines the filter. ' + E('obs'), 'cds', "@UI.selectionVariant: [{ qualifier: 'Open', text: 'Open', filter: 'OverallStatus EQ N' },\n                       { qualifier: 'Released', text: 'Released', filter: 'OverallStatus EQ R' }]", 'A simple segmented filter: make OverallStatus a selection field with a value help.', 'Expecting tabs from the annotation alone without the manifest configuration.'],
          ['Add a chart section to the object page.', 'Define an entity-level <code>@UI.chart</code> with a qualifier, dimensions and measures on the item entity. Reference it with a <code>#CHART_REFERENCE</code> facet. Charts need aggregatable measures, for example <code>@Aggregation.default: #SUM</code> on the measure. ' + E('obs'), 'cds', "@UI.chart: [{ qualifier: 'ByProduct', chartType: #COLUMN, dimensions: ['Product'], measures: ['NetAmount'] }]\nannotate entity ZC_SalesOrderItem with { ... }", 'Use an analytical list page or an analytical query for heavy analytics.', 'Charting a transactional entity without aggregation annotations: the chart stays empty or errors.'],
          ['A long note field shows as one-line input.', 'Set <code>@UI.multiLineText: true</code>.', 'cds', "@UI.multiLineText: true\n@UI.fieldGroup: [{ qualifier: 'Notes', position: 10 }]\nInternalNote;", 'Put long texts in their own facet so the main form stays compact.', 'Forgetting that the database length still limits the text.'],
          ['Mask a sensitive field in the UI.', '<code>@UI.masked: true</code> shows the input as dots. This is display only: the value is still in the OData payload. Protect sensitive data with DCL or by not exposing the field.', 'cds', "@UI.masked: true\nBankAccountNumber;", 'Expose only the last digits in a calculated field.', 'Treating <code>@UI.masked</code> as a security control.'],
          ['Add a hint text in an empty field.', '<code>@UI.placeholder: \'e.g. 4500000123\'</code>.', 'cds', "@UI.placeholder: 'e.g. 4500000123'\nPurchaseOrderByCustomer;", 'Use <code>@EndUserText.quickInfo</code> for a tooltip.', 'Using the placeholder as the field label. It disappears once the user types.'],
          ['Too many columns on a phone.', 'Set <code>importance: #HIGH</code> on the columns that must stay. Responsive tables hide #LOW and #MEDIUM columns first on small screens.', 'cds', "@UI.lineItem: [{ position: 50, importance: #LOW }]\nCreatedBy;", 'Fewer default columns, with the rest available through table personalization.', 'Giving every column #HIGH, which removes the benefit.'],
          ['Use a different label in the list and in the form.', 'Set <code>label</code> in each annotation (<code>@UI.lineItem</code> label vs <code>@UI.fieldGroup</code> label). Without these, <code>@EndUserText.label</code> or the data element text is used.', 'cds', "@UI.lineItem:   [{ position: 10, label: 'Order' }]\n@UI.fieldGroup: [{ qualifier: 'Basic', position: 10, label: 'Sales Order Number' }]\nSalesOrder;", 'Set one label everywhere with <code>@EndUserText.label</code> in the projection.', 'Hard-coding labels in many places, which makes translation harder.'],
          ['A partner wants to change SAP\'s or a vendor\'s columns without changing the original MDE.', 'Create a new MDE for the same entity in the <code>#PARTNER</code> or <code>#CUSTOMER</code> layer and annotate only the elements to change. Higher layers win per annotation. In ABAP Cloud this is possible only for entities that are released for extension. ' + E('rel'), 'cds', "@Metadata.layer: #CUSTOMER\nannotate entity ZC_SalesOrder with\n{\n  @UI.lineItem: [{ position: 15, importance: #HIGH }]\n  PurchaseOrderByCustomer;\n}", 'Key users can also adapt the UI with UI adaptation at runtime, without any MDE.', 'Copying the whole CORE MDE into the CUSTOMER layer. Every later SAP change to CORE is then hidden.'],
          ['Two MDEs in the same layer for one entity.', 'Allowed, but if both set the same annotation, the first one found wins, in an undefined but stable order. ' + E('doc') + ' Keep one MDE per layer per entity.', null, null, 'Split by entity (root MDE, item MDE), not by topic.', 'Splitting one entity into "list MDE" and "object page MDE" in the same layer.'],
          ['The MDE was changed but the app still shows the old layout.', 'MDEs are activated on their own (no mass activation of the view). The browser and the Gateway cache the metadata. Hard-reload the app. If the change still does not show, clean up the service metadata cache: /IWFND/CACHE_CLEANUP for V2, or the cache function in /IWFND/V4_ADMIN for V4. ' + E('obs'), null, null, 'Test in the service binding preview first: it loads fresh metadata.', 'Re-activating the view and the service binding again and again instead of clearing the cache.'],
          ['Title and subtitle of the object page.', 'Set <code>@UI.headerInfo.title</code> and <code>description</code> with element names; <code>typeName</code> labels the object type.', 'cds', "@UI.headerInfo: { typeName: 'Sales Order', typeNamePlural: 'Sales Orders',\n  title: { type: #STANDARD, value: 'SalesOrder' }, description: { value: 'SoldToPartyName' } }", 'Use <code>imageUrl</code> for an avatar.', 'Using a field that is empty during create; the new draft then shows only typeName.'],
          ['Navigate from the customer field to another app.', 'Annotate the field with <code>@Consumption.semanticObject: \'Customer\'</code>. Fiori Launchpad then offers the targets the user is allowed to use. For a button, use <code>type: #FOR_INTENT_BASED_NAVIGATION</code> with <code>semanticObjectAction</code>. ' + E('obs'), 'cds', "@Consumption.semanticObject: 'Customer'\nSoldToParty;", 'Use <code>type: #WITH_URL</code> for an external link.', 'Testing in the binding preview, which has no launchpad, so there are no navigation targets.'],
          ['Show a hyperlink to a document.', 'Use <code>@UI.lineItem: [{ type: #WITH_URL, url: \'DocumentUrl\' }]</code>, where DocumentUrl is an element holding the URL.', 'cds', "@UI.lineItem: [{ position: 60, type: #WITH_URL, url: 'DocumentUrl', label: 'Document' }]\nDocumentName;", 'Use an attachment reuse service for real files.', 'Building URLs with user-entered data without validating them.'],
          ['Show a progress bar for the delivery percentage.', 'Use <code>@UI.dataPoint</code> with <code>visualization: #PROGRESS</code> and <code>targetValue</code>, then reference it from a lineItem with <code>type: #AS_DATAPOINT</code>.', 'cds', "@UI.dataPoint: { qualifier: 'Delivered', visualization: #PROGRESS, targetValue: 100, criticality: 'DeliveryCriticality' }\n@UI.lineItem: [{ position: 70, type: #AS_DATAPOINT, valueQualifier: 'Delivered' }]\nDeliveredPercent;", 'Show the plain number with a criticality colour.', 'Forgetting <code>targetValue</code>, so the bar has no scale.'],
          ['Show a star rating.', 'Use <code>@UI.dataPoint</code> with <code>visualization: #RATING</code> and <code>targetValue: 5</code>.', 'cds', "@UI.dataPoint: { qualifier: 'Rating', visualization: #RATING, targetValue: 5 }\nSupplierRating;", 'Use a criticality-coloured number.', 'Rating values outside 0..targetValue.'],
          ['My @UI annotation in the projection DDL is ignored.', 'An MDE annotation for the same element and annotation takes priority over the DDL source. ' + E('doc') + ' Search the MDEs of the entity (ADT: Open with > metadata extensions, or the where-used list).', null, null, 'Keep all @UI annotations in MDEs, so there is only one place to look.', 'Mixing @UI annotations between the DDL and the MDE.'],
          ['Annotations from the interface view leak into the app.', 'Annotations are inherited from the projected entity, including that entity\'s MDEs. ' + E('doc') + ' Set <code>@Metadata.ignorePropagatedAnnotations: true</code> in the projection to stop element annotation propagation, and annotate only what the app needs.', 'cds', "@Metadata.ignorePropagatedAnnotations: true\n@Metadata.allowExtensions: true\ndefine root view entity ZC_SalesOrder ...", 'Keep @UI annotations out of interface (R_/I_) views completely.', 'Setting it without re-adding the labels and texts the app still needs.'],
          ['Add a search field to the list report.', 'Set <code>@Search.searchable: true</code> on the projection entity and <code>@Search.defaultSearchElement: true</code> on the fields to search. Keep the number of searched fields small; each one becomes a CONTAINS-style predicate.', 'cds', "@Search.searchable: true\ndefine root view entity ZC_SalesOrder ... {\n  @Search.defaultSearchElement: true\n  SalesOrder,\n  @Search.defaultSearchElement: true\n  @Search.fuzzinessThreshold: 0.8\n  SoldToPartyName, ... }", 'Use specific filter fields instead of free search on large tables.', 'Marking long text fields as search elements on million-row tables.']
        ]) },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Forgetting <code>@Metadata.allowExtensions: true</code> in the annotated entity.', 'An MDE on the interface view while the service exposes the projection, then wondering about precedence. Annotate the exposed entity.', 'Positions with duplicates: the order is then not defined. Use steps of 10.', 'Entity annotations (headerInfo, presentationVariant, chart) placed on elements.', 'Treating @UI.hidden or @UI.masked as security.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 22 */
  HUB.page('service-definition', function () {
    return {
      n: '22', title: 'Service Definition', group: 'Service & UI',
      intro: 'A service definition (SRVD) chooses which projection views form the service scope and gives them external names. It is independent of the protocol: the binding decides OData V2, V4, UI or Web API.',
      env: [E('doc'), E('all')],
      ir: 3, irNote: '', df: 1, dfNote: '',
      takeaways: ['<code>define service X { expose Entity as Alias; }</code>: expose the projection, its children, value help and text entities.', 'Aliases become the entity set names in OData.', 'An optional provider contract (ODATA_V4_UI, ODATA_V2_UI, ODATA_V4_WEBAPI, ODATA_V2_WEBAPI, INA, SQL) turns on stricter checks and must match the binding.', 'One service definition can be bound several times (UI V4 and Web API V4).', 'Associations to entities that are not exposed are not navigable.'],
      concepts: ['define service', 'expose', 'provider contracts', 'service scope'],
      related: ['service-binding', 'projection-views', 'odata-v2-v4', 'metadata-extensions'],
      keywords: ['define service', 'expose', 'as', 'provider contracts', 'odata_v4_ui', 'odata_v4_webapi', 'odata_v2_ui', 'ina', 'sql', 'SRVD'],
      sources: [['ABAP Keyword Docs: DEFINE SERVICE', KD + 'ABENSRVD_DEFINE_SERVICE.html'], ['ABAP Keyword Docs: provider contracts', KD + 'ABENSRVD_PROVIDER_CONTRACT.html'], ['RAP Development Guide: Business Service Definition', RAPDG]],
      sections: [
        { id: 'stack', t: 'From CDS to endpoint', h: D('service-stack') },
        { id: 'syntax', t: 'Syntax', h: `
${C('cds', `
@EndUserText.label: 'Sales Order - UI'
define service ZUI_SALESORDER
  provider contracts odata_v4_ui
{
  expose ZC_SalesOrder     as SalesOrder;
  expose ZC_SalesOrderItem as SalesOrderItem;
  expose I_Customer        as Customer;      " value help
  expose I_Currency        as Currency;      " value help
}`, 'Service definition with provider contract')}
${UL(['The provider contract is optional; exactly one can be given. It can be changed after activation as long as the binding is not affected, and it must match the binding type. ' + E('doc') + ' ' + E('rel'), 'A provider contract is a prerequisite for releasing a service definition under C0 (extend). ' + E('doc'), 'Expose the whole composition tree (root and children); for a child exposed without its root, the transactional operations fail.'])}` },
        { id: 'design', t: 'Design rules', h: `
${T(['Question', 'Recommendation'],
  [['One service for UI and API?', 'No. Separate SRVDs: UI services carry UI annotations and draft; API services need stable names and no UI noise.'],
   ['Which entities to expose?', 'The BO projection tree, value help views, and text views referenced by associations. Nothing else.'],
   ['Alias naming', 'Singular business names (SalesOrder, SalesOrderItem). The alias is the public contract; changing it breaks consumers.'],
   ['Many apps on one BO', 'One projection + SRVD per app. They share the BO and its behavior.']])} ${E('rec')}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Exposing interface (R_) views directly: no projection behavior, no UI-specific restriction. Use the C_ projection.', 'Forgetting the value help entity in the scope.', 'Renaming an alias in a published Web API.', 'A provider contract that does not match the binding type: activation error. ' + E('doc')])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 23 */
  HUB.page('service-binding', function () {
    return {
      n: '23', title: 'Service Binding', group: 'Service & UI',
      intro: 'A service binding (SRVB) binds a service definition to a protocol and a scenario: OData V2 or V4, UI or Web API, InA or SQL. Publishing it creates the endpoint. Covers binding types, URLs, publishing, preview, versioning and the cloud communication setup.',
      env: [E('doc'), E('op'), E('btp'), E('rel', 'Binding types and publishing steps differ by release')],
      ir: 3, irNote: '', df: 2, dfNote: '',
      takeaways: ['Binding type = protocol + scenario: OData V4 UI, OData V4 Web API, OData V2 UI, OData V2 Web API, InA UI, SQL Web API.', 'UI bindings include UI annotations and a Fiori Elements preview; Web API bindings are for machine use.', 'Publish creates the ICF/Gateway registration; until then there is no endpoint.', 'Service versions (0001, 0002) let you change a service compatibly.', 'Cloud: external access requires a communication scenario, arrangement and user.'],
      concepts: ['service binding', 'OData V4 UI', 'Web API', 'publish', 'service version', 'communication scenario'],
      related: ['service-definition', 'odata-v2-v4', 'fiori-elements', 'debugging'],
      keywords: ['service binding', 'SRVB', 'OData V4 - UI', 'OData V4 - Web API', 'OData V2 - UI', 'publish', 'preview', '/sap/opu/odata4', 'srvd_a2x', '/IWFND/V4_ADMIN', 'communication scenario'],
      sources: [['ABAP Keyword Docs: service binding (glossary)', KD + 'ABENSERVICE_BINDING_GLOSRY.html'], ['RAP Development Guide: Service Binding', 'https://help.sap.com/docs/ABAP_Cloud/f055b8bf582d4f34b91da667bc1fcce6/b58a3c27df4e406f9335d4b346f6be04?version=sap_cross_product_abap'], ['RAP Development Guide', RAPDG]],
      sections: [
        { id: 'types', t: 'Binding types', h: `
${T(['Type', 'Consumer', 'UI annotations', 'Draft', 'Typical use'],
  [['OData V4 - UI', 'Fiori Elements V4 / UI5', 'y:yes', 'y:yes', 'New transactional apps'],
   ['OData V2 - UI', 'Fiori Elements V2 / UI5', 'y:yes', 'y:yes', 'Existing V2 apps, analytical V2 apps'],
   ['OData V4 - Web API', 'Other systems, scripts', 'n:no', 'n:no (active only)', 'APIs, integration'],
   ['OData V2 - Web API', 'Older consumers', 'n:no', 'n:no', 'Legacy integration'],
   ['InA - UI', 'Analytical clients', 'n:—', 'n:—', 'Analytical queries'],
   ['SQL - Web API', 'ODBC clients', 'n:—', 'n:—', 'SQL services ' + E('rel')]])}
${CO('note', 'Draft over Web API', `<p>Web API bindings expose the active data only; draft is a UI concept. ${E('obs')} Design the BO so the API works without draft actions.</p>`)}` },
        { id: 'urls', t: 'Endpoint URLs', h: `
${C('http', `
# OData V4 UI binding ZUI_SALESORDER_O4 on service definition ZUI_SALESORDER, version 0001
GET /sap/opu/odata4/sap/zui_salesorder_o4/srvd/sap/zui_salesorder/0001/$metadata

# OData V4 Web API binding (note srvd_a2x)
GET /sap/opu/odata4/sap/zapi_salesorder_o4/srvd_a2x/sap/zapi_salesorder/0001/SalesOrder?$top=50

# OData V2 binding
GET /sap/opu/odata/sap/ZUI_SALESORDER_O2/$metadata`, 'URL patterns (copy the exact URL from the binding editor)')}
<p>The binding editor shows the service URL after publishing; always copy it from there. ${E('obs')}</p>` },
        { id: 'publish', t: 'Publishing and preview', h: `
${OL(['Create the binding in ADT (New > Business Services > Service Binding), choose the type and the service definition.', 'Activate, then press Publish (local service endpoint). On-premise releases with V4 may need service group publishing in /IWFND/V4_ADMIN if Publish is not available. ' + E('rel'), 'Select an entity set and press Preview: a Fiori Elements app is generated on the fly from the metadata.', 'For a deployed app, create a Fiori Elements project (BAS or VS Code) on the published service.'])}
${CO('warn', 'Preview is not the app', `<p>The preview has no launchpad, no manifest settings and no extensions. Behavior that depends on the manifest (multiple views, variant management settings, navigation targets) only shows in the real app. ${E('obs')}</p>`)}` },
        { id: 'versions', t: 'Service versions', h: `
${UL(['A binding can carry several service versions, each with its own service definition, e.g. 0001 and 0002.', 'Add a version for incompatible changes to a Web API; keep the old version until consumers move.', 'Compatible changes (new optional field, new entity) can stay in the same version.'])} ${E('rec')}` },
        { id: 'cloud', t: 'Cloud: making a Web API reachable', h: `
${OL(['Create a communication scenario (ADT) and add the service binding as an inbound service.', 'Publish the scenario.', 'In the Fiori launchpad, create a communication system and user, and a communication arrangement for the scenario.', 'Call the endpoint with that user. Business users cannot call Web APIs directly.'])} ${E('btp')} ${E('pub')}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Binding exists but is not published: 404 / "No service found".', 'Using the UI binding for integration: UI annotations, draft and frequent changes break consumers.', 'Changing the service definition behind a released Web API version.', 'Testing with a user that lacks the IAM app or business catalog (cloud) / the role for the service (on-premise).'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 24 */
  HUB.page('odata-v2-v4', function () {
    return {
      n: '24', title: 'OData V2 vs V4', group: 'Service & UI',
      intro: 'What changes between V2 and V4 for a RAP service: payloads, query options, batch, actions, draft, and above all paging. Includes the unmanaged query paging API and how the stack behaves at 5k, 10k, 100k and 500k records.',
      env: [E('doc'), E('all'), E('rel', 'Default page sizes are not documented as fixed values')],
      ir: 4, irNote: 'Paging questions are common for senior roles.', df: 3, dfNote: '',
      takeaways: ['V4 is the default for new RAP UI services; V2 for existing V2 apps and some analytical scenarios.', 'Client paging: $top/$skip in both versions; count: $inlinecount=allpages (V2) vs $count=true (V4).', 'Server-driven paging: __next (V2) vs @odata.nextLink (V4), both with a $skiptoken.', 'Unmanaged query: you must apply paging yourself with get_paging( )->get_offset( ) / get_page_size( ).', 'No fixed maximum page size is documented for V4; do not rely on a number.'],
      concepts: ['$top', '$skip', '$count', '$skiptoken', '@odata.nextLink', '__next', 'IF_RAP_QUERY_PAGING', '$batch'],
      related: ['service-binding', 'performance', 'fiori-elements', 'advanced-concepts', 'debugging'],
      keywords: ['OData V2', 'OData V4', '$top', '$skip', '$count', '$inlinecount', '$skiptoken', '@odata.nextLink', '__next', 'server-driven paging', 'IF_RAP_QUERY_PAGING', 'get_page_size', 'get_offset', 'page_size_unlimited', 'IF_RAP_QUERY_PROVIDER', 'unmanaged query', '$batch', '$apply', '$expand'],
      sources: [['SAP Help: Implementing Paging in an Unmanaged Query', 'https://help.sap.com/docs/ABAP_Cloud/f055b8bf582d4f34b91da667bc1fcce6/33497472ad294918b8a0184d9d8369bd.html?version=sap_cross_product_abap', 'Data and count retrieval; related paging topic'], ['ABAP Keyword Docs: RAP query engine', KD + 'ABENRAP_QUERY_ENGINE_GLOSRY.html'], ['OASIS OData V4.01 Protocol: server-driven paging', 'https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html'], ['OData V2 URI conventions', 'https://www.odata.org/documentation/odata-version-2-0/uri-conventions/']],
      sections: [
        { id: 'diff', t: 'Differences that matter', wide: true, h: `
${T(['Topic', 'OData V2', 'OData V4'],
  [['Payload', 'JSON with <code>d</code> / <code>results</code> wrapper; Edm.DateTime as <code>/Date(..)/</code>', 'Plain JSON with <code>value</code>; ISO dates; <code>@odata.*</code> control info'],
   ['Count', '<code>$inlinecount=allpages</code> → <code>__count</code>; <code>/$count</code>', '<code>$count=true</code> → <code>@odata.count</code>; <code>/$count</code>'],
   ['Next page link', '<code>__next</code>', '<code>@odata.nextLink</code>'],
   ['Expand', '<code>$expand=to_Item</code>', '<code>$expand=_Item($select=..;$filter=..;$top=..)</code> with nested options'],
   ['Aggregation', 'Analytical annotations (sap:aggregation-role)', '<code>$apply</code> (groupby, aggregate)'],
   ['Actions', 'Function imports (POST)', 'Bound/unbound actions (POST) and functions (GET)'],
   ['Draft', 'Function imports for draft actions', 'Bound actions: <code>…/SalesOrder(…)/com.sap.gateway.srvd.zui_salesorder.v0001.Activate</code>'],
   ['Batch', 'multipart/mixed changesets', 'multipart/mixed or JSON batch; change sets'],
   ['ETag', 'If-Match', 'If-Match; <code>@odata.etag</code> in payload'],
   ['Fiori Elements', 'V2 floorplans (mature, smart controls)', 'V4 floorplans (flexible programming model, newest features)']])}` },
        { id: 'paging', t: 'Paging: client and server', h: `${D('paging')}
${C('http', `
# Client-driven paging (both versions)
GET .../SalesOrder?$top=30&$skip=60&$count=true            (V4)
GET .../SalesOrderSet?$top=30&$skip=60&$inlinecount=allpages (V2)

# Server-driven paging: the response is shortened and contains a link
V4: "@odata.nextLink": "SalesOrder?$skiptoken=..."
V2: "__next": "https://.../SalesOrderSet?$skiptoken=..."`, 'Paging in V2 and V4')}
${UL(['Fiori Elements requests data in chunks with $skip/$top and $count; it never asks for "all rows" in a list report. ' + E('obs'), 'For an unmanaged query called without $top, the framework applies a default paging and returns a next link with a skiptoken. ' + E('doc', 'SAP Help: Implementing an Unmanaged Query') + ' The size of this default is not documented as a fixed number.', 'Consumers of a Web API must follow the next link until it is missing. Never assume the first response is complete.'])}` },
        { id: 'unmanaged', t: 'Paging in an unmanaged query', h: `
${C('abap', `
CLASS zcl_q_openitems DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_rap_query_provider.
ENDCLASS.

CLASS zcl_q_openitems IMPLEMENTATION.
  METHOD if_rap_query_provider~select.
    DATA(paging) = io_request->get_paging( ).
    DATA(top)    = paging->get_page_size( ).
    DATA(skip)   = paging->get_offset( ).
    IF top = if_rap_query_paging=>page_size_unlimited.
      top = 0.                                          " UP TO 0 ROWS = no limit
    ENDIF.

    DATA(where) = io_request->get_filter( )->get_as_sql_string( ).
    DATA(order) = concat_lines_of( table = VALUE string_table(
                    FOR s IN io_request->get_sort_elements( )
                    ( |{ s-element_name }{ COND #( WHEN s-descending = abap_true THEN \` DESCENDING\` ) }| ) ) sep = \`, \` ).
    IF order IS INITIAL.
      order = \`DOCUMENTNO\`.                            " OFFSET needs ORDER BY
    ENDIF.

    IF io_request->is_data_requested( ).
      SELECT FROM zopen_items
        FIELDS documentno, companycode, amount, currency
        WHERE (where)
        ORDER BY (order)
        INTO CORRESPONDING FIELDS OF TABLE @DATA(rows)
        UP TO @top ROWS OFFSET @skip.
      io_response->set_data( rows ).
    ENDIF.

    IF io_request->is_total_numb_of_rec_requested( ).
      SELECT COUNT( * ) FROM zopen_items WHERE (where) INTO @DATA(cnt).
      io_response->set_total_number_of_records( cnt ).
    ENDIF.
  ENDMETHOD.
ENDCLASS.`, 'IF_RAP_QUERY_PROVIDER with paging, filter, sort and count')}
${CO('warn', 'Things the framework expects', `<p>Apply the paging, filter and sort the request contains. Calculate the count only when it is requested. Return only the requested elements if possible (<code>get_requested_elements( )</code>). The framework checks that you retrieved paging and sorting when the request contained them; an unhandled request leads to an exception. ${E('obs', 'Observation: check behavior in your release')}</p>`)}
${CO('bad', 'Element names in dynamic SQL', `<p>Sort and filter strings use the CDS element names. If your custom entity element names differ from the database columns, map them before building the dynamic SQL. Never concatenate user values into the WHERE clause yourself: <code>get_as_sql_string( )</code> produces escaped literals. ${E('rec')}</p>`)}` },
        { id: 'volumes', t: 'What happens at 5k, 10k, 100k, 500k records', wide: true, h: `
${T(['Rows in the result', 'UI load', '$count', 'Deep scrolling', 'Recommendation'],
  [['5,000', 'Chunked; fast', 'Cheap', 'Fine', 'Nothing special; indexes on filter fields'],
   ['10,000', 'Chunked; fast', 'Cheap', 'Large $skip costs more on each page', 'Default sort on an indexed column'],
   ['100,000', 'First page fine if sorted on an index', 'COUNT on the full filter each time; noticeable on complex views', 'Users rarely scroll this far; offset reads get slower', 'Selective default filters, mandatory filter on large BOs, avoid sorting on calculated fields'],
   ['500,000', 'Unfiltered initial load is a risk: sort + count over the whole view', 'Can dominate the response time', 'Not a real use case', 'Mandatory filters, no initial load, search on few fields, analytical app for totals, export via background job']])}
${E('rec')} ${E('obs', 'Observation: behaviour depends on view complexity, HANA plan and indexes, not on the row number alone')}
${CO('note', 'Measure instead of guessing', `<p>Use the SQL trace (ST05) and SQL Monitor to see the generated SELECT with OFFSET and the separate COUNT. See ${L('performance')} and ${L('debugging')}.</p>`)}` },
        { id: 'batch', t: '$batch and change sets', h: `
${UL(['Fiori Elements V4 sends almost everything in $batch. In the network tab, open the batch body to see the real requests.', 'One change set = one RAP transaction (one save sequence). If one operation fails, the change set fails.', 'Several change sets in one batch are separate transactions.'])} ${E('obs')}` },
        { id: 'choose', t: 'Which version to choose', h: `
${T(['Situation', 'Choose'],
  [['New transactional Fiori app', 'OData V4 UI'],
   ['Existing V2 app to extend', 'OData V2 UI (keep it)'],
   ['Integration API for other systems', 'OData V4 Web API'],
   ['Consumer only supports V2', 'OData V2 Web API']])} ${E('rec')}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['An unmanaged query that selects everything and lets the framework cut it: memory and runtime explode with volume.', 'Calculating the count on every call even when not requested.', 'A Web API consumer that ignores the next link.', 'Using OFFSET without ORDER BY: not allowed in ABAP SQL, and pages would not be stable.', 'Claiming "V4 returns at most N rows": no such fixed limit is documented.'])}` }
      ]
    };
  });

  /* ------------------------------------------------------------------ 25 */
  HUB.page('fiori-elements', function () {
    return {
      n: '25', title: 'Fiori Elements Integration', group: 'Service & UI',
      intro: 'How a RAP BO turns into a Fiori Elements list report and object page: which part comes from the metadata, the BDEF, the annotations and the manifest. Draft UI behavior, messages, side effects, value help and action dialogs.',
      env: [E('doc'), E('all'), E('rel', 'Fiori Elements features depend on the UI5 version')],
      ir: 4, irNote: '', df: 3, dfNote: '',
      takeaways: ['Fiori Elements reads OData metadata + annotations; RAP generates both from CDS, BDEF and MDE.', 'Buttons come from BDEF operations (create, delete, actions) and @UI #FOR_ACTION; enablement from feature control.', 'Draft: Fiori creates a draft on Edit, sends PATCH per field, calls Prepare/Activate on Save.', 'State messages (with %element/%state_area) appear at the field; transition messages in a dialog/toast.', 'Side effects tell Fiori what to reload after a change.'],
      concepts: ['List Report', 'Object Page', 'side effects', 'state messages', 'value help', 'flexible programming model'],
      related: ['metadata-extensions', 'draft', 'service-binding', 'odata-v2-v4', 'error-handling', 'advanced-concepts'],
      keywords: ['Fiori Elements', 'List Report', 'Object Page', 'manifest.json', 'side effects', 'affects', 'state message', 'transition message', '%element', '%state_area', 'value help', 'action parameter', 'abstract entity', 'semanticKey'],
      sources: [['ABAP Keyword Docs: side effects', KD + 'ABENBDL_SIDE_EFFECTS.html'], ['ABAP Keyword Docs: side effect targets', KD + 'ABENBDL_SIDE_EFFECTS_TARGET.html'], ['SAPUI5: SAP Fiori elements', 'https://ui5.sap.com/#/topic/03265b0408e2432c9571d6b3feb6b1fd'], ['SAP Fiori Elements feature showcase (RAP)', 'https://github.com/SAP-samples/abap-platform-fiori-feature-showcase']],
      sections: [
        { id: 'flow', t: 'Where each part comes from', h: `${D('fe-integration')}
${T(['UI element', 'Source'],
  [['Create / Delete buttons', 'BDEF <code>create</code> / <code>delete</code> (projection <code>use</code>)'],
   ['Edit / Save / Discard (draft)', 'Draft actions in the BDEF'],
   ['Action buttons', 'Action in BDEF + <code>@UI.lineItem/identification type #FOR_ACTION</code>'],
   ['Button enabled', 'Feature control (instance/global) + authorization'],
   ['Read-only / mandatory field', 'BDEF field characteristics + instance feature control'],
   ['Columns, forms, sections', '@UI annotations (MDE)'],
   ['Value help', '@Consumption.valueHelpDefinition + exposed VH entity'],
   ['Messages', 'reported in the behavior pool'],
   ['Refresh after change', 'Side effects in the BDEF'],
   ['Tabs, navigation, extensions', 'manifest.json / Fiori tools']])}` },
        { id: 'draft-ui', t: 'Draft in the UI: request sequence', h: `
${OL(['List report: GET with $filter on <code>IsActiveEntity</code> and the draft admin data, in $batch.', 'Create: POST creates a draft instance (determinations on modify run).', 'Each field change: PATCH on the draft (with side effects, a follow-up GET of the affected properties).', 'Save: the Prepare action (validations and on-save determinations assigned to it), then Activate. Messages come back; the draft stays if Activate fails.', 'Discard: the Discard action deletes the draft and releases the lock.'])} ${E('obs')}` },
        { id: 'side-effects', t: 'Side effects', h: `
${C('bdef', `
side effects
{
  field Quantity affects field NetAmount, field _Header.TotalAmount;
  field SoldToParty affects field PaymentTerms, permissions ( field ShipToParty );
  action release affects field OverallStatus, permissions ( action release ), messages;
  determine action recalcPrices executed on field Quantity, field Product affects field NetAmount;
}`, 'Side effects in a draft BO')}
${UL(['Triggers: a field, <code>$self</code>, an action, a determine action, or an event. ' + E('doc'), 'Targets: fields (<code>field *</code>, association paths), permissions, <code>$self</code>, <code>entity _Assoc</code>, messages. ' + E('doc'), 'Static actions cannot be triggers or targets. ' + E('doc'), 'Side effects can be reused or newly defined in a projection BDEF; an interface BDEF can only reuse them. ' + E('doc'), 'Several fields as sources of a determine action form a field group: it triggers when the cursor leaves the group. ' + E('doc')])}` },
        { id: 'messages', t: 'Messages in the UI', h: `
${C('abap', `
APPEND VALUE #( %tky        = order-%tky
                %state_area = 'VALIDATE_CUSTOMER'
                %element-SoldToParty = if_abap_behv=>mk-on
                %msg        = new_message( id = 'ZSO' number = '001' severity = if_abap_behv_message=>severity-error
                                           v1 = order-SoldToParty ) )
  TO reported-salesorder.`, 'State message bound to a field')}
${UL(['<code>%element-Field</code> puts the message at the field and highlights it.', '<code>%state_area</code> makes it a state message: it stays until the same validation runs again and clears the area. ' + E('doc'), 'Messages for child instances: use <code>%path</code> to the root so Fiori can place them on the object page.', 'Severity success/info in actions produces a toast; errors a message dialog.'])} ${E('obs')}` },
        { id: 'action-dialog', t: 'Action with parameters', h: `
${C('cds', `
@EndUserText.label: 'Reject reason'
define abstract entity ZA_RejectParam
{
  @EndUserText.label: 'Reason'
  @Consumption.valueHelpDefinition: [{ entity: { name: 'ZI_RejectReasonVH', element: 'Reason' } }]
  Reason : abap.char(2);
  @EndUserText.label: 'Comment'
  @UI.multiLineText: true
  Comment : abap.char(255);
}`, 'Abstract entity as action parameter')}
${C('bdef', `action ( features : instance ) reject parameter ZA_RejectParam result [1] $self;`, false)}
<p>Fiori Elements generates the dialog from the abstract entity, including labels and value help. ${E('obs')}</p>` },
        { id: 'extend', t: 'When annotations are not enough', h: `
${T(['Need', 'Approach'],
  [['Custom column or section', 'Building block / custom section in the flexible programming model (V4) or extension point'],
   ['Custom button logic in the UI', 'Controller extension; prefer a RAP action when the logic is business logic'],
   ['Hide a field depending on data', 'Instance feature control (read-only) or a separate field group; dynamic visibility needs a boolean element and annotation paths (release-dependent) ' + E('rel')],
   ['Different layout per role', 'Separate projections / apps rather than runtime switches']])} ${E('rec')}` },
        { id: 'mistakes', t: 'Common mistakes', h: `
${UL(['Business checks only in the UI (controller): the API bypasses them. Put them in validations.', 'Missing side effects: totals on the header do not refresh after item changes.', 'Messages without %tky/%element: they appear as generic messages without a target.', 'Testing only in the binding preview and missing manifest-dependent behavior.'])}` }
      ]
    };
  });
})();
