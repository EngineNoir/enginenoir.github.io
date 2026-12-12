/* content/09-oversight.js: chapter 9, supervising systems that may know more than we do: scalable
   oversight (debate, recursive reward modelling, iterated amplification, sandwiching),
   weak-to-strong generalisation, and AI control (trusted monitoring, auditing, deferring). */
window.AI = window.AI || {};

AI.chapters.push({
  id: "oversight",
  title: "Oversight and control",
  summary: "How a weaker overseer can check a stronger system, and how to stay safe even if a model is not aligned.",
  minutes: 45,
  intro:
    "Learning from human feedback (chapter 7) only works when people can tell good answers from bad ones. What happens when a model writes code too long to review, or argues about a field the raters do not know? This chapter looks at two answers. **Scalable oversight** tries to make human judgement stretch further. **AI control** asks how to stay safe even if the model is secretly working against us.",
  blocks: [
    { h: "The oversight problem" },
    {
      p: "Supervision gets harder as models get more capable: raters miss subtle bugs, cannot verify claims about research, and can be persuaded by confident wrong answers. Training on their judgements then rewards answers that *look* right to them. Concrete research on this problem started with proposals in a 2016 paper [@amodei2016]; several approaches have been developed since.",
    },

    { h: "Debate" },
    {
      p: "In **debate**, two AI systems argue opposite sides before a human judge. The hope is that it is harder to lie convincingly than to refute a lie: each debater has an incentive to point out the other's mistakes, so the judge only has to evaluate the single most important disagreement, not the whole argument [@irving2018]. In complexity-theory terms, a judge who can only check small steps can, through debate, decide much harder questions.",
    },
    {
      widget: "debate",
      title: "Find the lie with one check",
      tryThis: [
        "Two debaters disagree about the total of 16 numbers. You can check only one addition yourself. If you picked one at random, what would your chance of catching the liar be?",
        "Ask about the halves. They must disagree about at least one. Follow that disagreement down. How many questions did you need?",
        "Start a new debate and play again. Is it always the same number of questions? Why?",
        "This works because every claim can be split into smaller claims that can be checked. What kinds of questions in real life cannot be split like that?",
      ],
    },
    {
      p: "Experiments with real models have given mixed but encouraging results. In one study, judges who could not read a story themselves answered questions about it more accurately when two models debated than when one model argued alone, and more so when the debaters were more persuasive [@khan2024].",
    },

    { h: "Breaking tasks down" },
    {
      list: [
        "**Recursive reward modelling**: use AI assistants, trained with oversight on easier tasks, to help people evaluate harder tasks, and repeat [@leike2018].",
        "**Iterated amplification**: a person who can call many copies of the current model to help on sub-questions is stronger than either alone; train the model to imitate that team, and repeat [@christiano2018ida].",
        "**Sandwiching**: to test such methods now, choose tasks where the model is better than ordinary people but worse than experts. Can non-experts, with the method's help, supervise the model as well as experts would [@bowman2022]?",
      ],
    },

    { h: "Weak-to-strong generalisation" },
    {
      p: "One way to study the future problem today: use a **small** model to supervise a **large** one. OpenAI fine-tuned GPT-4-level models on labels produced by much smaller models. The strong students did better than their weak teachers, recovering part of the gap to training on true labels, so they did not simply copy the teachers' mistakes. But they recovered far from all of it [@burns2023]. If future humans are the weak teachers, that remaining gap is the problem.",
    },

    { h: "AI control: safety without trust" },
    {
      p: "Alignment tries to make a model *want* the right things. **AI control** takes a different stance: assume the most capable model might be misaligned and trying to cause harm, and design the deployment so that it cannot succeed even if it tries [@greenblatt2024control]. Control is evaluated like a security system: a **red team** plays the model and searches for the best attack; a **blue team** designs the protocol.",
    },
    {
      p: "In the original experiments, a strong untrusted model (GPT-4) solves programming problems, and might insert backdoors (code that passes the tests but fails on a secret input). The blue team has a weaker **trusted** model (GPT-3.5) and a small budget of trusted human labour. A simple protocol: the trusted model rates how suspicious each solution looks; humans **audit** the most suspicious few; for the next most suspicious ones, the protocol uses the trusted model's own (worse) solution instead (**defer to trusted**).",
    },
    {
      widget: "control",
      title: "Run a control protocol against a red team",
      tryThis: [
        "With the defaults, what is the red team's best plan: many backdoors or very few? Why?",
        "Set *defer* to **0 %**. How safe is the protocol with auditing alone? Now raise it step by step. What does each step cost in usefulness?",
        "Look at the safety-usefulness chart. Where would you set the protocol if one backdoor in production were a disaster?",
        "Make the trusted monitor better (raise d). Which helps more: a better monitor, or twice the audit budget?",
      ],
    },
    {
      p: "Control has an attractive property: it does not require solving alignment or understanding the model's internals. It requires that monitoring and auditing are strong enough relative to the model's ability to sneak something past them, which is likely to get harder as models get more capable. Reading the chain of thought of a reasoning model (chapter 3) is one of the most promising monitoring signals available today [@korbak2025].",
    },
    {
      note: "Control and alignment are complements, not rivals. Alignment lowers the chance that a model attacks; control limits the damage if it does. Security engineering works the same way: you hire trustworthy people and still keep logs and locks.",
      kind: "key",
    },
    {
      note: [
        "AI control assumes that an AI might be working against us, and treats it as an adversary.",
        "Is that a reasonable stance towards current models? Does it change if models might have interests of their own (chapter 12)?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Why can debate help a judge who cannot check the whole argument?",
          options: [
            "Because the debaters agree with each other",
            "Because the honest debater can point the judge to the one step where the liar's argument fails",
            "Because the judge sees the answer key",
            "Because longer arguments are more convincing",
          ],
          answer: 1,
          explain: "The judge only evaluates the key disagreement [@irving2018].",
        },
        {
          q: "Sixteen numbers are added in 15 additions. Following the disagreement down, at most how many questions do you need before your one check?",
          options: ["15", "8", "4", "1"],
          answer: 2,
          explain: "Each question halves the range: 16 → 8 → 4 → 2 → 1 numbers, so 4 questions.",
        },
        {
          q: "What did the weak-to-strong experiments find?",
          options: [
            "Strong students only copied the weak teachers",
            "Strong students beat their weak teachers, but recovered only part of the gap to true labels",
            "Weak teachers made strong students worse than the teachers",
            "Strong students reached full performance",
          ],
          answer: 1,
          explain: "Encouraging but incomplete [@burns2023].",
        },
        {
          q: "What does AI control assume?",
          options: [
            "That the model is aligned",
            "That the model might be misaligned and trying to cause harm",
            "That humans are not involved",
            "That all models are weak",
          ],
          answer: 1,
          explain: "The protocol must be safe even against a model that is actively trying to subvert it [@greenblatt2024control].",
        },
        {
          q: "In trusted monitoring, what does *defer to trusted* mean?",
          options: [
            "Ask a human for every task",
            "For suspicious solutions, use the weaker trusted model's own solution instead",
            "Let the strong model check itself",
            "Stop the deployment",
          ],
          answer: 1,
          explain: "It throws away some useful work in exchange for safety: the safety-usefulness trade-off.",
        },
      ],
    },
  ],
});
