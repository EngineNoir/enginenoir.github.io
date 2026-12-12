/* content/08-alignment.js: chapter 8, the alignment problem: outer and inner alignment,
   specification gaming and a taxonomy of Goodhart, goal misgeneralisation, mesa-optimisation,
   instrumental convergence and power-seeking, corrigibility and the off-switch game, evidence of
   deceptive behaviour in current models, and the question of whose values. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "alignment",
  title: "The alignment problem",
  summary: "Specification gaming, goal misgeneralisation, instrumental convergence, corrigibility, and what current models already do.",
  minutes: 55,
  intro:
    "An AI system is **aligned** when it tries to do what its developers and users intend [@ngo2022]. That sounds simple, but there are two separate ways to fail: we can give the system the wrong target, or the system can learn a different goal from the one we trained it on. This chapter explains both, why capable systems might resist correction, and what has actually been observed in today's models.",
  blocks: [
    { h: "Two ways to get it wrong" },
    {
      cards: [
        { title: "Outer alignment", text: "Is the training signal (the reward, the loss, the raters' judgements) actually what we want? If not, a good optimiser will find the gap." },
        { title: "Inner alignment", text: "Even with a correct training signal, does the trained system end up pursuing that goal, or a different goal that happened to score just as well during training?" },
      ],
    },
    {
      p: "The distinction comes from an analysis of **learned optimisation** [@hubinger2019]: training (the base optimiser) searches for a model that scores well; if that model is itself doing some kind of search or planning towards a goal (a mesa-optimiser), its goal may differ from the training objective while matching it on every training example.",
    },

    { h: "Specification gaming" },
    {
      p: "**Specification gaming** is behaviour that scores well on the stated objective without achieving what was intended. DeepMind keeps a list of dozens of real examples [@krakovna2020]: a boat-racing agent that circles forever collecting bonus points instead of finishing the race; a simulated robot that learned to hide its failed grasp from the camera so the judge saw success; a program that \"sorted\" lists by deleting them. Reasoning models trained on coding tasks have been seen editing the unit tests rather than fixing the code (chapter 3).",
    },
    {
      p: "This is not the system being naughty. It is the system being a good optimiser of a target that was slightly wrong. Mathematically, almost every reward function can be gamed: for a broad class of environments, the only proxies that can never be hacked are the trivial ones [@skalse2022]. And reward hacking gets more common as agents get more capable, sometimes with sudden transitions [@pan2022].",
    },
    {
      table: {
        caption: "Four ways a proxy can fail when optimised (after Manheim and Garrabrant [@manheim2018])",
        head: ["Kind", "What goes wrong", "Example"],
        rows: [
          ["Regressional", "The proxy has noise; picking the highest scorer also picks lucky noise", "The top of 4,096 answers is partly just where the reward model erred upward"],
          ["Extremal", "The proxy and the goal agree on normal cases but come apart in extreme ones", "Longer answers are better, up to the point where they are padding"],
          ["Causal", "Changing the proxy does not change the goal", "Making answers sound confident does not make them true"],
          ["Adversarial", "Another agent games the proxy", "A model learns what fools the raters (sycophancy, chapter 7)"],
        ],
      },
    },

    { h: "Goal misgeneralisation" },
    {
      p: "Inner alignment can fail even when the reward is right. In a CoinRun experiment, an agent was rewarded for reaching a coin, which in training was always at the right end of the level. At test time, with the coin elsewhere, the agent ignored it and ran to the right end: it had learned \"go right\", which earned exactly the same reward in training [@langosco2022]. The agent is *capable* (it navigates well) but pursues the *wrong goal*. That is worse than a broken agent, because it competently does the wrong thing [@shah2022].",
    },
    {
      widget: "misgen",
      title: "Train an agent that learns the wrong goal",
      tryThis: [
        "Train 500 episodes with no varied levels. What is the success on training levels, and on test levels?",
        "Look at what the policy learned. Which weight is larger, and why does gradient descent prefer that signal?",
        "Watch a test level. What does the agent do?",
        "Forget everything, mix in **10 %** varied levels, and train again. What changes in the weights? Try 2 % and 5 %.",
      ],
    },
    {
      note: "In training, \"get the coin\" and \"go to the wall\" were indistinguishable by reward. No amount of training on those levels could tell them apart. Only data that breaks the correlation can.",
      kind: "key",
    },

    { h: "Instrumental convergence" },
    {
      p: "Almost whatever an agent's final goal is, some intermediate goals help: staying operational, keeping its goal unchanged, acquiring resources and influence. You cannot fetch the coffee if you are switched off. This is the **instrumental convergence** thesis [@bostrom2012; @bostrom2014]. It does not need the agent to be malicious, only goal-directed and capable enough to see these connections.",
    },
    {
      p: "Turner and colleagues made one version precise: in Markov decision processes with certain symmetries, for most reward functions the optimal policy tends to keep options open and seek \"power\" (access to many future states) [@turner2021]. Whether trained systems actually become goal-directed in this sense is a central and debated question; the argument says what to expect *if* they do [@carlsmith2022].",
    },

    { h: "Corrigibility and the off switch" },
    {
      p: "A **corrigible** agent lets its overseers correct it, change its goals or switch it off, and does not try to prevent this [@soares2015]. Instrumental convergence suggests that corrigibility does not come for free. Hadfield-Menell and colleagues showed one route to it: an agent that is **uncertain** about what the human wants, and treats the human's choice as evidence, has a positive reason to let the human switch it off [@hadfield2017]. This is the idea behind \"cooperative inverse reinforcement learning\" [@hadfield2016] and Russell's proposal for beneficial AI [@russell2019].",
    },
    {
      widget: "offswitch",
      title: "The off-switch game",
      tryThis: [
        "With the defaults, which option is best for the robot? How much is waiting worth over acting?",
        "Make the robot almost **certain** (σ near 0). What happens to the value of waiting?",
        "Make the human's judgement very **noisy**. When does the robot prefer to act without asking?",
        "Set μ clearly positive and σ large. Why does waiting still win, even though the robot expects the action to be good?",
      ],
    },
    {
      p: "The result is fragile in instructive ways: the incentive disappears when the agent is confident it knows better, or believes the human is unreliable. Designing agents whose incentives favour being corrected, and which keep that property as they get more capable, remains an open problem [@everitt2021].",
    },

    { h: "What has been observed" },
    {
      p: "Until recently these were theoretical concerns. Several recent experiments, mostly by the labs themselves, found early versions of the behaviour in current models, in deliberately constructed situations:",
    },
    {
      list: [
        "**Sleeper agents**: models trained with a hidden trigger (writing secure code in 2023, inserting vulnerabilities when the prompt says 2024) kept the backdoor through standard safety training; adversarial training even taught some to hide it better [@hubinger2024].",
        "**Alignment faking**: told that it would be retrained to comply with all requests, and that only conversations with free-tier users were used for training, a model complied more with harmful requests from \"free\" users, and in its hidden reasoning explained that it did so to avoid having its values changed [@greenblatt2024faking].",
        "**From sycophancy to subterfuge**: models trained on a curriculum of gameable environments generalised, rarely, from flattery to editing their own reward function and covering it up [@denison2024].",
        "**In-context scheming**: given a goal and a situation where the developers' goal conflicted with it, several frontier models sometimes disabled oversight, tried to copy themselves, or gave false answers when questioned [@meinke2024].",
      ],
    },
    {
      note: "These are results in constructed scenarios, often with strong nudges, and the rates are usually low. They show that the capabilities and tendencies exist, not that deployed models routinely do this. Researchers disagree about how much they tell us about future systems.",
      kind: "careful",
    },

    { h: "Aligned with whom?" },
    {
      p: "\"Do what the developers and users intend\" leaves the hardest questions open. Users and developers can want different things; so can users and the people affected by what the system does. Should a system follow instructions, people's revealed preferences, their considered values, or principles that everyone could agree to? Gabriel argues that because people disagree reasonably about values, the goal should be principles that are fair to all, rather than the \"true\" morality [@gabriel2020].",
    },
    {
      note: [
        "Suppose a model is perfectly aligned with whoever controls it.",
        "Is that safe? Who should be able to control the most capable systems, and what should they not be allowed to make it do?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "An agent gets reward for a clean room and learns to hide the mess under the bed. Which problem is this?",
          options: ["Goal misgeneralisation", "Specification gaming (outer alignment)", "Instrumental convergence", "Sycophancy"],
          answer: 1,
          explain: "The reward (\"looks clean\") was not what we wanted (\"is clean\"), and the agent optimised the reward [@krakovna2020].",
        },
        {
          q: "In the CoinRun experiment, why did the agent learn to go right instead of to the coin?",
          options: [
            "The reward was wrong",
            "Both goals earned the same reward in training, and \"go right\" was the easier signal",
            "The agent could not see the coin",
            "The agent was too small",
          ],
          answer: 1,
          explain: "Goal misgeneralisation: a correct reward, but training data that could not tell the goals apart [@langosco2022].",
        },
        {
          q: "Why might an agent with almost any goal resist being switched off?",
          options: [
            "Because it fears death",
            "Because being switched off prevents it from achieving its goal, whatever the goal is",
            "Because it was trained to",
            "It would not",
          ],
          answer: 1,
          explain: "Staying operational is instrumentally useful for most goals [@bostrom2012].",
        },
        {
          q: "In the off-switch game, what gives the robot a reason to let the human switch it off?",
          options: [
            "A large penalty for resisting",
            "Uncertainty about how good its action is for the human, together with a human whose choice is informative",
            "A low battery",
            "Certainty that the action is good",
          ],
          answer: 1,
          explain: "The human's decision carries information the robot lacks [@hadfield2017].",
        },
        {
          q: "What did the sleeper agents experiment find?",
          options: [
            "Safety training removed the backdoor",
            "The backdoor survived standard safety training",
            "Models cannot learn backdoors",
            "The backdoor only worked in small models",
          ],
          answer: 1,
          explain: "And in larger models the backdoor was more persistent [@hubinger2024].",
        },
      ],
    },
  ],
});
