/* content/01-agents.js: chapter 1, from model to agent: what an agent is, the agent loop, tools,
   workflows against agents, planning and reflection, why long tasks are hard, and what changes
   when a model can act. Block types: see js/ai/app.js; markup and [@source]: js/ai/core.js. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "agents",
  title: "From model to agent",
  summary: "The agent loop, tools, workflows against agents, planning and reflection, and why long tasks are hard.",
  minutes: 45,
  intro:
    "A language model on its own only writes text. Put it in a loop, give it tools and let it see the results, and it can do things: fix code, book a trip, run an experiment. That small change, from answering to acting, is what people mean by **agentic AI**. It is also where many of the hard questions of this course start.",
  blocks: [
    { h: "What makes something an agent" },
    {
      p: "In the classic textbook definition an **agent** is anything that perceives its environment and acts on it, chosen to do well on some measure of performance [@russell2021aima]. A thermostat fits; so does a chess program. What is new is that the decision-making part is now a large language model, which brings broad knowledge and the ability to follow instructions written in ordinary language.",
    },
    {
      p: "A modern LLM agent has four parts. The **model** decides what to do next. **Tools** let it act: run code, search, read and write files, call an API. The **environment** is everything the tools touch, and it answers back. The **harness** (sometimes called the scaffold) is the program around the model: it sends the context to the model, runs the tools the model asks for, puts the results back, and decides when to stop. The next chapter is about the harness.",
    },
    {
      cards: [
        { title: "Model", text: "Reads the whole context, writes either an answer or a request to use a tool." },
        { title: "Tools", text: "Described to the model by name, purpose and parameters (often as JSON Schema). The model writes the call; it never runs anything itself." },
        { title: "Environment", text: "Files, a browser, a database, other people. It changes, and it can surprise the agent." },
        { title: "Harness", text: "The loop: call the model, run tools, add results, check limits and permissions, repeat." },
      ],
    },

    { h: "The agent loop" },
    {
      p: "The ReAct pattern made this loop popular: the model alternates **reasoning** (writing down what it thinks) and **acting** (calling a tool), and every tool result becomes an **observation** that the next step can use [@yao2022react]. Models are now trained to write tool calls in a fixed format, and to decide for themselves when a tool helps [@schick2023]. The loop ends when the model writes an answer without a tool call, or when the harness runs out of budget.",
    },
    {
      widget: "agentloop",
      title: "Step through a coding agent",
      tryThis: [
        "Press **Next step** and watch which part of the loop is active. Count how often the model is called.",
        "Watch *Tokens read in total*: every call reads the whole context again. Why does that grow faster than the context itself?",
        "Turn on **A tool fails once**. The agent has to notice the error and try something else. Where would a weaker agent go wrong?",
        "Turn off **The agent checks its work** and run to the end. The agent says it is done, and it is wrong. Which rule in the harness or the system prompt would prevent this?",
      ],
    },
    {
      note: "The model in the loop is the same kind of model as in a chat. What changes is that its outputs **have effects**, and that it works for many steps with little human checking. Almost everything in this course follows from those two facts.",
      kind: "key",
    },

    { h: "Workflows and agents" },
    {
      p: "Not every system that uses a language model needs to be an agent. A useful distinction [@anthropic2024agents]: in a **workflow**, the program decides the steps and calls the model at fixed points (first summarise, then translate, then check). In an **agent**, the model decides the steps itself. Workflows are cheaper, faster and easier to test; agents are flexible and can handle tasks nobody planned for. Good practice is to start with the simplest thing that works, and only give the model more freedom when it is needed.",
    },
    {
      table: {
        caption: "Common patterns, from fixed to free",
        head: ["Pattern", "Who decides the steps", "Example"],
        rows: [
          ["Prompt chain", "the programmer", "write an outline, check it, then write the text"],
          ["Router", "the model picks one of a few fixed paths", "send a question to billing, technical support or sales"],
          ["Orchestrator and workers", "a model splits the task, other model calls do the parts", "change ten files, one worker per file"],
          ["Evaluator–optimiser", "one model writes, another criticises, repeat", "translation with a reviewer"],
          ["Autonomous agent", "the model, step by step, using tools", "fix a bug in an unknown codebase"],
        ],
      },
    },

    { h: "Planning, reflection and memory" },
    {
      p: "Three ideas come back in most agent designs. **Planning**: write down a plan before acting, and revise it when an observation contradicts it. **Reflection**: after a failure, write a short lesson (\"the tests are in tests/, not test/\") and keep it in the context for the next attempt; Reflexion showed that this verbal feedback improves later attempts without changing any weights [@shinn2023]. **Memory**: store what was learned outside the context window (in files or a database) and fetch it when needed. *Generative agents* simulated a small town of characters who remembered, reflected and planned their days [@park2023]; *Voyager* let an agent in Minecraft build a growing library of skills written as code [@wang2023voyager]. A survey collects many more designs [@wang2023survey].",
    },
    {
      note: "None of these tricks changes the model. They change what is in its context. That is both their strength (cheap, fast, no training) and their limit (the model must still read and use what is there).",
      kind: "think",
    },

    { h: "Why long tasks are hard" },
    {
      p: "A task of many steps fails if any one step fails badly. If each step goes right with probability *p*, a task of *n* independent steps goes right with probability *pⁿ*: 95 % per step sounds good, but 95 % to the power 20 is only 36 %. Checking work helps a lot, because a mistake that is noticed can be repaired.",
    },
    {
      widget: "compound",
      title: "Errors compound over many steps",
      tryThis: [
        "With checking off, find the per-step success needed for a 20-step task to succeed 90 % of the time.",
        "Turn on noticing mistakes (say 70 %) with one retry. How many steps can the agent now take before half of all tasks fail?",
        "Real steps are not independent: one mistake often causes the next. Would that make the curve better or worse than this model?",
      ],
    },
    {
      p: "This simple picture matches a real measurement. METR measured the length of tasks (in the time a skilled person needs) that agents complete half of the time; success falls steadily as tasks get longer, and the length that agents can handle has been doubling roughly every seven months [@kwa2025]. Chapter 11 looks at that trend and how far it can be trusted. Benchmarks such as SWE-bench, with real issues from open-source projects, are how such progress is measured [@jimenez2023].",
    },

    { h: "What changes when models act" },
    {
      p: "An agent's mistakes are no longer just wrong words: they are deleted files, sent emails and spent money. Agents also run for longer with less supervision, and they can be pointed at goals that their users did not fully specify. Researchers have argued that harms grow with how **agentic** a system is: how much it pursues goals on its own, over long horizons, with direct effects in the world, while its behaviour is hard to predict [@chan2023]. Practical proposals include checking whether a task suits an agent at all, limiting what actions it can take, making its actions visible and traceable, keeping a person able to interrupt, and being able to shut it down [@shavit2023].",
    },
    {
      list: [
        "**Errors become actions**: a wrong guess can now change the world, sometimes irreversibly.",
        "**Less oversight per decision**: a person may approve the task once, and the agent then takes hundreds of steps.",
        "**New attack surface**: everything the agent reads can try to give it instructions (chapter 4).",
        "**Many agents together**: agents negotiating, competing or colluding with other agents raise their own problems, from miscoordination to collusion [@hammond2025].",
      ],
    },
    {
      note: [
        "An agent books flights for its user. It finds a much cheaper ticket on a site that requires creating an account and agreeing to terms of service that the user never saw.",
        "Should the agent go ahead? What should it be allowed to agree to on someone else's behalf, and who is responsible if it goes wrong?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "What does the harness of an agent do?",
          options: [
            "It trains the model's weights during the task.",
            "It runs the loop: sends the context to the model, runs the tools it asks for, and adds the results to the context.",
            "It is the tool that the model uses to search the web.",
            "It checks the model's grammar before an answer is shown.",
          ],
          answer: 1,
          explain: "The model only writes text, such as a tool call. The harness turns that into action and feeds the result back. Nothing about the weights changes during a run.",
        },
        {
          q: "In a ReAct-style agent, where does an observation come from?",
          options: ["From the model's own reasoning", "From the result of a tool call, added to the context", "From the training data", "From the user, after every step"],
          answer: 1,
          explain: "Reason, act, observe: the observation is what the environment answered to the action [@yao2022react].",
        },
        {
          q: "Each step of a 30-step task goes right with probability 0.97, independently. About how likely is the whole task to succeed?",
          options: ["About 97 %", "About 75 %", "About 40 %", "About 3 %"],
          answer: 2,
          explain: "0.97³⁰ ≈ 0.40. Small error rates add up over long tasks, which is why checking and recovery matter so much for agents.",
        },
        {
          q: "When is a fixed workflow usually a better choice than an autonomous agent?",
          options: [
            "When the steps are known in advance and the task must be cheap, fast and predictable",
            "When nobody knows which steps the task needs",
            "Never: agents are always better",
            "Only when the model is very small",
          ],
          answer: 0,
          explain: "Workflows are easier to test and cheaper; give the model freedom to choose its own steps only when the task needs it [@anthropic2024agents].",
        },
        {
          q: "Reflexion improves an agent's later attempts by …",
          options: [
            "training the weights on its mistakes overnight",
            "writing short lessons from failures into its context for the next attempt",
            "making the model larger",
            "removing tools that failed",
          ],
          answer: 1,
          explain: "The lessons are text in the context: \"verbal reinforcement\", with no change to the weights [@shinn2023].",
        },
      ],
    },
  ],
});
