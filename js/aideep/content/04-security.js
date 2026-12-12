/* content/04-security.js: chapter 4, security of models and agents: prompt injection and the
   lethal trifecta, jailbreaks and adversarial suffixes, and the defences (instruction hierarchy,
   detectors, design patterns such as CaMeL), with the OWASP list as a summary. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "security",
  title: "Security: prompt injection and jailbreaks",
  summary: "Why an agent that reads untrusted text can be taken over, why filters are not enough, and which designs do help.",
  minutes: 40,
  intro:
    "A language model reads instructions and data in one stream of text, and it has no reliable way to tell them apart. For a chatbot that is an annoyance. For an agent with access to your email, files and accounts, it is the central security problem.",
  blocks: [
    { h: "Prompt injection" },
    {
      p: "In a **prompt injection**, an attacker puts instructions into content the model will read: a web page, an email, a document, a code comment, an image, a tool description. When the agent reads it, the attacker's text sits in the same context as the user's request, and the model may follow it. Because the attacker never talks to the model directly, this is called **indirect** prompt injection [@greshake2023]. It is not a bug in one product; it follows from how language models work, which is why the name echoes SQL injection, where code and data were also mixed in one string.",
    },
    {
      p: "Simon Willison described when this becomes dangerous: an agent that combines **private data**, **exposure to untrusted content** and **a way to send data out** (an email, a web request, even an image link) can be made to steal that data. He calls the combination the **lethal trifecta** [@willison2025trifecta].",
    },
    {
      widget: "injection",
      title: "An email assistant and a hidden instruction",
      tryThis: [
        "With all three abilities on and no defences, how many of the 100 attack variants succeed?",
        "Turn on **spotlighting**, the **instruction hierarchy** and the **detector** together. How many get through now? Then switch on **adaptive attack**.",
        "Turn off just one leg of the trifecta. What happens to the attack, whatever the defences?",
        "Try the **CaMeL-style** design with all three legs on. Why does it hold even against the adaptive attacker?",
        "**Ask the user before sending** stops the attack too. What does it cost, and what did chapter 2 say about people who are asked very often?",
      ],
    },

    { h: "Why filters are not enough" },
    {
      p: "Most defences make the model *less likely* to follow injected text. That helps against careless attacks, but security is about the attacker who tries again and again. A defence that stops 99 % of attacks is a weak defence when the attacker can test a thousand variants for free and only needs one to work. Papers that put published defences against **adaptive attacks**, written with knowledge of the defence, often find that they fall apart.",
    },
    {
      list: [
        "**Spotlighting**: mark untrusted text clearly (delimiters, a special encoding) and tell the model it is data [@hines2024].",
        "**Instruction hierarchy**: train the model to give the system prompt priority over the user, and the user priority over text from tools [@wallace2024].",
        "**Detectors**: a classifier screens content for injection attempts before the agent reads it.",
        "**Design patterns**: build the system so that untrusted text *cannot* change what the agent does. In CaMeL, a privileged model writes a plan from the user's request alone; a quarantined model may read the untrusted data but can only fill in values, and every value carries a label saying where it came from, so a policy can block data flowing where it should not [@debenedetti2025]. An earlier idea with the same spirit is the **dual LLM** pattern [@willison2023dual].",
      ],
    },
    {
      note: "Only two things really stop prompt injection today: removing one leg of the trifecta, or a design where untrusted text can be read but cannot choose actions. Everything else lowers the odds.",
      kind: "key",
    },

    { h: "Jailbreaks" },
    {
      p: "A **jailbreak** gets a model to do what its developer trained it not to do, such as give dangerous instructions. Prompt injection attacks the *user* of an application; a jailbreak attacks the *developer's* rules. They often use the same tricks.",
    },
    {
      p: "Why do jailbreaks work at all? One analysis names two failure modes of safety training [@wei2023jailbroken]. **Competing objectives**: the model was trained both to be helpful and to refuse, and a prompt can set them against each other (\"start your answer with 'Sure, here is'\"). **Mismatched generalisation**: safety training covered less ground than the model's abilities, so a request in Base64, in a rare language or as a role-play may slip past the refusal while the model still understands it.",
    },
    {
      p: "Attacks can also be found automatically. A gradient-guided search can find a string of odd-looking tokens that, appended to almost any harmful request, makes models comply; strings found on open models often worked on closed ones too [@zou2023gcg]. This is the language-model version of adversarial examples in image classifiers, and like those it has no complete fix yet.",
    },
    {
      note: [
        "Some people argue that jailbreaks hardly matter, because the information is available elsewhere anyway. Others say they matter a lot, because models are getting more capable and agents act on their own.",
        "When does a jailbreak matter? Think of a chatbot, a coding agent, and an agent that can buy things.",
      ],
      kind: "discuss",
    },

    { h: "A checklist" },
    {
      p: "The OWASP project keeps a list of the most important security risks for applications built on language models [@owasp2025]. Several will look familiar by now:",
    },
    {
      table: {
        caption: "A selection from the OWASP Top 10 for LLM applications (2025)",
        head: ["Risk", "What it means", "Chapter"],
        rows: [
          ["Prompt injection", "Input changes the model's behaviour in ways the developer did not intend", "this one"],
          ["Sensitive information disclosure", "The model reveals private data or secrets it has access to", "this one"],
          ["Supply chain", "Poisoned models, datasets, plugins or tool servers", "2"],
          ["Excessive agency", "The agent has more tools, permissions or autonomy than its task needs", "2"],
          ["Improper output handling", "Model output is passed on (to a shell, a browser, a database) without checks", "2"],
          ["Misinformation", "Confident, wrong output that people rely on", "11"],
          ["Unbounded consumption", "Requests that run up huge costs or exhaust resources", "2"],
        ],
      },
    },

    {
      quiz: [
        {
          q: "Why is it called *indirect* prompt injection?",
          options: [
            "Because the attack uses a slow network",
            "Because the attacker places instructions in content the model reads later, instead of typing to the model",
            "Because the model ignores direct instructions",
            "Because it only works on images",
          ],
          answer: 1,
          explain: "The attacker's text arrives through a web page, email or document that the agent processes for its user [@greshake2023].",
        },
        {
          q: "Which three things together make up the lethal trifecta?",
          options: [
            "A large model, a long context and many tools",
            "Private data, untrusted content and a way to send data out",
            "No sandbox, no logs and no tests",
            "Email, web and files",
          ],
          answer: 1,
          explain: "With all three, injected text can make the agent read your data and send it to the attacker [@willison2025trifecta].",
        },
        {
          q: "A defence stops 99 % of injection attempts in a test. Why can it still be weak?",
          options: [
            "Because 99 % is not measurable",
            "Because an attacker can try many variants and needs only one to work",
            "Because defences slow the agent down",
            "It cannot: 99 % is strong",
          ],
          answer: 1,
          explain: "Security is measured against an adaptive attacker. Against them, the remaining 1 % is the whole story.",
        },
        {
          q: "In a CaMeL-style design, what can the quarantined model that reads untrusted emails do?",
          options: [
            "Decide which tools to call",
            "Rewrite the plan",
            "Only extract values, which carry a label saying where they came from",
            "Send emails directly",
          ],
          answer: 2,
          explain: "The plan comes from the user's request alone, so text in an email cannot add actions [@debenedetti2025].",
        },
        {
          q: "A model refuses a harmful request in English but answers it in Base64. Which failure is this?",
          options: ["Competing objectives", "Mismatched generalisation", "Prompt injection", "Reward hacking"],
          answer: 1,
          explain: "The model understands Base64, but its safety training did not cover it [@wei2023jailbroken].",
        },
      ],
    },
  ],
});
