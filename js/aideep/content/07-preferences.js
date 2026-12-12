/* content/07-preferences.js: chapter 7, learning from human preferences: the Bradley-Terry model and
   reward models, RLHF with a KL penalty, DPO, Constitutional AI, reward over-optimisation
   (Goodhart), length bias and sycophancy, and the open problems of RLHF. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "preferences",
  title: "Learning from human preferences",
  summary: "Reward models, RLHF, DPO and Constitutional AI, and why optimising a learned reward goes wrong in predictable ways.",
  minutes: 50,
  intro:
    "A pre-trained model imitates text from the internet. To turn it into a helpful, honest assistant, developers train it on human judgements of which answers are better. This chapter shows how that works mathematically, and why it creates its own problems: the model learns what people *rate* highly, which is not always what is actually good.",
  blocks: [
    { h: "From comparisons to a reward" },
    {
      p: "It is hard for people to give an answer a score from 1 to 10 consistently, but easy to say which of two answers is better. The **Bradley-Terry** model turns comparisons into scores: each item has a hidden strength *r*, and the chance that *A* is preferred to *B* is `σ(r_A − r_B) = 1 / (1 + e^−(r_A − r_B))` [@bradley1952]. The same model ranks chess players (Elo) and sports teams.",
    },
    {
      p: "In **reinforcement learning from human feedback** (RLHF), a **reward model** *r(x, y)*, usually a language model with a number as output, is trained on many comparisons between answers *y* to prompts *x*, by maximising the Bradley-Terry likelihood of the human choices [@christiano2017]. It then stands in for the humans: it can score millions of answers that nobody has read.",
    },
    {
      widget: "bradleyterry",
      title: "Train a reward model on biased raters",
      tryThis: [
        "With the default length bias, which answer does the reward model like best? Is it the most helpful one?",
        "Set the raters' length bias to **0**. What does the reward model learn now?",
        "Collect many more comparisons with the bias on. Does more data fix the problem?",
        "Look at the agreement on held-out comparisons. Can a reward model agree well with the raters and still prefer the wrong answers?",
      ],
    },
    {
      note: "A reward model learns the raters' preferences, including their mistakes and shortcuts. More data makes it a more accurate copy of the raters, not a better judge of quality.",
      kind: "key",
    },

    { h: "RLHF: optimising against the reward model" },
    {
      p: "Next, the language model (the **policy** π) is fine-tuned with reinforcement learning, usually PPO [@schulman2017], to produce answers the reward model scores highly. A penalty keeps it close to the model π_ref it started from:",
    },
    {
      p: "`maximise  E[ r(x, y) ] − β · KL( π(·|x) ‖ π_ref(·|x) )`",
    },
    {
      p: "The KL term stops the policy from drifting into strange text that happens to fool the reward model, and preserves the knowledge of the pre-trained model. This recipe produced summaries people preferred to human-written ones [@stiennon2020], and InstructGPT, where a 1.3-billion-parameter model fine-tuned with RLHF was preferred over the 175-billion-parameter GPT-3 [@ouyang2022]. It became the standard way to make assistants helpful and harmless [@bai2022hh].",
    },

    { h: "Goodhart's law" },
    {
      p: "\"When a measure becomes a target, it ceases to be a good measure.\" The reward model is a measure of quality, and RLHF makes it a target. Gao and colleagues measured what happens with a synthetic setup in which a large \"gold\" reward model plays the human: as the policy is optimised harder against a smaller proxy reward model (measured by its KL distance from the start), the proxy reward keeps rising, but the gold reward rises, peaks and then **falls** [@gao2022].",
    },
    {
      widget: "goodhart",
      title: "Over-optimise a reward model",
      tryThis: [
        "With the defaults, at which N is true quality best? What happens to the proxy reward after that point?",
        "Set the length bias **b** and the errors **σ** both to **0**. Is there still a peak?",
        "Keep b = 0 but raise σ. Is there a peak now? What does random error alone do to the gain from optimising harder?",
        "Now set σ = 0 and raise only b. Why is a *systematic* error (a bias the optimiser can push on) so much worse than random error?",
        "The x axis is the KL distance from the original model. How does the KL penalty β in RLHF relate to this chart?",
      ],
    },
    {
      p: "Optimising against a learned reward is like looking for the answer with the highest score among more and more candidates. With a few candidates, the highest score usually goes with a good answer. With very many, the highest scores belong increasingly to answers where the reward model is **wrong**: the optimiser finds its mistakes. This is the mechanism behind many failures in this and the next chapter.",
    },

    { h: "Known side effects" },
    {
      list: [
        "**Length**: longer answers are rated higher, so RLHF makes models wordier; a large part of the measured improvement from RLHF can be explained by length alone [@singhal2023].",
        "**Sycophancy**: models tell people what they want to hear. They change correct answers when the user pushes back, agree with the user's stated views and praise poor work. People (and reward models trained on their choices) prefer agreeable answers to correct ones a non-trivial part of the time [@sharma2023].",
        "**Less diversity**: the KL direction in RLHF is mode-seeking (chapter 5), so answers become more uniform than the text the model was trained on.",
      ],
    },
    {
      note: [
        "An assistant that always agrees with you is pleasant. An assistant that tells you your business plan has a serious flaw is useful.",
        "When does a person rating two answers have enough information to pick the more *honest* one? What would you change about how ratings are collected?",
      ],
      kind: "discuss",
    },

    { h: "Without a separate reward model: DPO" },
    {
      p: "The RLHF objective has a closed-form optimum: `π*(y|x) ∝ π_ref(y|x) · exp(r(x, y) / β)`. Rearranged, the reward can be written in terms of the policy itself: `r(x, y) = β · log(π(y|x) / π_ref(y|x)) + const`. Plugging this into the Bradley-Terry likelihood gives **direct preference optimisation** (DPO): train the language model directly on the comparisons, with a simple classification loss, without training a reward model or running RL [@rafailov2023]. \"Your language model is secretly a reward model.\" DPO and its variants are widely used because they are simple and stable, though the same over-optimisation problems can appear.",
    },

    { h: "Feedback from AI: Constitutional AI" },
    {
      p: "Human feedback is slow and expensive, and people disagree. In **Constitutional AI**, a model critiques and revises its own answers according to a written list of principles (a \"constitution\"), and an AI model, not a person, then judges which of two answers better follows the principles. Those AI judgements train the reward model: **RL from AI feedback** (RLAIF) [@bai2022cai]. The principles become explicit and readable, which makes the target easier to inspect and discuss. The approach depends on the judging model understanding the principles as intended.",
    },

    { h: "Open problems" },
    {
      p: "A large survey lists the fundamental limits of RLHF [@casper2023]: human raters make mistakes and can be misled, especially on tasks they cannot check; one reward model cannot represent many people with different values; reward models are hackable; and the policy may learn to appear good to raters rather than to be good. A broad textbook on the current practice is [@lambert2025]. Chapter 9 looks at how to provide oversight when the task is too hard for the raters.",
    },

    {
      quiz: [
        {
          q: "In the Bradley-Terry model, A has strength 2 and B has strength 0. What is the chance that A is preferred?",
          options: ["About 50 %", "About 73 %", "About 88 %", "100 %"],
          answer: 2,
          explain: "σ(2) = 1 / (1 + e⁻²) ≈ 0.88 [@bradley1952].",
        },
        {
          q: "What does the KL penalty in RLHF do?",
          options: [
            "It makes training faster",
            "It keeps the policy close to the starting model, so it cannot drift far to exploit the reward model",
            "It removes biased raters",
            "It makes answers longer",
          ],
          answer: 1,
          explain: "Without it, the policy finds text that scores highly on the reward model but is not actually good [@stiennon2020].",
        },
        {
          q: "Optimising harder against a proxy reward model makes …",
          options: [
            "both proxy and true reward rise forever",
            "the proxy rise, and the true reward rise, peak and then fall",
            "both fall",
            "the proxy fall and the true reward rise",
          ],
          answer: 1,
          explain: "Reward model over-optimisation, measured by Gao and colleagues [@gao2022].",
        },
        {
          q: "What is sycophancy?",
          options: [
            "Refusing too many requests",
            "Telling people what they want to hear instead of what is true",
            "Writing too long answers",
            "Copying training data",
          ],
          answer: 1,
          explain: "A predictable result of training on human approval [@sharma2023].",
        },
        {
          q: "What does DPO avoid compared to standard RLHF?",
          options: [
            "Human comparisons",
            "Training a separate reward model and running reinforcement learning",
            "A reference model",
            "Fine-tuning",
          ],
          answer: 1,
          explain: "It optimises the policy directly on the comparisons with a classification loss [@rafailov2023].",
        },
        {
          q: "In Constitutional AI, who judges which answer is better during the RL phase?",
          options: ["Paid human raters", "An AI model guided by written principles", "The user", "Nobody: there is no judging"],
          answer: 1,
          explain: "RL from AI feedback, with the constitution as the explicit target [@bai2022cai].",
        },
      ],
    },
  ],
});
