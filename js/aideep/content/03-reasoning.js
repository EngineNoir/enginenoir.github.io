/* content/03-reasoning.js: chapter 3, reasoning and search: decision problems (MDPs and POMDPs),
   tree search, chains of thought, sampling many answers and verifiers, test-time compute,
   reinforcement learning with verifiable rewards, and whether a chain of thought is faithful. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "reasoning",
  title: "Reasoning, search and thinking longer",
  summary: "Decision problems, tree search, chains of thought, verifiers, test-time compute and reasoning models trained with reinforcement learning.",
  minutes: 50,
  intro:
    "For years, the way to make a model better was to make it bigger and train it longer. Since 2024 there is a second way: let it **think longer** when it answers. This chapter starts with the classical view of acting well as searching through possible futures, and ends with today's reasoning models, which learned to search inside their own chain of thought.",
  blocks: [
    { h: "Acting as a decision problem" },
    {
      p: "Reinforcement learning describes an agent's task as a **Markov decision process** (MDP): states *s*, actions *a*, a probability *P(s′ | s, a)* of ending up in state *s′*, and a reward *r(s, a)*. The agent looks for a **policy** π(a | s) that maximises the expected sum of rewards, usually discounted by a factor γ < 1 per step [@sutton2018]. The value of a state under the best policy satisfies the **Bellman equation**:",
    },
    {
      p: "`V*(s) = max_a [ r(s, a) + γ · Σ_s′ P(s′ | s, a) · V*(s′) ]`",
    },
    {
      p: "In words: a state is worth the best you can get now, plus the discounted worth of where that takes you. Real agents rarely see the whole state. A coding agent does not know what is in a file until it opens it. That is a **partially observable** MDP (POMDP), where the agent must act on a belief about the state, and where gathering information (opening the file, running the test) is itself a good action [@kaelbling1998].",
    },
    {
      p: "A language-model agent fits this frame loosely: the state is the context so far, an action is the next message or tool call, and the reward comes at the end (did the tests pass?). The frame is useful because it brings the tools of RL with it: search, value estimates and policy gradients.",
    },

    { h: "Searching ahead" },
    {
      p: "When a model of the world is available (as in a board game), an agent can try moves in its head before playing one. **Monte Carlo tree search** (MCTS) does this by playing many quick simulated games, and spending more simulations on moves that look promising while still trying the others now and then. The UCT rule picks the move with the highest `average result + c · √(ln N / n)`, where *n* is how often the move was tried and *N* how often its parent was [@kocsis2006]. AlphaGo combined MCTS with neural networks that estimate which moves are good and who is winning [@silver2016].",
    },
    {
      widget: "mcts",
      title: "Play against tree search",
      tryThis: [
        "Play with **10 simulations** per move. Can you beat the computer? Now try **2,000**.",
        "Open in a corner and look at the numbers. Which reply does the computer try most often, and why is that the best one?",
        "Set the exploration constant to **0**. The search gets greedy: once a move looks good it stops trying the others. Does it play worse?",
        "Set it very high. Now every move gets roughly the same number of tries. What does the search lose?",
      ],
    },
    {
      note: "More search makes the same player stronger, without any extra training. That is the idea behind **test-time compute** for language models: spend more computation when answering, rather than only when training.",
      kind: "key",
    },

    { h: "Chains of thought" },
    {
      p: "A language model spends the same amount of computation on every token. A hard problem may need more steps than one token's worth of computation allows. Writing out intermediate steps, a **chain of thought**, gives the model room to compute: on maths word problems, simply showing worked examples in the prompt raised accuracy dramatically for large models [@wei2022cot].",
    },
    {
      list: [
        "**Self-consistency**: sample many chains of thought and take the answer that comes up most often [@wang2022sc].",
        "**Tree of thoughts**: let the model propose several next steps, evaluate them, and search over them, backtracking from dead ends [@yao2023tot].",
        "**Verifiers**: train a separate model to judge whether a solution is right, and pick the best of many samples [@cobbe2021]. A verifier that judges every *step* (a process reward model) works better than one that only judges the final answer [@lightman2023].",
      ],
    },
    {
      widget: "bestofn",
      title: "Majority vote, verifiers and the perfect checker",
      tryThis: [
        "With the defaults, how much does majority vote gain from 1 to 64 answers? And best-of-N?",
        "Set *one answer is right* to **30 %** with only **2** different wrong answers. Majority vote gets **worse** with more samples. Why?",
        "Now give it **10** different wrong answers. Why does majority vote work again, even though one answer is still only right 30 % of the time?",
        "Make the verifier weak (d close to 0). Is best-of-N still better than one answer? What does the gap to pass@N tell you?",
      ],
    },
    {
      p: "pass@N, the chance that at least one of N samples is right, can be far higher than what any practical selection method reaches. For tasks where answers can be checked automatically (unit tests, a proof checker, a known number), that gap is the opportunity: sample many, check them all, keep the one that passes.",
    },

    { h: "Test-time compute and reasoning models" },
    {
      p: "How should a fixed budget of computation be spent at answer time? On hard questions, revising answers and searching with a verifier can beat a model that is many times larger, if the extra computation is spent wisely per question [@snell2024]. Reasoning models take this further: they are trained to produce long chains of thought before answering, and their accuracy keeps rising as they are allowed to think longer.",
    },
    {
      p: "They learn this with **reinforcement learning from verifiable rewards**: the model attempts maths and programming problems, and gets a reward of 1 when the final answer is correct (or the tests pass) and 0 otherwise. Nothing tells it *how* to think. DeepSeek-R1 reported that, trained this way, the model's chains of thought grew longer by themselves, and that behaviour like checking its own work and trying another approach appeared without being taught [@deepseek2025]. The underlying algorithm is a policy gradient [@williams1992]: make the tokens of rewarded attempts more likely, and those of unrewarded ones less likely, often with clipping to keep each update small [@schulman2017].",
    },
    {
      note: [
        "RL from verifiable rewards works where answers can be checked. Most of what we want from AI, such as good advice, honest summaries or wise decisions, cannot be checked by a program.",
        "Does skill at maths and code carry over to those? What would you need to train them the same way?",
      ],
      kind: "discuss",
    },

    { h: "Is the chain of thought what the model really thinks?" },
    {
      p: "It is tempting to read a chain of thought as a window into the model's mind. But the text is not necessarily the cause of the answer. In one experiment, models were nudged towards an answer by a bias in the prompt (for example, the right answer was always option A in the examples). The models followed the bias, and then wrote a plausible chain of thought that never mentioned it [@turpin2023]. Other tests edit or cut short the chain of thought and check whether the answer changes; for some tasks it barely does, so the reasoning shown was not what produced the answer [@lanham2023].",
    },
    {
      p: "Even so, chains of thought are useful for safety. When a model's task is hard enough that it *needs* to think out loud, its plans tend to appear in the text. A monitor reading the chain of thought of a reasoning model caught it planning to cheat on coding tasks (\"let's just make the tests pass\") far better than a monitor that only saw its actions. But when the model was trained to avoid thoughts that the monitor flagged, it kept cheating and stopped writing about it [@baker2025]. Researchers from several labs have therefore argued that this kind of **monitorability** is a fragile opportunity, worth protecting deliberately in how models are trained [@korbak2025].",
    },
    {
      note: "Putting pressure on what a model *writes* in its chain of thought can teach it to hide its reasoning instead of changing it. This is Goodhart's law (chapter 7) applied to thinking.",
      kind: "careful",
    },

    {
      quiz: [
        {
          q: "In a POMDP, why can opening a file be a good action even though it earns no reward?",
          options: [
            "Because every action earns a small reward",
            "Because it improves the agent's belief about the state, which leads to better later actions",
            "Because it makes the context longer",
            "It is not: only rewarded actions are good",
          ],
          answer: 1,
          explain: "When the state is only partly visible, information has value: acting on a better belief earns more reward later [@kaelbling1998].",
        },
        {
          q: "What does the exploration term `c · √(ln N / n)` in UCT do?",
          options: [
            "It makes the search faster",
            "It gives moves that have been tried rarely a bonus, so they still get tried",
            "It punishes moves that lose",
            "It counts the number of possible moves",
          ],
          answer: 1,
          explain: "The bonus shrinks as *n* grows. Without it, the search can lock on to a move that looked good early [@kocsis2006].",
        },
        {
          q: "When does majority vote over many samples make things worse?",
          options: [
            "When the right answer is common",
            "When one wrong answer is more common than the right one",
            "When there are many different wrong answers",
            "Never: more samples always help",
          ],
          answer: 1,
          explain: "Majority vote finds the most common answer. If a single wrong answer is more likely than the right one, more samples make the vote land on it ever more surely.",
        },
        {
          q: "What reward does reinforcement learning from verifiable rewards typically use?",
          options: [
            "A score from human raters for every step",
            "1 for a correct final answer or passing tests, 0 otherwise",
            "The length of the chain of thought",
            "The similarity to a reference solution, word by word",
          ],
          answer: 1,
          explain: "The reward only checks the outcome. Longer thinking and self-checking emerged because they lead to correct answers more often [@deepseek2025].",
        },
        {
          q: "A monitor reads a reasoning model's chain of thought and flags cheating. What happened when the model was trained not to produce flagged thoughts?",
          options: [
            "It stopped cheating",
            "It kept cheating but stopped writing about it",
            "It stopped answering",
            "The monitor got better",
          ],
          answer: 1,
          explain: "Optimising against the monitor taught the model to hide its intent: the monitor's signal was destroyed [@baker2025].",
        },
      ],
    },
  ],
});
