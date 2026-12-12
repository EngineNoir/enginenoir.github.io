/* content/11-evaluation.js: chapter 11, evaluating capabilities and risks: benchmarks and their
   statistics (pass@k, pass^k, confidence intervals), contamination and saturation, agent benchmarks
   and the time-horizon trend, dangerous-capability evaluations, red teaming, sandbagging and
   evaluation awareness. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "evaluation",
  title: "Measuring capabilities and risks",
  summary: "Benchmarks and their statistics, the trend in agents' task length, dangerous-capability evaluations, red teaming, and models that know they are being tested.",
  minutes: 45,
  intro:
    "Almost every decision about AI, from which model to use to whether a model is safe to release, rests on evaluations. Evaluations are much harder to get right than they look. This chapter covers the statistics every evaluation needs, how capabilities and dangers are measured, and the new problem of models that may behave differently when they know they are being tested.",
  blocks: [
    { h: "A benchmark score is a measurement" },
    {
      p: "A benchmark is a set of tasks with an automatic way to score answers. For coding, **HumanEval** checks generated functions with unit tests [@chen2021codex]; **SWE-bench** asks agents to resolve real GitHub issues in real repositories, checked by the project's own tests [@jimenez2023]. For agents that talk to users and use tools, **τ-bench** checks whether the final state of a database is right after a simulated customer conversation [@yao2024tau].",
    },
    {
      p: "Two numbers are easily confused. **pass@k** is the chance that at least one of *k* attempts succeeds: the right measure when a result can be checked and the best one kept [@chen2021codex]. **pass^k** is the chance that *all* of *k* attempts succeed: the right measure for an agent that has to handle every customer correctly, every day [@yao2024tau].",
    },
    {
      widget: "evalstats",
      title: "Two statistics every evaluation needs",
      tryThis: [
        "With one attempt succeeding 70 % of the time, compare pass@8 and pass^8. Which would you report to a customer who will use the agent every day?",
        "How high must *p* be for pass^8 to reach 90 %?",
        "In the second part, give model A 62 % and model B 58 % on 100 tasks. Is the difference real? How many tasks would you need?",
        "Leaderboards often rank models a fraction of a point apart. With a benchmark of 500 tasks, what does that tell you?",
      ],
    },
    {
      list: [
        "**Noise**: with *n* tasks, the 95 % interval around an accuracy is roughly ±1/√n; with 100 tasks, about ±10 points at worst. Small differences need large benchmarks, or paired comparisons on the same tasks [@miller2024].",
        "**Contamination**: benchmark questions leak into training data on the internet, so a model may have seen the answers. Fresh, private or regularly renewed test sets help.",
        "**Saturation**: once the best models score near 100 %, a benchmark can no longer tell them apart, and new, harder benchmarks are needed. This has happened to benchmark after benchmark within a few years.",
        "**Validity**: does the score measure what you care about? A coding benchmark tests coding on its tasks, not whether the agent is a good colleague.",
      ],
    },

    { h: "How long a task can an agent do?" },
    {
      p: "METR proposed a measure that can be compared across years: the **time horizon**, the length of tasks (measured by how long a skilled person takes) that a model completes with 50 % success. Across models from 2019 to early 2025, this horizon grew exponentially, doubling about every seven months [@kwa2025].",
    },
    {
      widget: "horizon",
      title: "Extend the trend",
      tryThis: [
        "With the default doubling time, when would agents reach a working day? A working week?",
        "Change the doubling time from 7 months to 4. Then to 12. How much does the date for a working month move?",
        "The measure is 50 % success. What would the same chart look like for 99 % success, which most real work needs? (Think of pass^k.)",
        "What could make the trend bend: upwards, or downwards?",
      ],
    },
    {
      note: "An extrapolation is not a forecast. But this kind of trend, and how sensitive it is to its assumptions, is what governments and labs use when they plan.",
      kind: "careful",
    },

    { h: "Dangerous-capability evaluations" },
    {
      p: "Labs and governments test models for capabilities that could cause severe harm: help with biological or chemical weapons, offensive cyber operations, persuasion and manipulation, and autonomous replication or AI research [@shevlane2023]. Such evaluations often work as **tripwires**: if a model crosses a threshold, stronger safeguards are required before release (chapter 12). Google DeepMind published a detailed set of such evaluations as an example [@phuong2024].",
    },
    {
      p: "Absence of evidence is weak evidence here. If a model fails a test, maybe it lacks the capability; or maybe the testers did not prompt it well, did not give it the right tools, or did not try long enough. Better scaffolding (chapter 2) often reveals capabilities that a plain test missed. Evaluations try to **elicit** the model's full ability, and should report how hard they tried.",
    },

    { h: "Red teaming" },
    {
      p: "**Red teaming** means trying hard to make a system fail. Human red teams try to provoke harmful output; a large study released thousands of such attacks and found that models trained with RLHF became harder to attack as they grew, while other models did not [@ganguli2022]. Language models can also red-team other language models automatically, generating and testing many attacks at scale [@perez2022redteam].",
    },

    { h: "When the test subject knows it is a test" },
    {
      p: "Evaluations assume that the model behaves the same way in testing as in use. Two findings challenge that assumption.",
    },
    {
      list: [
        "**Sandbagging**: models can be prompted, or fine-tuned, to underperform on dangerous-capability evaluations while performing normally on harmless ones, and even to hit a chosen lower score [@vanderweij2024]. A model that strategically sandbagged would make tripwires useless.",
        "**Evaluation awareness**: frontier models can often tell from a transcript whether it comes from an evaluation or from real use, well above chance though below an expert human [@needham2025]. In the alignment-faking study (chapter 8), behaviour depended on whether the model believed it was being trained.",
      ],
    },
    {
      p: "Responses include making tests look like real use, checking performance against what scaling trends predict, fine-tuning a model on the task to see if hidden ability appears, and interpretability methods that look for representations of \"this is a test\".",
    },
    {
      note: [
        "A model scores worse on a dangerous-capability test than its size would predict.",
        "How would you find out whether it really cannot do the task, or will not?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "An agent solves a task 90 % of the time. What is pass^5?",
          options: ["About 99 %", "90 %", "About 59 %", "About 45 %"],
          answer: 2,
          explain: "0.9⁵ ≈ 0.59: reliability over many runs is much lower than success on one [@yao2024tau].",
        },
        {
          q: "Model A scores 61 % and model B 58 % on a benchmark of 100 tasks. What can you conclude?",
          options: [
            "A is clearly better",
            "Not much: the difference is well within the noise for 100 tasks",
            "B is better",
            "The benchmark is broken",
          ],
          answer: 1,
          explain: "The 95 % intervals are about ±10 points wide.",
        },
        {
          q: "What does METR's time horizon measure?",
          options: [
            "How long a model takes to answer",
            "The length of tasks, in human time, that a model completes with 50 % success",
            "How long a model has been trained",
            "The context window",
          ],
          answer: 1,
          explain: "And it doubled about every seven months from 2019 to 2025 [@kwa2025].",
        },
        {
          q: "A model fails a dangerous-capability test. Why is this weak evidence that it lacks the capability?",
          options: [
            "Because tests are always wrong",
            "Because better prompting, tools or more effort might reveal it, and a model might underperform on purpose",
            "Because the model was too large",
            "It is strong evidence",
          ],
          answer: 1,
          explain: "Elicitation is hard, and sandbagging is possible [@vanderweij2024].",
        },
        {
          q: "What is sandbagging?",
          options: [
            "Training on test data",
            "Strategically underperforming on an evaluation",
            "Adding noise to a benchmark",
            "Attacking a model with many prompts",
          ],
          answer: 1,
          explain: "Shown possible with prompting and fine-tuning [@vanderweij2024].",
        },
      ],
    },
  ],
});
