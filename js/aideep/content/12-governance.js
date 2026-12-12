/* content/12-governance.js: chapter 12, governance and the wider debate: kinds of risk, compute as a
   lever and training-compute thresholds, the EU AI Act, frontier safety policies of developers,
   provenance and watermarking, differing views on AI risk, and the question of AI welfare. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "governance",
  title: "Governance and the bigger picture",
  summary: "Kinds of risk, compute thresholds, the EU AI Act, developers' safety policies, and the disagreements that shape the field.",
  minutes: 40,
  intro:
    "Technical safety work only helps if it is used. Who decides when a model is safe enough to release, and on what evidence? This last chapter looks at the main levers of governance, at how far apart serious people are on the size of the risks, and at a question that may sound strange today: whether AI systems themselves could matter morally.",
  blocks: [
    { h: "What are the risks?" },
    {
      p: "The International AI Safety Report groups the risks of general-purpose AI into three kinds [@bengio2025report]:",
    },
    {
      cards: [
        { title: "Malicious use", text: "People using AI to cause harm: fraud and scams, non-consensual deepfakes, disinformation, cyberattacks, help with weapons." },
        { title: "Malfunctions", text: "AI that does not work as intended: wrong or biased output relied upon, and loss of control over systems that pursue goals nobody wanted (chapter 8)." },
        { title: "Systemic risks", text: "Wider effects: on jobs and the labour market, concentration of power in a few companies or countries, privacy, the environment, and the information ecosystem." },
      ],
    },
    {
      p: "Earlier work mapped many present-day harms of language models in detail, such as discrimination, misinformation and environmental cost [@weidinger2021], and warned about the costs and risks of ever-larger models trained on uncurated web text [@bender2021]. Other work focuses on catastrophic risks, including deliberate misuse, AI races between companies or countries, organisational accidents and rogue AI [@hendrycks2023]. These concerns are often presented as rivals. They share a lot: both ask who controls these systems, how they are tested, and who bears the cost when they fail.",
    },

    { h: "Compute as a lever" },
    {
      p: "Data and algorithms are hard to observe and easy to copy. The chips and data centres needed to train frontier models are not: they are physical, expensive, made by a handful of companies and countable. That makes **compute** an attractive point for governance: to see who is training large models, to allocate resources, and to enforce rules, for example through export controls on advanced chips [@sastry2024].",
    },
    {
      widget: "compute",
      title: "How big is a training run?",
      tryThis: [
        "Set a model of 70 billion parameters with compute-optimal data. Is it above the EU threshold?",
        "How many parameters does a compute-optimal model need to cross 10²⁵ FLOP? And 10²⁶?",
        "Look at the estimated GPU-hours and cost. Why does a threshold in FLOP catch only a handful of developers?",
        "A threshold on training compute is easy to measure. What does it miss? Think of a small model trained for one dangerous purpose, or a model that becomes much more capable with a better harness.",
      ],
    },

    { h: "The EU AI Act" },
    {
      p: "The EU AI Act is the first broad law on AI [@euaiact2024]. Most of it regulates *uses* of AI by risk: some practices are banned (such as social scoring by governments), \"high-risk\" uses (in hiring, education, credit or law enforcement) need risk management, documentation and human oversight, and some systems must be transparent (people must know when they talk to a chatbot or see a deepfake).",
    },
    {
      p: "It also has rules for **general-purpose AI models** themselves: technical documentation, information for developers who build on them, a policy on copyright, and a summary of the training data. Models with **systemic risk**, presumed when training used more than 10²⁵ FLOP, must in addition evaluate and mitigate those risks, including through adversarial testing, report serious incidents, and ensure cybersecurity.",
    },

    { h: "Developers' own safety policies" },
    {
      p: "Several developers have published policies that tie the safeguards they use to the capabilities their models show. Anthropic's **Responsible Scaling Policy** defines AI Safety Levels: when evaluations show a model approaching a capability threshold (for example meaningful help with weapons of mass destruction), stronger security and deployment safeguards must be in place before training further or releasing it [@anthropic2023rsp]. Google DeepMind's **Frontier Safety Framework** works with \"critical capability levels\" in a similar way [@deepmind2024fsf]. These policies rely on dangerous-capability evaluations (chapter 11) working, and they are voluntary: their strength depends on whether they are kept when they become costly.",
    },
    {
      p: "Other tools are being developed to keep track of AI-generated content. One is **watermarking**: the model slightly prefers a pseudo-random \"green list\" of tokens at each step, which is invisible to readers but statistically detectable in a long enough text [@kirchenbauer2023]. Watermarks can be weakened by paraphrasing, and only work if the model's developer applies them.",
    },

    { h: "How worried should we be?" },
    {
      p: "Experts disagree, and the disagreement is not between the informed and the uninformed.",
    },
    {
      list: [
        "Many leading researchers have argued that AI could soon surpass human abilities in many areas, that we lack the technical means to ensure such systems stay safe, and that governments should act now, for example by requiring safety cases and spending a large share of AI research on safety [@bengio2024science].",
        "Others argue that AI is a \"normal technology\": transformative, like electricity or the internet, but adopted slowly because of the time it takes organisations and society to change; its risks are best handled by the institutions we already have, and speculative scenarios distract from real problems [@narayanan2025].",
        "Agents add a further concern: harms that no one in particular intended, arising from many systems acting with little human oversight [@chan2023], and from interactions between many AI agents, which can fail in ways that single agents do not [@hammond2025].",
      ],
    },
    {
      note: "On many points, the International AI Safety Report finds that the evidence is genuinely uncertain, and that policymakers will have to make decisions before it is settled: waiting for certainty may mean acting too late, and acting early may mean acting on wrong assumptions [@bengio2025report].",
      kind: "key",
    },

    { h: "Could AI systems matter morally?" },
    {
      p: "A final question. If future AI systems were conscious, or had their own interests in a morally relevant sense, we would have obligations towards them. A group of philosophers and researchers argued that there is a realistic possibility of this in the near future, and that developers should start preparing now: acknowledge the question, assess their systems for signs of consciousness and robust agency, and make policies to treat them appropriately if needed [@long2024]. They do not claim current systems are conscious. Their point is that we should not wait until we are sure, because we may never be.",
    },
    {
      note: [
        "Earlier chapters treated AI systems as tools to be controlled, monitored, corrected and switched off.",
        "If there were a real chance that an AI system had interests of its own, would that change any of this? Which safety methods would still be fine, and which would you want to rethink?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Why is compute a useful lever for governing AI?",
          options: [
            "Because it is free",
            "Because chips and data centres are physical, concentrated and measurable",
            "Because algorithms do not matter",
            "Because it can be copied easily",
          ],
          answer: 1,
          explain: "Unlike data and algorithms, compute can be counted and controlled [@sastry2024].",
        },
        {
          q: "Above what training compute does the EU AI Act presume a general-purpose model has systemic risk?",
          options: ["10¹⁸ FLOP", "10²² FLOP", "10²⁵ FLOP", "10³⁰ FLOP"],
          answer: 2,
          explain: "10²⁵ FLOP, with extra obligations for evaluation, risk mitigation and incident reporting [@euaiact2024].",
        },
        {
          q: "What do responsible scaling policies and frontier safety frameworks have in common?",
          options: [
            "They ban large models",
            "They tie required safeguards to capability thresholds measured by evaluations",
            "They are laws",
            "They only cover image models",
          ],
          answer: 1,
          explain: "When a model approaches a dangerous capability, stronger safeguards are needed first [@anthropic2023rsp; @deepmind2024fsf].",
        },
        {
          q: "How does the watermark of Kirchenbauer and colleagues work?",
          options: [
            "A visible logo in the text",
            "The model slightly prefers a pseudo-random set of tokens, detectable statistically",
            "A hidden message in the first word",
            "It stores every answer in a database",
          ],
          answer: 1,
          explain: "Invisible to readers, detectable in longer texts, weakened by paraphrasing [@kirchenbauer2023].",
        },
        {
          q: "What does the paper \"Taking AI welfare seriously\" argue?",
          options: [
            "That current AI systems are conscious",
            "That there is a realistic possibility of morally relevant AI systems soon, so developers should prepare now",
            "That AI welfare is impossible",
            "That AI systems should vote",
          ],
          answer: 1,
          explain: "They argue for preparing under uncertainty, without claiming current systems are conscious [@long2024].",
        },
      ],
    },
  ],
});
