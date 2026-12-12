/* content/02-harness.js: chapter 2, the harness around the model: the system prompt, tool design,
   the context window and context engineering, memory and retrieval, sub-agents, permissions and
   sandboxes, people in the loop, and logging. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "harness",
  title: "The harness: everything around the model",
  summary: "Context engineering, tool design, memory, sub-agents, permissions, sandboxes and keeping a person in charge.",
  minutes: 50,
  intro:
    "Two agents can use the very same model and behave completely differently. The difference is the **harness**: the program that decides what the model sees, which tools it has, what it is allowed to do, and when a person is asked. Building a good harness is a large part of building a good agent, and much of the safety of an agent lives here too.",
  blocks: [
    { h: "What the model sees: the context" },
    {
      p: "At every step the model reads one long text, its **context**: a system prompt (who it is, how to behave, the rules), the definitions of its tools, the conversation so far, and every tool call and result. The model has no other memory. Whatever is not in the context, it does not know at that moment.",
    },
    {
      p: "The context window is limited, and filling it is not free: every model call reads the whole context again, so a long session costs much more than its length suggests. Long contexts are also used unevenly: models find information at the start and the end of a long context more reliably than in the middle [@liu2023lost]. **Context engineering** is the craft of putting the right information in the window, in a form the model uses well, and keeping the rest out [@anthropic2025context].",
    },
    {
      widget: "context",
      title: "Keep an agent's context under control",
      tryThis: [
        "With **do nothing**, at which turn does the run fail with a 32k window? And with 128k?",
        "Compare **drop the oldest turns** with **compact**. Which facts survive each? Why does compaction keep F1 and F3 but lose F2?",
        "Turn on **sub-agents**. The context stays much smaller. What does the main agent lose when a helper reads the big log for it?",
        "Turn on **the notes file**. Which strategy now remembers all three facts with the smallest window?",
        "Look at *tokens read over the whole session*. Which strategy is cheapest, and is it also the one that remembers most?",
      ],
    },
    {
      list: [
        "**Compaction**: when the context is nearly full, summarise the old part and continue from the summary. Instructions from the user must survive; details of old tool output usually do not.",
        "**Trimming tool results**: keep the fact that a tool ran, drop most of its long output once it is no longer needed.",
        "**Retrieval**: keep documents outside the context and fetch only the relevant pieces when needed (retrieval-augmented generation [@lewis2020]).",
        "**Memory files**: let the agent write notes, a to-do list or lessons to a file, and read them back later. Some designs manage memory like an operating system manages RAM and disk [@packer2023].",
        "**Sub-agents**: give a helper its own fresh context for a big sub-task (search a codebase, read a long log), and take back only its short report.",
      ],
    },

    { h: "Tools are an interface for a model" },
    {
      p: "A tool is described to the model with a name, a description and its parameters. The model chooses tools from these descriptions alone, so they deserve the same care as a user interface for people. Clear names, one obvious tool per job, helpful error messages (\"file not found; did you mean src/app.py?\") and outputs that are short and to the point make an agent noticeably better. The **Model Context Protocol** is an open standard for offering tools and data to agents, so that one tool server can be used by many different agents [@mcp2024].",
    },
    {
      note: "A tool's description is text that goes into the model's context. If a tool comes from someone you do not trust, its description can contain instructions too. Chapter 4 shows why that matters.",
      kind: "careful",
    },

    { h: "Permissions and sandboxes" },
    {
      p: "A harness decides which actions run automatically, which need a person's approval, and which are never allowed. That is a trade-off. Asking for everything is safe on paper but slow, and people who are asked dozens of times start approving without reading: **approval fatigue**. Allowing everything is fast and dangerous. A **sandbox** changes the trade-off: if the agent runs in an isolated container that can only see the project folder and reach a short list of websites, many mistakes become harmless, and fewer questions are needed.",
    },
    {
      widget: "permissions",
      title: "Set the rules for a coding agent",
      tryThis: [
        "Start from **allow everything**. Which harmful actions get through?",
        "Start from **ask for everything**. Nothing harmful is certain to get through, but how many questions does the person get, and how alert are they by the last one?",
        "Find settings with no needed action denied, no more than five questions, and (almost) nothing harmful getting through. Did you need the sandbox?",
        "The sandbox cannot help with one harmful action. Which one, and why not?",
      ],
    },
    {
      p: "Good practice follows old security principles. **Least privilege**: give the agent only the access the task needs. **Defence in depth**: rules, a sandbox, and a person for the actions that cannot be undone. **Reversibility**: prefer actions that can be undone (a new branch rather than a force push, a draft rather than a sent email). Testing agents in a simulated environment before giving them real tools helps find risky behaviour early [@ruan2023].",
    },

    { h: "People in the loop" },
    {
      p: "Where a person is asked matters as much as whether they are asked. A question at the right moment (\"I am about to push to main; here is the diff\") is useful. A stream of questions about harmless reads trains people to click *yes*. Good harnesses ask about **consequential and irreversible** actions, show exactly what will happen, and let the person interrupt or stop the agent at any time [@shavit2023].",
    },
    {
      note: [
        "A company lets an agent answer customer emails. It may promise refunds up to €50 without asking anyone.",
        "What could go wrong with this rule? What would you log, and who should read those logs?",
      ],
      kind: "discuss",
    },

    { h: "Seeing what the agent did" },
    {
      p: "Agents make many decisions without anyone watching, so a harness should keep a **trace**: every model call, tool call and result, with times and costs. Traces are how bugs get found, how agents get evaluated (chapter 11), and how a monitor (perhaps another model) can watch for unsafe behaviour as it happens (chapter 9). An agent whose actions cannot be traced afterwards cannot really be held to account.",
    },

    {
      quiz: [
        {
          q: "Why does a long agent session cost more than its final context length suggests?",
          options: [
            "Because tools are expensive to run",
            "Because every model call reads the whole context again, so the total read grows much faster than the context",
            "Because the model gets slower as it learns",
            "Because the system prompt is sent only once",
          ],
          answer: 1,
          explain: "Twenty calls with an average context of 50,000 tokens read a million tokens. Compaction, trimming and sub-agents all reduce this.",
        },
        {
          q: "What does compaction usually lose?",
          options: ["The system prompt", "The user's instructions", "Details from old tool output", "The tool definitions"],
          answer: 2,
          explain: "A good summary keeps the goal and the user's instructions; details buried in an old log or file are easy to lose. A notes file can keep them.",
        },
        {
          q: "Information in the middle of a very long context is …",
          options: ["used as well as anything else", "used less reliably than information at the start or end", "always ignored", "only used by sub-agents"],
          answer: 1,
          explain: "\"Lost in the middle\" [@liu2023lost]: one more reason to keep contexts focused.",
        },
        {
          q: "Why can asking a person to approve every action make an agent less safe?",
          options: [
            "Because people approve on autopilot when they are asked very often",
            "Because the agent learns to avoid people",
            "Because approvals are slow to send",
            "It cannot: more questions are always safer",
          ],
          answer: 0,
          explain: "Approval fatigue: the important question gets the same quick *yes* as the fifty harmless ones before it.",
        },
        {
          q: "Which harmful action does a sandbox (project folder only, allowlisted network) NOT contain?",
          options: ["Deleting files outside the project", "Reading secret files in the home folder", "Force-pushing to the shared repository", "Sending data to an unknown website"],
          answer: 2,
          explain: "A push the agent is allowed to make reaches the real, shared repository by design. That needs a rule (deny, or ask) rather than isolation.",
        },
      ],
    },
  ],
});
