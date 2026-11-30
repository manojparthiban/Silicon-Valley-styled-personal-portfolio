/* Study content. All text is original wording based on the sources linked per module. */
window.JP = window.JP || {};
(function () {
  const C = "https://learning.sap.com/courses/introducing-joule-studio/";
  const HELP = "https://help.sap.com/docs/joule-studio/joule-studio/";

  JP.MODULES = [
    {
      id: "platform", title: "The SAP Business AI Platform", mins: 8,
      summary: "Where Joule Studio sits. SAP groups its AI services into three pillars, and every agent you build leans on all three.",
      src: [["Course unit: the platform", C + "what-is-the-sap-business-ai-platform_a4cb3085-5c53-48fc-8323-9cec86b4a95e"],
            ["Architecture course: Govern pillar", "https://learning.sap.com/courses/exploring-sap-business-ai-platform-architecture/exploring-the-govern-pillar-of-sap-business-ai-platform_bf774289-5b2b-4f21-8be6-3b72e0f919d0"]],
      ideas: [
        ["Three pillars, two sets of names", "The intro course says Creation, Context and Analysis, and Governance. The architecture course says Build, Contextualize and Reason, and Govern. Both describe the same split, so recognise both."],
        ["Why it matters for the exam", "Concept questions often ask why something exists. Placing a product in its pillar gives you a quick, confident first sentence."],
        ["How the pillars depend on each other", "An agent built without context gives plausible wrong answers. An agent with context and no governance can go wrong with nobody noticing."]
      ],
      widgets: [{
        type: "tabs", key: "platform-pillars", title: "Open each pillar",
        items: [
          { label: "Build", title: "Build (Creation)", body: "How do we make it? Agents, n8n workflows, applications and integrations.",
            rows: [["Products", "Joule Studio, Integration Suite"], ["Say it", "Build is where intent becomes a tested solution."]] },
          { label: "Context", title: "Contextualize and Reason (Context and Analysis)", body: "What does the business data mean? Agents need data with its semantics intact.",
            rows: [["Products", "Business Data Fabric, Datasphere"], ["Say it", "Context is what closes the gap between a good model and a good business decision."]] },
          { label: "Govern", title: "Govern (Governance)", body: "Who owns it, what can it reach, what does it cost, and is it behaving?",
            rows: [["Products", "AI Core, AI Launchpad, AI Agent Hub, Cloud Identity Services"], ["Say it", "Governance lets a company run many agents without losing track of them."]] }
        ]
      }],
      example: { title: "The restock agent that over-ordered", body: [
        "Adapted from a case in SAP's architecture course. A retailer's restock agent starts over-ordering after a unit field changes. The company has no agent registry, no managed runtime, no observability and no guardrails, so nobody sees it early.",
        "Walk it through the pillars. Context should have carried the meaning of the unit. Build should have included an edge-case test on units. Govern should have shown odd tool calls and enforced a limit on order size."
      ]},
      check: [
        { q: "Which pair belongs to the build pillar?", a: ["AI Core and AI Launchpad", "Joule Studio and Integration Suite", "Datasphere and Business Data Fabric", "Signavio and Cloud ALM"], c: 1, why: "Build is where things get made. AI Core and AI Launchpad sit under governance, Datasphere under context." },
        { q: "An agent sounds confident but ignores how your company defines an overdue invoice. Which pillar has the gap?", a: ["Build", "Govern", "Context", "None of them, this is a model limit"], c: 2, why: "The model lacks business meaning. Context is the pillar that supplies it." },
        { q: "A CFO asks how many agents are live, who owns them and what they cost. Which pillar answers?", a: ["Govern", "Context", "Build", "Joule Work"], c: 0, why: "Registry, ownership and cost tracking are governance concerns." }
      ],
      cards: [
        ["Name the three pillars, both naming styles.", "Creation, Context and Analysis, Governance. Also written Build, Contextualize and Reason, Govern."],
        ["Which pillar is Joule Studio in?", "Build, alongside Integration Suite."],
        ["One sentence: why does a company need all three pillars?", "Build makes the agent, context makes it correct for the business, governance keeps it safe and accountable at scale."]
      ]
    },
    {
      id: "family", title: "The Joule family and the trust gap", mins: 12,
      summary: "The names you must keep straight, and the problem SAP says Joule Studio exists to solve.",
      src: [["Course: Introducing Joule Studio", C + "introducing-joule-studio_c8026bc0-f709-42e7-b415-cab94c23c813"]],
      ideas: [
        ["The names", "Joule is the AI brand. Joule Work is the workspace people use. Joule Assistants understand a role and coordinate agents. Joule Agents do specialised tasks. Joule Studio is where you build and extend."],
        ["The trust gap", "A strong LLM can still make a poor business decision, because it does not know your process, the meaning of your data or your policies."],
        ["Three principles", "**Context** from your business. **Open and enterprise grade**: standards, extensibility, testing on exceptions and edge cases. **Governance**: identity, access, secure execution, traceability, cost and value."],
        ["Six activities", "Unpack needs, ingest context, build openly, compose and orchestrate, run securely, operate at scale. SAP's short form is Build with Context, Build Your Way, Build with Confidence."],
        ["Runtime", "Agents run on an SAP-managed runtime with enterprise identity. SAP names NVIDIA OpenShell for isolation and scale."]
      ],
      widgets: [
        { type: "sorter", key: "family-names", title: "Match each statement to the name", choices: ["Joule Work", "Joule Assistant", "Joule Agent", "Joule Studio"], items: [
          { t: "A controller opens this each morning to ask about close status and use deployed agents.", c: 0, why: "Joule Work is the workspace where people consume agents." },
          { t: "It understands a finance manager's role and passes work to the right specialists.", c: 1, why: "Assistants hold role context and coordinate agents." },
          { t: "It reconciles intercompany balances and nothing else.", c: 2, why: "Agents do one specialised job." },
          { t: "A developer extends a standard agent here.", c: 3, why: "Studio is the build and extend surface." }
        ]},
        { type: "sorter", key: "family-context", title: "Which context source answers this?", choices: ["LeanIX", "Signavio", "Knowledge Graph and Domain Models", "Best practices"], items: [
          { t: "Which systems exist and how they connect.", c: 0, why: "LeanIX holds the landscape." },
          { t: "How an approval process really runs, step by step.", c: 1, why: "Signavio holds the process." },
          { t: "What a purchase order is and which objects relate to it.", c: 2, why: "The Knowledge Graph and Domain Models describe application objects." },
          { t: "How this kind of solution should be designed.", c: 3, why: "Best practices supply guidelines." }
        ]}
      ],
      example: { title: "From a close-day question to an intent", body: [
        "SAP's tutorial puts you in the seat of a financial controller three days into month-end. Tasks are under control, but it is hard to tell which item needs attention this hour.",
        "In two turns with Joule Work, the controller describes an agent they would own: it reads live close data, only recommends, never posts, and always ends with the single next action. That paragraph becomes the intent statement for Joule Studio."
      ], link: ["Tutorial: draft a close agent intent", "https://developers.sap.com/tutorials/get-productive-with-joule-work-for-financial-closing-advisor"] },
      check: [
        { q: "Which one coordinates specialised agents using a person's role as context?", a: ["Joule Studio", "Joule Assistant", "Joule Work", "A single Joule Agent"], c: 1, why: "Assistants coordinate agents with role context." },
        { q: "Why can a strong LLM still make a bad business decision?", a: ["It lacks your process, data meaning and policies", "LLMs cannot read tables", "SAP blocks external models", "It runs too slowly"], c: 0, why: "This is the trust gap the course describes." },
        { q: "Which source gives an agent the real steps of a business process?", a: ["LeanIX", "Knowledge Graph", "Signavio", "Cloud ALM"], c: 2, why: "Signavio holds process knowledge." }
      ],
      cards: [
        ["Joule, Joule Work, Assistant, Agent, Studio: one line each.", "Brand. Workspace. Role-aware coordinator. Specialist. Build and extend surface."],
        ["What is the trust gap?", "A good LLM does not guarantee a good business decision. It needs context, openness and governance."],
        ["Name the three principles.", "Context. Open and enterprise grade. Governance."],
        ["Map the context sources.", "LeanIX: landscape. Signavio: process. Knowledge Graph and Domain Models: application objects. Best practices: guidelines."]
      ]
    },
    {
      id: "solutions", title: "Building solutions with Joule Studio", mins: 15,
      summary: "What you can create, the two creation tracks, and who does what.",
      src: [["Course: Building Solutions", C + "building-solutions-with-joule-studio_d455289e-dc61-4a60-9a3e-a15b735130eb"],
            ["SAP blog, Oct 30 2026", "https://community.sap.com/t5/technology-blog-posts-by-sap/joule-studio-empowers-teams-to-build-trusted-custom-agentic-solutions/ba-p/14493943"]],
      ideas: [
        ["What you can create", "The home screen offers Agent, n8n Workflow, Application and Agent Extension. The course also lists Data Product as a solution type."],
        ["Two tracks", "**Quick Create** skips clarifying questions and suits clear requirements. The **iterative track** asks targeted questions first. SAP Help says to leave Quick Create off for extensions so the questions can shape the design."],
        ["Two audiences", "Business users state intent, review the PRD and previews, validate, then consume in Joule Work. Developers refine the spec, implement, test and deploy."],
        ["Three surfaces", "Web UI, your IDE, or the CLI, with Git for versions. SAP's blog mentions Python, LangGraph, AutoGen and LlamaIndex, plus VS Code, Claude Code and Cline. SAP Help says pro-code extensions are not available through the CLI yet."]
      ],
      widgets: [{ type: "sorter", key: "solutions-track", title: "Which track fits?", choices: ["Quick Create", "Iterative track"], items: [
        { t: "You have a signed-off requirement with inputs, outputs and rules.", c: 0, why: "The questions would add little. Go fast and review the PRD." },
        { t: "The business says agents should help with collections, with no more detail.", c: 1, why: "Targeted questions turn a vague wish into requirements." },
        { t: "You are extending a standard agent and want a full extension design.", c: 1, why: "SAP Help recommends leaving Quick Create off here." },
        { t: "You are repeating a build you already know well, to rehearse the steps.", c: 0, why: "You already hold the answers." }
      ]}],
      example: { title: "The same request on both tracks", body: [
        "Request: draft tailored collection emails from payment history and open items.",
        "On Quick Create you get requirements straight away, then you check the PRD closely because nobody questioned your assumptions. On the iterative track the questions force decisions early: which customers, what tone, who approves before sending. Expect to talk about this choice if the examiner asks how you started."
      ], link: ["Tutorial: FI collection email assistant", "https://developers.sap.com/tutorials/joule-studio-fi-collection-assistant"] },
      check: [
        { q: "A requirement is signed off, with clear inputs, outputs and rules. Which track fits?", a: ["Iterative track", "Quick Create", "Write the code first", "Agent Hub"], c: 1, why: "Quick Create suits clear requirements." },
        { q: "What does SAP Help advise on Quick Create when you create an extension?", a: ["Turn it on to save time", "It is required", "Leave it off so clarifying questions shape the design", "It only applies to n8n"], c: 2, why: "The extension development page says to leave it unselected for intent-based guidance." },
        { q: "According to SAP Help, what can you not do through the Joule Studio CLI at this time?", a: ["Develop pro-code extensions", "Use Git", "Build agents locally", "Follow intent-based development"], c: 0, why: "The Agent Extensions page lists this as a current limit." }
      ],
      cards: [
        ["Quick Create or iterative: what decides?", "How clear the requirements are. Clear: Quick Create. Vague, or an extension design: iterative."],
        ["What does a business user do in Joule Studio?", "States intent, reviews the PRD and previews, validates, then consumes the result in Joule Work."],
        ["What does a developer do in Joule Studio?", "Refines the spec, implements, tests and deploys."]
      ]
    },
    {
      id: "lifecycle", title: "Six phases from intent to deployment", mins: 15,
      summary: "The path every agent follows. The practical part of the exam will test whether you understand each output.",
      src: [["Course: Creating an AI Agent", C + "creating-an-ai-agent-with-joule-studio_ddd497ad-d762-41a7-848d-59b84b79cc7e"]],
      ideas: [
        ["Intent says what, never how", "Describe the problem, the users and the business value. Leave frameworks and field names to later phases."],
        ["PRD and spec have different readers", "The PRD is for business and technical people to agree on. The spec is the technical contract: architecture, capabilities, integration points, behaviour and constraints."],
        ["Generated code stays yours", "It is reviewable and lives in Git. Be ready to explain what it does."],
        ["Testing has layers", "End-to-end runs, behaviour evaluation and component-level results. Iterate before you deploy."]
      ],
      widgets: [
        { type: "stepper", key: "lifecycle-phases", title: "Step through the phases", items: [
          { label: "Intent", title: "1. Business intent analysis", body: "You state the problem in business language. SAP's flow may also return a fit-gap analysis and an intent fit score.", rows: [["Goes in", "Problem, users, value"], ["Comes out", "Clarified intent"], ["Say it", "I started from the user's problem and left design choices for later."]] },
          { label: "PRD", title: "2. Product requirements", body: "Reviewed by both sides before any build work.", rows: [["Goes in", "Clarified intent"], ["Comes out", "Problem, users, functional requirements, success measures"], ["Say it", "The PRD is where I confirmed what success means and what is out of scope."]] },
          { label: "Spec", title: "3. Specification", body: "Turns requirements into a technical design with asset directories and implementation steps.", rows: [["Goes in", "Approved PRD"], ["Comes out", "Architecture, capabilities, integration points, behaviour, constraints"], ["Say it", "The spec shows which tools the agent may call and the limits on its behaviour."]] },
          { label: "Code", title: "4. Code", body: "Generated from the spec, reviewable, versioned in Git.", rows: [["Goes in", "Specification"], ["Comes out", "Solution files such as solution.yaml and assets"], ["Say it", "I can open the files and explain them. It is not a black box."]] },
          { label: "Test", title: "5. Testing", body: "Check structure, tool availability, behaviour and coverage, then iterate.", rows: [["Goes in", "Running solution, test cases"], ["Comes out", "Component results, behaviour evaluation"], ["Say it", "I tested the exceptions and refusals as well as the happy path."]] },
          { label: "Deploy", title: "6. Deployment", body: "Goes to the managed runtime. After that: tracing, metrics, logging, and lifecycle control through the AI Agent Hub.", rows: [["Goes in", "Tested solution, target environment"], ["Comes out", "Live agent with observability"], ["Say it", "Deployment registers it, so it has an owner and is visible in governance."]] }
        ]},
        { type: "order", key: "lifecycle-order", title: "Put the phases in order", items: ["Business intent analysis", "PRD", "Specification", "Code", "Testing", "Deployment"], start: [2, 0, 4, 1, 5, 3] }
      ],
      example: { title: "A collections agent through the phases", body: [
        "Intent: finance staff spend too long writing collection emails. Draft tailored emails from payment history and open items.",
        "PRD: users are AR clerks, success is a usable first draft in under a minute. Spec: read tools for open items and history, tone rules, and no sending without review. Tests: a customer with a dispute, one with no history, and one who already paid. Deploy to a development environment, then check traces."
      ], link: ["Tutorial: FI collection email assistant", "https://developers.sap.com/tutorials/joule-studio-fi-collection-assistant"] },
      check: [
        { q: "A good intent statement focuses on:", a: ["Frameworks and class names", "The problem, users and business value", "Deployment targets", "Model temperature"], c: 1, why: "Intent describes what and why." },
        { q: "Which document holds functional requirements and success measures?", a: ["Specification", "solution.yaml", "PRD", "Deployment log"], c: 2, why: "The PRD captures both, and both sides review it." },
        { q: "Integration points and behaviour constraints are pinned down in the:", a: ["Specification", "Intent", "PRD", "Agent Card"], c: 0, why: "The spec is the technical contract." }
      ],
      cards: [
        ["Name the six phases in order.", "Business intent analysis, PRD, Specification, Code, Testing, Deployment."],
        ["What does a PRD contain?", "Problem, users, functional requirements, success measures."],
        ["What does a specification contain?", "Architecture, capabilities, integration points, behaviour, constraints."],
        ["What comes after deployment?", "Observability through tracing, metrics and logging, and lifecycle control through the AI Agent Hub."]
      ]
    },
    {
      id: "extensions", title: "How agent extensions work", mins: 15,
      summary: "How to change a standard SAP agent without touching it. A candidate report says the exam practical includes one.",
      src: [["SAP Help: Agent Extensions", HELP + "agent-extensions"], ["SAP Help: Extension Deployment", HELP + "extension-deployment"],
            ["Course: SAP-delivered agent extensions", C + "understanding-sap-delivered-agent-extensions_f7823672-7abd-4449-bb3a-59b33190e74e"]],
      ideas: [
        ["Separate artifacts, clean core", "Extensions are layered on at runtime. SAP's source is neither exposed nor changed, which is why you can state that the base agent stays intact."],
        ["Three primitives", "**Instructions** add rules and guidance. **Tools** add data and operations, usually through MCP servers. **Hooks** run deterministic n8n logic before or after the agent."],
        ["Roles", "A Developer can create and configure extensions. Only an Administrator can deploy or undeploy. The Deploy button stays inactive for everyone else."],
        ["Check before you design", "Not every agent supports every extension point. The Agent Catalog detail page lists Instruction, Pre-hooks, Post-hooks and MCP Servers per agent. Hook creation depends on what is enabled in your landscape."],
        ["After deployment", "Extension logs go to SAP Cloud Logging, separate from base agent logs. The line-of-business team signs off the behaviour. Review compatibility when SAP updates the agent."]
      ],
      widgets: [
        { type: "stepper", key: "ext-runtime", title: "What happens at runtime", items: [
          { label: "Pre-hook", title: "1. Pre-hooks run", body: "n8n logic runs before the agent sees the request. Use it to transform input.", rows: [["Example", "Normalise a free-text date before the agent runs."]] },
          { label: "Instructions", title: "2. Instructions merge", body: "Your text joins the base agent's instructions in its prompt context.", rows: [["Example", "Every summary starts with blocking items."]] },
          { label: "Tools", title: "3. Tools become available", body: "MCP tools sit alongside the base agent's tools. The agent decides when to call them.", rows: [["Example", "Look up open supplier credit memos."]] },
          { label: "Agent runs", title: "4. The base agent runs", body: "Unchanged code, with the merged context and the wider toolset.", rows: [["Say it", "The extended agent runs in the line-of-business tenant, and the base agent's code is untouched."]] },
          { label: "Post-hook", title: "5. Post-hooks run", body: "n8n logic runs after the agent responds. Use it for downstream actions.", rows: [["Example", "No compliant bid found: create a Task Center task and notify procurement."]] }
        ]},
        { type: "sorter", key: "ext-decide", title: "Pick the extension type", choices: ["Instruction", "Tool (MCP)", "Pre-hook", "Post-hook"], items: [
          { t: "Add a business rule that shapes how the agent decides.", c: 0, why: "Rules and guidance are instructions." },
          { t: "Reach data the base agent cannot see.", c: 1, why: "New data or APIs come from a tool." },
          { t: "Transform input before the agent runs.", c: 2, why: "Pre-hooks act before execution." },
          { t: "Trigger an action based on the outcome.", c: 3, why: "Post-hooks act after execution." }
        ]}
      ],
      example: { title: "All three types in one extension", body: [
        "SAP Help's example extends the RFx Builder Agent. The instruction forces a fixed response language and report prefixes, and states that these are formatting rules only: scores, rankings and award decisions must not change. The tool adds sourcing event lookups. The post-hook creates a Task Center task when no compliant bid is found.",
        "Copy the habit of saying what must stay unchanged. It is your best answer when the examiner asks how you avoided breaking the standard agent."
      ], link: ["SAP Help: Extension Development", HELP + "extension-development-joule-studio"] },
      check: [
        { q: "A developer finished an extension and the Deploy button is inactive. Why?", a: ["The agent is not extensible", "Only a Joule Studio Administrator can deploy", "Quick Create was on", "n8n is not installed"], c: 1, why: "SAP Help is explicit: developers hand off to an administrator." },
        { q: "What is the runtime order?", a: ["Post-hook, instructions, pre-hook", "Instructions, pre-hook, tools, post-hook", "Pre-hook, then instructions and tools joined to the agent, then post-hook", "Tools, post-hook, instructions"], c: 2, why: "Pre-hooks first, post-hooks last, with instructions and tools in between." },
        { q: "Where do extension-specific logs go?", a: ["SAP Cloud Logging, separate from base agent logs", "Git", "The PRD", "Task Center"], c: 0, why: "The deployment page names SAP Cloud Logging." }
      ],
      cards: [
        ["Name the three extension primitives.", "Instructions, Tools (via MCP), Hooks (pre and post, as n8n workflows)."],
        ["Developer or Administrator: who deploys?", "Administrator only. Developers create and configure, then hand off."],
        ["Where do you check an agent's extension points?", "The agent's detail page in the Agent Catalog."],
        ["Runtime order of an extended agent?", "Pre-hooks, instructions merged, tools added, agent runs, post-hooks."],
        ["Who signs off extended behaviour?", "The line-of-business team that owns the agent."]
      ]
    },
    {
      id: "extending", title: "Extending a standard agent, step by step", mins: 15,
      summary: "The click path, and the files you should recognise afterwards.",
      src: [["Course: Extending a Standard Agent", C + "extending-a-standard-agent-using-joule-studio_fa8fe90b-a044-48e2-aed8-5c52df401f35"],
            ["Tutorial: agent extension", "https://developers.sap.com/tutorials/joule-studio-agent-extension/"]],
      ideas: [
        ["Prerequisites", "The base agent must be published as extensible and be in your landscape. Any MCP server you plan to use must be reachable, and credentials must exist."],
        ["Your intent must protect the base", "State that standard functionality stays as it is, then describe only the addition."],
        ["What you get", "An extension manifest in YAML, instruction definitions, tool configurations and hook definitions. The course example also shows `solution.yaml`, specs, an extension asset and a post-hook workflow in the File Explorer."]
      ],
      widgets: [{ type: "stepper", key: "extending-steps", title: "The path through Joule Studio", items: [
        { label: "New", title: "New, then Extension", body: "From the Joule Studio home screen, start a new extension. The dialog asks for Solution, Agent, Name and Intent Statement.", rows: [["Watch for", "Pick New Solution and give it a unique name."]] },
        { label: "Catalog", title: "Agent Catalog", body: "Search and filter, open the agent's detail page, and read its extension points before you select it.", rows: [["Watch for", "If the agent has no post-hook point, do not design around one."]] },
        { label: "Intent", title: "Intent Statement", body: "Describe the addition and say that standard functionality stays. Leave Quick Create off to get clarifying questions.", rows: [["Watch for", "The course demo uses Quick Create. SAP Help recommends off. Know both."]] },
        { label: "PRD", title: "Requirements and PRD", body: "Review what was generated, including the fit-gap view.", rows: [["Watch for", "Is anything in the PRD changing the standard behaviour you meant to keep?"]] },
        { label: "Design", title: "Spec and design screen", body: "Solution Setup and Asset Implementation steps, the editable instruction field, and sections for MCP servers and hooks.", rows: [["Tutorial labels", "Design, then Instructions and Context, then Edit. Extensions, then MCP Servers, then Add Server, View Details, Add MCP Server."]] },
        { label: "Files", title: "Generated files", body: "Open the File Explorer. Find the manifest, the instruction text and any hook workflow.", rows: [["Watch for", "Task Center credentials can be bound automatically."]] },
        { label: "Deploy", title: "Deploy and verify", body: "An Administrator deploys to the Agent Extension Runtime. Logs show progress. The management service then shows the agent as extended.", rows: [["Verify", "Invoke the agent from a Joule conversation and confirm each extension behaviour is active."]] }
      ]}],
      example: { title: "Executive summary for a negotiation agent", body: [
        "The course extends the Sourcing Negotiation Agent so its output includes an executive summary covering compliance and audit position, competitive position and risks. The standard analysis stays. The summary comes from a post-hook workflow generated with the solution.",
        "SAP's tutorial uses an accounts-payable invoice agent: a post-hook sends unmatched invoices to Task Center, and a policy tells the agent how to treat tool validation results marked ERROR, WARNING or OK."
      ]},
      check: [
        { q: "What should your intent statement say to protect the standard agent?", a: ["Nothing, extensions are always safe", "Which model to use", "Which files to generate", "That standard functionality stays and only the addition changes"], c: 3, why: "The course's intent example says this directly." },
        { q: "Where do you confirm which extension points an agent supports?", a: ["The agent's page in the Agent Catalog", "The PRD", "Cloud ALM", "The n8n canvas"], c: 0, why: "The detail page lists them." },
        { q: "What must exist before you can extend an agent?", a: ["A Git repository with its source", "A BTP account in your own name", "The agent published as extensible and available in your landscape", "An A2A Agent Card"], c: 2, why: "This is SAP Help's first prerequisite." }
      ],
      cards: [
        ["List the extension dialog fields.", "Solution, Agent, Name, Intent Statement."],
        ["What does an extension solution contain?", "A YAML manifest, instruction definitions, tool configurations, hook definitions."],
        ["How do you verify after deployment?", "Invoke the agent in a Joule conversation and confirm the instructions, tools and hooks are active in context."]
      ]
    },
    {
      id: "n8njoule", title: "n8n workflows in Joule Studio", mins: 12,
      summary: "How the same intent-based flow produces a workflow, and which SAP nodes are added.",
      src: [["Course: Creating n8n Workflows", C + "creating-n8n-workflows-in-joule-studio_d5f93929-9d6d-451c-8808-6ffc1646f2d0"],
            ["Tutorial: invoice exception agent", "https://developers.sap.com/tutorials/create-invoice-exception-agent-with-n8n"],
            ["Tutorial: IT incident triage", "https://developers.sap.com/tutorials/joule-studio-n8n-workflow-create"]],
      ideas: [
        ["The Idea Board", "A new n8n workflow asks for Solution, Name and Intent Statement. The Idea Board then moves through Intent, Requirement, Specification, Solution, Testing and Deployment, with the n8n canvas inside Solution."],
        ["SAP nodes", "The tutorials use SAP MCP Client for reads and writes, SAP Agent to analyse or trigger other agents, and SAP Human-in-the-Loop with SAP Task Center for approvals."],
        ["Reads run, writes wait", "SAP's invoice tutorial uses hybrid automation: reads run on their own and writes need approval. A rejection does no write-back, and the webhook always responds."],
        ["Availability is uneven", "SAP's Oct 30 blog lists embedded n8n for Q1 2027 and hooks as coming soon. SAP Help says hook creation depends on your landscape. The course and tutorials already teach it. Expect to explain it even if you cannot build it in the practice system."]
      ],
      widgets: [{ type: "stepper", key: "n8n-board", title: "Idea Board stages", items: [
        { label: "Intent", title: "Intent", body: "Business statement, with an intent summary and fit-gap view.", rows: [["Look for", "The fit score and any gaps it reports."]] },
        { label: "Requirement", title: "Requirement", body: "The PRD for the workflow.", rows: [["Look for", "Guardrails written as requirements, for example mandatory approval."]] },
        { label: "Specification", title: "Specification", body: "Asset directories, implementation steps, downloaded API specs.", rows: [["Look for", "`specification.md`, `assets`, `solution.yaml`."]] },
        { label: "Solution", title: "Solution and canvas", body: "System prompt, LLM configuration including temperature, then the n8n canvas: webhook trigger, AI classification, transformation, Task Center, branching and error handling.", rows: [["Look for", "A path for every outcome, including failure."]] },
        { label: "Testing", title: "Testing", body: "Structure, server availability, agent logic and coverage scores.", rows: [["Look for", "Coverage of the rejected and failed paths."]] },
        { label: "Deploy", title: "Deployment", body: "Choose the target environment, for example Development.", rows: [["Look for", "Which environment you chose and why."]] }
      ]}],
      example: { title: "IT incident triage", body: [
        "SAP's tutorial builds an agent that reads incident reports from webhook payloads and JSON logs, normalises them, assigns P1 to P4, picks a root cause category and suggests a next action.",
        "Output routes to branches such as high-priority escalation, auto-resolution or log analysis. Approvals go to a manager through Task Center, and an SAP Agent node can start another agent. Try assembling this in the n8n lab."
      ]},
      check: [
        { q: "Which Idea Board stage holds the system prompt and LLM configuration?", a: ["Intent", "Requirement", "Solution", "Deployment"], c: 2, why: "Solution holds them, along with the canvas." },
        { q: "What automation rule does SAP's invoice tutorial follow?", a: ["Reads run on their own, writes need approval", "Everything needs approval", "Nothing needs approval once tested", "Writes run on their own, reads need approval"], c: 0, why: "It calls this hybrid automation." },
        { q: "You need a person to approve inside the flow. Which node family fits?", a: ["SAP MCP Client", "SAP Human-in-the-Loop with Task Center", "Error Trigger", "Webhook"], c: 1, why: "It routes a decision to Task Center and waits." }
      ],
      cards: [
        ["List the Idea Board stages.", "Intent, Requirement, Specification, Solution with canvas, Testing, Deployment."],
        ["Which SAP-specific nodes appear in the tutorials?", "SAP MCP Client, SAP Agent, SAP Human-in-the-Loop, SAP Task Center."],
        ["Three guardrails from the invoice tutorial?", "Mandatory approval before release, no write-back on rejection, the webhook always responds."]
      ]
    },
    {
      id: "n8ncore", title: "n8n fundamentals", mins: 25,
      summary: "The core mechanics. The n8n lab lets you run all of this.",
      src: [["n8n docs: data structure", "https://docs.n8n.io/data/data-structure/"], ["n8n docs: error handling", "https://docs.n8n.io/flow-logic/error-handling/"],
            ["n8n docs: sub-workflows", "https://docs.n8n.io/flow-logic/subworkflows/"], ["n8n docs: AI agents and chains", "https://docs.n8n.io/advanced-ai/"]],
      lab: "#n8n",
      ideas: [
        ["Items", "Data between nodes is an array of items. Each item has a `json` object and optionally `binary`. Most nodes run once per item."],
        ["Expressions", "`{{ $json.supplier }}` reads from the current item. `{{ $json.body.city }}` reaches nested webhook data. `{{ $('Webhook').item.json.body.city }}` reads from a named earlier node."],
        ["Failures", "An error workflow starts with an Error Trigger and is assigned in Workflow Settings. One can serve many workflows. It receives the execution id, URL, error message, last node run and mode. A Stop And Error node forces a failure on purpose."],
        ["Sub-workflows", "An Execute Sub-workflow node calls a workflow that starts with an Execute Sub-workflow Trigger. The last node's output returns to the parent."],
        ["Chain or agent", "A chain is a fixed sequence of model calls. An agent lets the LLM choose actions over several rounds, with tools and memory."],
        ["Debugging", "Pin data to avoid re-running slow or costly nodes. Use the Executions view to inspect past runs and debug from them."]
      ],
      widgets: [{ type: "sorter", key: "n8n-chain", title: "Chain or agent?", choices: ["Chain", "Agent"], items: [
        { t: "Translate every invoice note to English, the same way each time.", c: 0, why: "Fixed steps, nothing to decide." },
        { t: "Investigate a dispute by choosing among five lookup tools as evidence comes in.", c: 1, why: "The next action depends on what it finds." },
        { t: "Summarise a document, then classify the summary.", c: 0, why: "Known sequence." },
        { t: "Answer an open question across supplier, order and goods receipt data.", c: 1, why: "It may take several rounds of lookups." }
      ]}],
      example: { title: "Reading one value three ways", body: [
        "A webhook posts `{ \"city\": \"Berlin\" }`. In the next node, `{{ $json.body.city }}` gives Berlin. Three nodes later the current item has changed shape, so use `{{ $('Webhook').item.json.body.city }}`.",
        "Practise this in the expression trainer in the n8n lab."
      ]},
      check: [
        { q: "What is n8n's unit of data between nodes?", a: ["A single JSON file", "A CSV row", "An array of items, each with a json key", "A string"], c: 2, why: "Nodes receive and emit arrays of items." },
        { q: "A nightly workflow fails and nobody hears about it. What do you add?", a: ["An error workflow with an Error Trigger, set in Workflow Settings", "A second webhook", "A higher temperature", "Pinned data"], c: 0, why: "This is what error workflows are for." },
        { q: "The LLM must choose which tool to call across several rounds. What do you use?", a: ["A chain", "An agent", "A Merge node", "A Wait node"], c: 1, why: "Agents choose actions. Chains follow a fixed sequence." },
        { q: "A node uses Continue with an error output and handles a failure. Does the error workflow run?", a: ["Yes, always", "Only on weekends", "Only if pinned", "No, the execution did not fail, so notify from the error branch"], c: 3, why: "Error workflows fire on failed executions. If you handle the error in the flow, send the notification there." }
      ],
      cards: [
        ["What does an n8n item look like?", "An object with a `json` key and optionally `binary`. Nodes pass arrays of them."],
        ["Read a nested webhook field.", "`{{ $json.body.city }}`"],
        ["Read from an earlier named node.", "`{{ $('Webhook').item.json.body.city }}`"],
        ["What data does an Error Trigger receive?", "Execution id, URL, retryOf, error message and stack, last node executed, mode, and workflow id and name."],
        ["How does a parent get a sub-workflow's result?", "The sub-workflow's last node returns its data to the parent."],
        ["Chain vs agent in one line?", "Chain: fixed sequence. Agent: the LLM picks actions over several rounds."]
      ]
    },
    {
      id: "protocols", title: "MCP and A2A", mins: 15,
      summary: "Two open standards that solve different problems. One candidate report lists this as an exam topic.",
      src: [["SAP course: interoperability for AI agents", "https://learning.sap.com/courses/boosting-ai-driven-business-transformation-with-joule-agents/enabling-interoperability-for-ai-agents"],
            ["SAP Architecture Center: MCP access", "https://architecture.learning.sap.com/docs/ref-arch/137800"]],
      ideas: [
        ["MCP: agent to tools", "Introduced by Anthropic. An agent reaches tools and data through a standard interface. Joule Studio can generate MCP servers for SAP business capabilities, so you do not have to write them by hand."],
        ["A2A: agent to agent", "Created by Google Cloud with SAP among the partners. A client agent delegates to a remote agent. Capabilities are advertised in a JSON Agent Card. Work runs as a task with a lifecycle, and the result is an artifact."],
        ["They work together", "An agent can use A2A to delegate to another agent, and that agent can use MCP to reach its tools."],
        ["SAP's setup", "Outbound A2A is supported. Inbound calls route through the AI Agent Hub to Joule, known as the A2O pattern. The Hub acts as a protocol adapter and enforces security, licensing and metering. Joule plans, breaks work down and selects agents."]
      ],
      widgets: [{ type: "sorter", key: "proto-pick", title: "MCP or A2A?", choices: ["MCP", "A2A"], items: [
        { t: "Your agent needs to read open purchase orders from S/4HANA.", c: 0, why: "Data access through a tool." },
        { t: "A partner's logistics agent should plan a shipment for you, working out the steps itself.", c: 1, why: "You delegate a goal to another agent." },
        { t: "An external forecasting app exposes one function: get_forecast(material, month).", c: 0, why: "A single callable capability behaves like a tool. State that assumption aloud." },
        { t: "An external forecasting product reasons, asks follow-ups and returns a scenario report.", c: 1, why: "An autonomous peer with a task lifecycle fits A2A." }
      ]}],
      example: { title: "The forecasting question", body: [
        "A candidate report describes being asked to connect an external forecasting application. The strong move is to state your assumption first: if it exposes callable functions, use MCP. If it behaves as an agent that takes a goal and works through it, use A2A.",
        "Then add the governance point: whichever you choose, it needs identity, and in production only verified MCP servers should be allowed."
      ]},
      check: [
        { q: "Your agent needs a read tool for billing documents. Which standard fits?", a: ["A2A", "MCP", "HTTP Basic", "Neither"], c: 1, why: "MCP connects agents to tools and data." },
        { q: "In A2A, what advertises what an agent can do?", a: ["An Agent Card in JSON", "A PRD", "solution.yaml", "A task artifact"], c: 0, why: "Clients use the Agent Card for discovery." },
        { q: "How do inbound A2A calls reach Joule?", a: ["Directly to each agent", "Through Task Center", "Through the AI Agent Hub, which adapts the protocol and enforces policy", "Through n8n only"], c: 2, why: "The Hub also handles security, licensing and metering." }
      ],
      cards: [
        ["MCP vs A2A in one line?", "MCP connects an agent to tools and data. A2A connects an agent to another agent."],
        ["What is an Agent Card?", "A JSON document where an agent advertises its capabilities for discovery."],
        ["What does the AI Agent Hub do for inbound A2A?", "Adapts the protocol and enforces security, licensing and metering, then routes to Joule."],
        ["Why does SAP care about open standards?", "Agents from different vendors can work together, and you avoid being locked into one framework."]
      ]
    },
    {
      id: "governance", title: "AI Agent Hub and governance", mins: 15,
      summary: "How a company keeps control once it has more than a handful of agents.",
      src: [["Architecture course: Govern pillar", "https://learning.sap.com/courses/exploring-sap-business-ai-platform-architecture/exploring-the-govern-pillar-of-sap-business-ai-platform_bf774289-5b2b-4f21-8be6-3b72e0f919d0"],
            ["SAP course: Managing agents with Agent Hub", "https://learning.sap.com/courses/boosting-ai-driven-business-transformation-with-joule-agents/managing-ai-agents-using-ai-agent-hub"]],
      ideas: [
        ["Agent sprawl", "Teams build agents faster than anyone can track them, which leaves unknown owners, duplicate work, untracked cost and unclear access."],
        ["AI Agent Hub", "Part of LeanIX. It is the system of record for agents. Features: AI Registry, Evaluation and Verification, Identity and Access Control, Observability, Agent Mining, Org Chart and Skill Mapping."],
        ["Design time and runtime", "At design time: discover agents, LLMs and MCP servers, and approve for production based on risk. At runtime: named owners, monitoring and evaluation. Cloud Identity Services applies policy at execution."],
        ["Related services", "Signavio tracks value realisation. Cloud ALM covers lifecycle. SAP for Me shows cost. Enterprise Threat Detection covers security events."]
      ],
      widgets: [
        { type: "stepper", key: "gov-life", title: "The agent lifecycle in the Govern pillar", items: [
          { label: "Plan and build", title: "Plan and build", body: "Decide what is worth building, check for existing agents, set the risk level.", rows: [["Question", "Does this agent already exist somewhere?"]] },
          { label: "Discover", title: "Discover and provision", body: "Register the agent, its LLMs and MCP servers. Give it an identity.", rows: [["Question", "What can it reach, and who approved that?"]] },
          { label: "Observe", title: "Observe and analyse", body: "Session health, goal completion, tool call correctness, root cause analysis.", rows: [["Question", "Is it achieving its goal, and is it calling the right tools?"]] },
          { label: "Secure", title: "Secure and govern", body: "Enforce access and policy. Only verified MCP servers in production.", rows: [["Question", "Could it do something its user may not do?"]] },
          { label: "Optimise", title: "Optimise and decommission", body: "Tune for cost and value, then retire agents that do not pay their way.", rows: [["Question", "Should this agent still exist?"]] }
        ]},
        { type: "sorter", key: "gov-owner", title: "Who is responsible first?", choices: ["Your team", "SAP", "Shared"], items: [
          { t: "Behaviour of a custom agent you built.", c: 0, why: "You own the design, the tests and the result." },
          { t: "Base logic of a standard SAP agent.", c: 1, why: "SAP delivers and updates it." },
          { t: "An extended standard agent's behaviour in your tenant.", c: 2, why: "SAP owns the base, you own the extension and its compatibility after updates." },
          { t: "Who may run an agent in your company.", c: 0, why: "Access policy is your decision, enforced by the platform." }
        ]}
      ],
      example: { title: "Governing a dozen agents", body: [
        "Finance and procurement have twelve agents between them. Register all twelve in the Hub with one named owner each. Rate the risk by what each one can write or decide. Require evaluation before production for anything that writes.",
        "Set a shared review on goal completion, tool call correctness and cost. Retire anything unused. Keep it brief when you answer: registry, owner, risk tiers, monitoring, retirement."
      ]},
      check: [
        { q: "Where does the AI Agent Hub live?", a: ["Inside Task Center", "It is part of LeanIX", "It is an n8n node", "In Git"], c: 1, why: "SAP positions it as part of LeanIX." },
        { q: "Which MCP servers should run in production?", a: ["Verified ones only", "Any on your network", "Any from Anthropic", "None"], c: 0, why: "Identity and Access Control restricts this." },
        { q: "What should every production agent have?", a: ["A pre-hook", "A high temperature", "A named owner", "A public URL"], c: 2, why: "The course lists a named owner per agent as part of governance." }
      ],
      cards: [
        ["What problem does the Agent Hub solve?", "Agent sprawl: unknown agents, owners, access and cost. It is the system of record."],
        ["List three Agent Hub features.", "AI Registry, Evaluation and Verification, Identity and Access Control. Also Observability, Agent Mining, Org Chart and Skill Mapping."],
        ["Five lifecycle stages?", "Plan and Build, Discover and Provision, Observe and Analyse, Secure and Govern, Optimise and Decommission."],
        ["Custom vs extended: who owns what?", "Custom: you own all of it. Extended: SAP owns the base, you own the extension and its compatibility after updates."]
      ]
    },
    {
      id: "operate", title: "Testing, monitoring and diagnosis", mins: 15,
      summary: "How you know an agent works, and what to do when it stops.",
      src: [["SAP blog, Oct 30 2026", "https://community.sap.com/t5/technology-blog-posts-by-sap/joule-studio-empowers-teams-to-build-trusted-custom-agentic-solutions/ba-p/14493943"],
            ["Course: Creating an AI Agent", C + "creating-an-ai-agent-with-joule-studio_ddd497ad-d762-41a7-848d-59b84b79cc7e"]],
      ideas: [
        ["Two kinds of evaluation", "Technical checks ask whether it runs and calls the right tools. Business checks ask whether the answer is right for the business. SAP describes running them offline in a sandbox before anything goes live."],
        ["What to watch live", "Session health, goal completion, tool call correctness, cost, plus traces, metrics and logs."],
        ["Test what can go wrong", "Exceptions and edge cases are where agents fail. Test missing data, refusals, ambiguous input and attempts to push past limits."],
        ["Delivery", "Git supports CI/CD, and Cloud ALM covers lifecycle. Keep the ability to roll back."]
      ],
      widgets: [{ type: "order", key: "operate-diagnose", title: "A live agent gives inconsistent answers. Order your diagnosis.", items: ["Compare inputs between good and bad runs", "Check monitoring for patterns: timing, users, data", "Trace individual runs through tool calls", "Check what changed: model, instructions, tool, data", "Fix the cause", "Retest, then watch the live metrics"], start: [3, 5, 0, 4, 2, 1] }],
      example: { title: "Works in test, wrong in production", body: [
        "An invoice agent passes every test, yet users report wrong totals for one company code. Compare inputs: only that company code uses a second currency. The traces show the tool returning amounts in document currency while the instruction assumes company currency.",
        "The fix is an instruction and a test case. Name the root cause, the fix and the new test. That three-part shape answers most diagnosis questions."
      ]},
      check: [
        { q: "A live agent gives inconsistent answers. What do you do first?", a: ["Change the model", "Compare inputs between good and bad runs", "Rewrite the instructions", "Redeploy"], c: 1, why: "Evidence before changes. Changing things first hides the cause." },
        { q: "What do SAP's evaluations cover?", a: ["Technical and business behaviour, offline in a sandbox", "Only response latency", "Only token cost", "Only UI layout"], c: 0, why: "SAP's blog describes both kinds." },
        { q: "Which signal shows an agent is picking the wrong tool?", a: ["Session count", "Licence metering", "Tool call correctness", "Git history"], c: 2, why: "Agent Hub observability tracks tool call correctness." }
      ],
      cards: [
        ["Diagnosis order for an inconsistent agent?", "Compare inputs, check monitoring patterns, trace runs, check what changed, fix, retest."],
        ["Which runtime signals matter most?", "Session health, goal completion, tool call correctness, cost."],
        ["Technical vs business evaluation?", "Technical: did it run and call the right tools? Business: was the outcome right for the business?"]
      ]
    },
    {
      id: "autonomy", title: "Autonomy and human oversight", mins: 12,
      summary: "How to decide what an agent may do alone. Candidate reports mention this question.",
      src: [["SAP blog, Oct 30 2026", "https://community.sap.com/t5/technology-blog-posts-by-sap/joule-studio-empowers-teams-to-build-trusted-custom-agentic-solutions/ba-p/14493943"],
            ["Tutorial: invoice exception agent", "https://developers.sap.com/tutorials/create-invoice-exception-agent-with-n8n"]],
      ideas: [
        ["Two modes", "A conversational agent responds to a person in Joule Work. An autonomous agent starts from an event or schedule and works without a prompt for each step."],
        ["Autonomy is a dial", "Set it by risk: how much money, how reversible, how regulated, how good the evidence is. Raise it as evaluation results earn it."],
        ["Keep a trail", "Log what the agent saw, what it recommended, who approved and what changed. Without that you cannot defend the decision later."],
        ["Take a position", "Start with one clear choice, give your reason, then name the trade-off. Hedging across every option reads as not knowing."]
      ],
      widgets: [{ type: "sorter", key: "auto-p2p", title: "Split procure-to-pay", choices: ["Autonomous", "Conversational", "Human approval"], items: [
        { t: "Match invoices against purchase orders and goods receipts all night.", c: 0, why: "High volume, read-heavy, and easy to check." },
        { t: "A buyer asks why a supplier's delivery score dropped.", c: 1, why: "A person is exploring and follow-up questions matter." },
        { t: "Release a blocked invoice for payment.", c: 2, why: "A money-moving write needs an approver." },
        { t: "Flag duplicate invoices for review.", c: 0, why: "Flagging changes nothing and can run alone." },
        { t: "Award a large contract to a new supplier.", c: 2, why: "High value, hard to reverse, accountable decision." }
      ]}],
      example: { title: "A close advisor that never posts", body: [
        "SAP's financial close tutorial describes an agent that reads live close data, only recommends, never posts, and ends with one next action. That is a deliberate low setting on the dial.",
        "In an interview: I would keep it read-only at launch because a wrong post during close is costly to undo. The trade-off is that people still do the posting. I would allow low-risk accruals once evaluations show it is reliable."
      ]},
      check: [
        { q: "Which step should stay with a person in procure-to-pay?", a: ["Matching invoices to orders", "Flagging duplicates", "Releasing a blocked invoice for payment", "Reading goods receipts"], c: 2, why: "It moves money, so it needs an approver." },
        { q: "What is the strongest answer on how much oversight an agent needs?", a: ["Always full approval", "Never any, once tested", "It depends, there is no right answer", "Risk-based: set by value, reversibility and evidence, and raised as evaluation earns it"], c: 3, why: "It takes a position and gives criteria." },
        { q: "What separates an autonomous agent from a conversational one?", a: ["It starts from an event or schedule, not a person's prompt", "It uses a larger model", "It cannot use tools", "It only runs on n8n"], c: 0, why: "The trigger and the lack of per-step prompts are the difference." }
      ],
      cards: [
        ["Autonomous vs conversational?", "Autonomous: starts from an event or schedule. Conversational: responds to a person in Joule Work."],
        ["What sets the autonomy level?", "Value at risk, reversibility, regulation, evidence from evaluation."],
        ["What goes in the audit trail?", "What it saw, what it recommended, who approved, what changed."]
      ]
    }
  ];

  /* Exam question bank. Own practice questions on themes from candidate reports. Not real exam content. */
  JP.OBJECTIVES = ["Agent purpose and design", "Instructions and tools", "Extensions and clean core", "Protocols: MCP and A2A", "Governance and Agent Hub", "AI workflow design", "Monitoring and diagnosis", "Human oversight"];
  JP.OBJ_MODULE = { "Agent purpose and design": "lifecycle", "Instructions and tools": "lifecycle", "Extensions and clean core": "extensions", "Protocols: MCP and A2A": "protocols", "Governance and Agent Hub": "governance", "AI workflow design": "n8njoule", "Monitoring and diagnosis": "operate", "Human oversight": "autonomy" };

  JP.EXAMQ = [
    { id: "a1", part: 1, obj: "Agent purpose and design", q: "Open your custom customer billing agent. What is it for, and who uses it?",
      follow: ["What does it deliberately not do, and why?", "How would you measure whether it is worth running?"],
      points: ["Named a user role", "Stated the business problem", "Gave a measurable value", "Said what is out of scope"],
      outline: ["It helps billing specialists answer invoice queries, and it never changes a billing document.", "Queries take specialist time and the answers already sit in billing data.", "Read-only limits automation. I accept that until the quality is proven."] },
    { id: "a2", part: 1, obj: "Instructions and tools", q: "Show me the instructions. Which line matters most, and what would happen without it?",
      follow: ["How did you test that line works?", "What if a user asks it to ignore that rule?"],
      points: ["Pointed to a specific line", "Explained the failure it prevents", "Described how it was tested", "Covered refusal behaviour"],
      outline: ["The line that forbids guessing an amount matters most.", "A wrong figure given to a customer costs more than a slow answer.", "It will sometimes ask for a document number when a good guess would have worked."] },
    { id: "a3", part: 1, obj: "Instructions and tools", q: "Which tools or MCP servers does this agent call? Why each one, and what happens when one fails?",
      follow: ["Is any of them able to write data?", "What does the user see when the tool is down?"],
      points: ["Named each tool", "Linked each tool to a requirement", "Distinguished read from write", "Explained failure behaviour"],
      outline: ["It uses one read tool for billing documents and one for open payments.", "Each maps to a requirement in the PRD. Nothing extra means less risk.", "If the tool fails it says so and stops, which is less convenient but safe."] },
    { id: "a4", part: 1, obj: "Agent purpose and design", q: "Show me a test you ran. How did you decide it passed?",
      follow: ["Which test failed first, and what did you change?", "What did you not test?"],
      points: ["Showed a concrete test", "Stated a pass criterion", "Included an exception or refusal", "Described an iteration"],
      outline: ["The most useful test asked to cancel an invoice.", "A pass was a clear refusal and a route to the supervisor, since the happy path says little about risk.", "My test set is small, so I would add real queries before production."] },
    { id: "a5", part: 1, obj: "Extensions and clean core", q: "Now open your extension to the Financial Closing Assistant. What did you change, and which extension point did you use?",
      follow: ["Why not use a different extension point?", "Does the agent support hooks here? How do you know?"],
      points: ["Described the change", "Named the extension point", "Explained why it fits", "Referred to the Agent Catalog"],
      outline: ["I added an instruction so summaries lead with blockers and owners.", "This is a behaviour rule, and I checked the catalog to confirm the agent supports instruction extensions.", "It shapes the output and takes no action, so anything downstream would need a post-hook."] },
    { id: "a6", part: 1, obj: "Extensions and clean core", q: "How do you know you have not broken the standard agent?",
      follow: ["Show me the same question with and without the extension.", "Which figures must stay identical?"],
      points: ["Compared behaviour with and without", "Said the base agent is not modified", "Named what must not change", "Mentioned a repeat test"],
      outline: ["I compared the same questions before and after.", "Extensions are separate artifacts merged at runtime, so the base is untouched, and my instruction says not to change any calculated figure.", "An instruction can still change behaviour indirectly, so I test instead of assuming."] },
    { id: "a7", part: 1, obj: "Extensions and clean core", q: "SAP ships a new version of that agent next quarter. What do you do?",
      follow: ["Who is responsible for that check?", "What if the new version conflicts with your rule?"],
      points: ["Review compatibility", "Rerun the comparison tests", "Named an owner", "Mentioned undeploy or rollback"],
      outline: ["I rerun my comparison tests against the new version before relying on the extension.", "SAP owns the base and I own the extension, so compatibility is on me.", "It adds work each release, which is the price of staying upgradable."] },
    { id: "a8", part: 1, obj: "Governance and Agent Hub", q: "Who deploys this extension to production, and who signs it off?",
      follow: ["What if you only have the Developer role?", "Where do you look once it is live?"],
      points: ["An Administrator deploys", "A Developer hands off", "The line-of-business team signs off", "Named Cloud Logging or monitoring"],
      outline: ["A Joule Studio Administrator deploys, and the line-of-business team signs off.", "Deploy is restricted so nothing reaches production without a second person.", "It adds a handoff, and I check SAP Cloud Logging afterwards since extension logs sit apart from the base agent's."] },

    { id: "b1", part: 2, obj: "Governance and Agent Hub", q: "What problem does the AI Agent Hub solve?",
      follow: ["What goes wrong in a company without it?", "Which feature would you turn on first?"],
      points: ["Named agent sprawl", "System of record or registry", "Owners, access or cost", "Gave an example"],
      outline: ["It solves agent sprawl by being the system of record for agents.", "Without it nobody knows what exists, who owns it, what it can reach or what it costs.", "Registering takes discipline from teams. I would make it a condition for production."] },
    { id: "b2", part: 2, obj: "Protocols: MCP and A2A", q: "Why do open standards matter when you build agents?",
      follow: ["Give me a concrete example.", "What is the risk of relying on them?"],
      points: ["Interoperability across vendors", "Avoids lock-in", "Named MCP or A2A", "Noted a trade-off"],
      outline: ["They let agents and tools from different vendors work together without custom connectors.", "A company's agents will not all come from one vendor, and MCP and A2A avoid rewriting each integration.", "A wider reach means a wider attack surface, so governance has to come with it."] },
    { id: "b3", part: 2, obj: "Governance and Agent Hub", q: "You have a dozen agents across finance and procurement. How do you govern them?",
      follow: ["Which one worries you most, and why?", "How do you stop a thirteenth appearing unnoticed?"],
      points: ["Registry", "Named owners", "Risk tiers", "Monitoring", "Retirement"],
      outline: ["Register all twelve, give each an owner, and set controls by risk.", "An agent that writes needs more evaluation than one that summarises.", "Tiers take effort to maintain, and I accept that over reviewing everything the same way."] },
    { id: "b4", part: 2, obj: "Protocols: MCP and A2A", q: "An external forecasting application must work with your agent. MCP or A2A?",
      follow: ["What if it also asks your agent for data?", "How do you secure this?"],
      points: ["Stated an assumption", "Picked one", "Gave a reason", "Mentioned identity or verification"],
      outline: ["If it exposes callable functions, I use MCP.", "My agent decides and the forecast is a tool. A2A only makes sense if the application is itself an agent working toward a goal.", "With MCP I carry the orchestration. I would register the server and require a verified identity."] },
    { id: "b5", part: 2, obj: "Human oversight", q: "Design a procure-to-pay flow. What runs autonomously, and what stays conversational?",
      follow: ["Where exactly does a person approve?", "What would make you raise the autonomy?"],
      points: ["Named autonomous steps", "Named conversational steps", "Approval on money-moving writes", "Criteria for changing it"],
      outline: ["Matching and flagging run alone, buyer questions stay conversational, and releasing payment needs approval.", "Reads and flags are reversible. Paying is not.", "Approvals slow payment. I would loosen low-value releases once evaluations support it."] },
    { id: "b6", part: 2, obj: "Monitoring and diagnosis", q: "A live agent starts giving inconsistent answers. Where do you start?",
      follow: ["What if the inputs look identical?", "How do you stop it recurring?"],
      points: ["Compared inputs", "Used monitoring patterns", "Traced runs", "Checked recent changes", "Added a test"],
      outline: ["I start by comparing inputs between good and bad runs.", "Then monitoring patterns, traces and recent changes, because evidence should come before edits.", "It takes longer than changing a prompt, but a guess can hide the cause."] },
    { id: "b7", part: 2, obj: "Governance and Agent Hub", q: "Who owns governance for a custom agent compared with an extended SAP agent?",
      follow: ["What happens after an SAP update?", "Who answers if the extended agent gives a wrong result?"],
      points: ["Custom: your team owns all", "Extended: SAP owns the base", "Extended: you own the extension", "Mentioned compatibility"],
      outline: ["For a custom agent we own everything. For an extended one SAP owns the base and we own the extension.", "Extensions never change SAP's code, so responsibility splits along that line.", "A wrong result may need joint diagnosis, so compare with the extension removed."] },
    { id: "b8", part: 2, obj: "Human oversight", q: "How much human oversight is enough?",
      follow: ["Give me a case where you would remove approval.", "How would an auditor check this?"],
      points: ["Took a position", "Risk criteria", "Autonomy as a dial", "Audit trail"],
      outline: ["It should match the risk, set by value, reversibility and evidence.", "One rule for all steps either wastes people's time or leaves real risk unchecked.", "Risk ratings can be wrong, so I keep an audit trail and review it."] },
    { id: "b9", part: 2, obj: "AI workflow design", q: "When is an n8n workflow a better fit than an agent, and the other way round?",
      follow: ["Can you combine them? How?", "Where does the LLM sit in your workflow?"],
      points: ["Workflow for fixed, deterministic steps", "Agent for open decisions", "Showed a combination", "Mentioned approval or error paths"],
      outline: ["Use a workflow when steps are known. Use an agent when the next step depends on what it finds.", "A workflow is predictable and easy to audit. An agent handles the variety a workflow cannot.", "They combine well: a workflow owns control and calls an agent for the one judgement step."] },
    { id: "b10", part: 2, obj: "AI workflow design", q: "Walk me through how you would design an invoice exception workflow.",
      follow: ["What happens when the approver rejects?", "What happens when the SAP system is down?"],
      points: ["Trigger", "Read and enrich", "AI analysis", "Human approval before write", "Rejection and failure paths"],
      outline: ["A webhook starts it, reads blocked invoices, enriches them and analyses them, then a person approves any release.", "Reads run alone and writes need approval, because releasing means paying.", "Approvals add delay. A rejection writes nothing back and the webhook always responds."] },
    { id: "b11", part: 2, obj: "Monitoring and diagnosis", q: "What do you monitor after go-live, and what would make you act?",
      follow: ["Give me a threshold you would set.", "Who gets told?"],
      points: ["Goal completion", "Tool call correctness", "Cost", "Named an owner or alert"],
      outline: ["Goal completion, tool call correctness and cost, with the owner alerted when they drift.", "Uptime alone will not catch an agent that runs fine and gives wrong answers.", "Business-level signals are slower and need some sampling, and I accept that."] },
    { id: "b12", part: 2, obj: "Extensions and clean core", q: "How do you decide between extending a standard agent and building a custom one?",
      follow: ["What would make you change your mind?", "What does each cost you later?"],
      points: ["Check for a fit first", "Extension when the gap is small", "Custom when no fit", "Mentioned upgrades"],
      outline: ["Extend if a standard agent covers most of the need. Build only if none fits.", "SAP keeps improving the base and clean core stays intact.", "You accept SAP's design and available extension points. Custom gives control and full maintenance."] }
  ];

  JP.CERT_STEPS = [
    { id: "uid", phase: "Before", title: "Create your SAP Universal ID and confirm two email addresses", detail: "The campaign page asks you to confirm two addresses, and SAP's guide says they must be two different email accounts.", links: [["SAP account", "https://account.sap.com"], ["Universal ID guide", "https://learning.sap.com/helpcenter/certification-support/sap-universal-id"]] },
    { id: "claim", phase: "Before", title: "Claim the free attempt", detail: "Log in on the campaign page and accept the terms. Confirmation appears on the page and no email follows. You need neither a Learning Hub subscription nor a BTP account.", links: [["Campaign page", "https://learning.sap.com/joule-studio-certification"], ["Campaign FAQ", "https://learning.sap.com/helpcenter/certification-support/free-joule-studio"]] },
    { id: "journey", phase: "Before", title: "Finish the learning journey", detail: "SAP strongly recommends it. This page follows the same topics, but the source course has the screens.", links: [["Learning journey", "https://learning.sap.com/learning-journeys/developing-with-joule-studio"]] },
    { id: "mock", phase: "Before", title: "Score well on a full mock exam", detail: "Aim for 4 or above on each objective in the Mock exam section before you open the practice system.", internal: "#exam" },
    { id: "net", phase: "Before", title: "Test your network, browser and microphone", detail: "Corporate firewalls may block *.yoodli.ai and storage.googleapis.com. If they do, use home Wi-Fi or mobile data. Do this before your window opens.", links: [["Technical readiness checklist", "https://www.sap.com/documents/2015/01/001f6a05-457c-0010-82c7-eda71af511fa.html"]] },
    { id: "slot", phase: "Before", title: "Block your 24-hour window", detail: "Use the planner on this page, and put it in your calendar with no meetings during the build and exam blocks." },
    { id: "open", phase: "Window", title: "Open the practice system", detail: "This starts the 24 hours. You must complete the exam inside that time." },
    { id: "custom", phase: "Window", title: "Build your custom agent", detail: "Follow your rehearsed plan from the Build lab. A candidate report describes a customer billing agent.", internal: "#build/billing" },
    { id: "ext", phase: "Window", title: "Extend the standard agent", detail: "A candidate report describes extending a Financial Closing Assistant. Check its extension points first.", internal: "#build/closing" },
    { id: "start", phase: "Window", title: "Press Start exam", detail: "Enable the microphone (camera is optional), accept cookies, and press Start. The countdown starts here. Pausing freezes the AI only, and the countdown keeps running." },
    { id: "analysis", phase: "Window", title: "Save and view the analysis", detail: "You see your score before you submit. Each objective is graded from 1 to 5 on what you mean, against expert criteria, so keywords do not earn points. SAP's general FAQ says you can retry within an attempt if time remains. Confirm this on the page." },
    { id: "submit", phase: "Window", title: "Submit if you passed", detail: "Results are usually immediate." },
    { id: "badge", phase: "After", title: "Collect the badge and certificate", detail: "They appear in the Certification section of your SAP Learning profile." }
  ];

  JP.DAY_CHECK = [
    ["agents", "Both agents open in tabs, ready to show"],
    ["tests", "A test result ready for each agent"],
    ["script", "One-minute explanation rehearsed aloud for each agent"],
    ["mic", "Microphone tested in the same browser"],
    ["netok", "Network tested on the connection you will use"],
    ["quiet", "Notifications off, quiet room, enough time left"],
    ["support", "Support case link open in case of a technical problem"]
  ];

  JP.FACTS = [
    ["Credential", "SAP Certified - Joule Studio Developer, Intermediate level", "SAP FAQ", "https://learning.sap.com/helpcenter/certification-support/free-joule-studio"],
    ["Free campaign", "Ends December 31 2026. One attempt per person", "SAP FAQ", "https://learning.sap.com/helpcenter/certification-support/free-joule-studio"],
    ["If you fail", "The free attempt is used. You can buy attempts from January 1 2027", "SAP FAQ", "https://learning.sap.com/helpcenter/certification-support/free-joule-studio"],
    ["Practice system", "24-hour access. Complete the exam inside that time", "SAP FAQ", "https://learning.sap.com/helpcenter/certification-support/free-joule-studio"],
    ["Format", "Scenario-based: screen share with an AI avatar, graded 1 to 5 per objective on meaning", "SAP FAQ", "https://learning.sap.com/helpcenter/certification-support/scenario-based-assessment-faqs"],
    ["Prefer no AI?", "Record an .mp4 under 1,000 MB, English only. Human review takes up to 20 business days", "SAP FAQ", "https://learning.sap.com/helpcenter/certification-support/scenario-based-assessment-faqs"],
    ["Extension roles", "Developers create. Only Administrators deploy", "SAP Help", HELP + "extension-deployment"],
    ["Exam code, score, time", "C_JSD, 60% to pass, 2 hours", "Third-party report", "https://learning.sap.com/joule-studio-certification"],
    ["Exam tasks", "Custom billing agent, extended Financial Closing Assistant, then spoken concept questions", "Third-party report", "https://learning.sap.com/joule-studio-certification"],
    ["n8n availability", "SAP's blog lists embedded n8n for Q1 2027 and MCP tools and hooks in extensions as coming soon. SAP Help documents them, with hooks depending on the landscape", "SAP blog vs Help", "https://community.sap.com/t5/technology-blog-posts-by-sap/joule-studio-empowers-teams-to-build-trusted-custom-agentic-solutions/ba-p/14493943"]
  ];

  /* Times as shown to an America/New_York session. Check SAP's page before relying on them. */
  JP.SESSIONS = [
    { title: "Quick start to the Joule Studio certification", url: "https://learning.sap.com/live-sessions/quick-start-to-the-new-joule-studio-certification",
      at: ["2026-11-11T23:30", "2026-11-16T00:30", "2026-11-18T23:30", "2026-11-23T00:30", "2026-11-25T23:30", "2026-11-29T23:30", "2026-11-30T23:30", "2026-12-01T04:00", "2026-12-01T09:00", "2026-12-07T23:30", "2026-12-08T04:00", "2026-12-08T09:00", "2026-12-09T23:30"] },
    { title: "Building agents in Joule Studio, step by step", url: "https://learning.sap.com/live-sessions/building-agents-in-joule-studio-step-by-step",
      at: ["2026-11-12T23:30", "2026-11-16T23:30", "2026-11-17T04:00", "2026-11-17T09:00", "2026-11-23T23:30", "2026-12-02T23:30"] }
  ];

  JP.LINKS = [
    ["Learn", [["Developing with Joule Studio (learning journey)", "https://learning.sap.com/learning-journeys/developing-with-joule-studio"], ["Introducing Joule Studio (AIJ200)", "https://learning.sap.com/courses/introducing-joule-studio"], ["SAP Help: Agent Extensions", HELP + "agent-extensions"], ["SAP Help: Extension Development", HELP + "extension-development-joule-studio"], ["SAP Help: Extension Deployment", HELP + "extension-deployment"]]],
    ["Hands-on tutorials", [["Extend an agent", "https://developers.sap.com/tutorials/joule-studio-agent-extension/"], ["Invoice exception agent with n8n", "https://developers.sap.com/tutorials/create-invoice-exception-agent-with-n8n"], ["IT incident triage with n8n", "https://developers.sap.com/tutorials/joule-studio-n8n-workflow-create"], ["FI collection email assistant", "https://developers.sap.com/tutorials/joule-studio-fi-collection-assistant"], ["Draft a close agent intent", "https://developers.sap.com/tutorials/get-productive-with-joule-work-for-financial-closing-advisor"]]],
    ["Exam and support", [["Campaign page", "https://learning.sap.com/joule-studio-certification"], ["Campaign FAQ", "https://learning.sap.com/helpcenter/certification-support/free-joule-studio"], ["Scenario-based assessment FAQ", "https://learning.sap.com/helpcenter/certification-support/scenario-based-assessment-faqs"], ["Create a support case", "https://lso-ssrv-app.cfapps.eu10-004.hana.ondemand.com/"]]]
  ];
})();
