/* content/05-scaling.js: chapter 5, scaling laws and what the training loss measures: power laws,
   compute-optimal training (Chinchilla), loss as compression (cross-entropy, Shannon), forward and
   reverse KL, the debate about emergent abilities, and the bitter lesson. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "scaling",
  title: "Scaling laws and what a loss measures",
  summary: "Why loss falls as a power law, how to split a compute budget, why predicting text is compression, and whether abilities emerge suddenly.",
  minutes: 45,
  intro:
    "Much of the progress in AI since 2019 came from a surprising regularity: the loss of a language model falls smoothly and predictably as you add parameters, data and compute. This chapter is about that regularity, about what the loss is actually measuring, and about what it does not tell you.",
  blocks: [
    { h: "Power laws" },
    {
      p: "Kaplan and colleagues trained many language models of different sizes and found that the test loss followed a **power law** in model size, dataset size and compute, over many orders of magnitude: roughly `L(N) ∝ N^(−α)` when data is not the limit [@kaplan2020]. On a log-log plot, a power law is a straight line. That made it possible to train small models cheaply, fit the line, and predict how good a model a hundred times larger would be before spending the money on it.",
    },
    {
      p: "A power law also says something sobering: every equal step down in loss costs a constant **factor** more compute. Halving the reducible loss may take a thousand times the compute, so progress along such a line needs exponentially growing budgets.",
    },

    { h: "How to spend a compute budget" },
    {
      p: "Training costs about `C ≈ 6 · N · D` floating-point operations, for *N* parameters and *D* training tokens: two operations per parameter per token for the forward pass, four for the backward pass. With a fixed budget, a bigger model sees fewer tokens. Hoffmann and colleagues fitted the loss as `L(N, D) = E + A / N^α + B / D^β`: an irreducible part *E* (the entropy of text itself), plus a part from having too few parameters, plus a part from having too little data [@hoffmann2022].",
    },
    {
      widget: "scaling",
      title: "Find the compute-optimal model",
      tryThis: [
        "Look at the left chart: why is the loss a valley, and not lower and lower for bigger models?",
        "Move the budget up by a factor 100. How much bigger does the best model get, and how many more tokens does it see? Read the tokens per parameter.",
        "On the right chart, where do GPT-3 and Gopher sit compared to the compute-optimal line? Chinchilla used about the same compute as Gopher. What did it do differently?",
        "Point at a model ten times too big for the budget on the left chart. How much loss do you give away?",
      ],
    },
    {
      p: "The answer of the paper: model size and data should grow roughly **equally** with compute, about 20 tokens per parameter. Earlier large models had been far too big for their data. Chinchilla (70 billion parameters, 1.4 trillion tokens) beat the four times larger Gopher on the same compute [@hoffmann2022].",
    },
    {
      note: "\"Compute-optimal\" means the cheapest way to *train* to a given loss. A model that will answer billions of questions is cheaper to *use* when it is smaller, so many recent models are trained on far more tokens per parameter than 20 on purpose.",
      kind: "careful",
    },

    { h: "Predicting text is compression" },
    {
      p: "The loss of a language model is the **cross-entropy**: the average of `−log₂ q(next token)` over the training text, in bits per token (or in nats with the natural logarithm). Shannon showed that the best possible code for a source spends `−log₂ p(x)` bits on a symbol *x* [@shannon1948]. Combine a language model with arithmetic coding, and the file size is exactly the model's cross-entropy. A better predictor is literally a better compressor; large language models compress text, and even images and audio, better than standard tools like gzip [@deletang2023].",
    },
    {
      p: "Cross-entropy splits into two parts: `H(p, q) = H(p) + KL(p ‖ q)`. *H(p)* is the true entropy of text, which no model can beat (the *E* in the Chinchilla formula). The rest is the **Kullback-Leibler divergence** between the true distribution *p* and the model *q*. So pre-training minimises `KL(p ‖ q)`, which matters, because KL is not symmetric.",
    },
    {
      widget: "kl",
      title: "Forward and reverse KL",
      tryThis: [
        "With the bumps far apart, compare the two fits. Which one puts a lot of probability where the target has almost none?",
        "Move the bumps together until they merge. When do the two fits become the same?",
        "Make the right bump small. Which bump does the reverse fit pick, and does it always pick the bigger one?",
        "Pre-training minimises the forward KL. Why might a pre-trained model sometimes produce strange mixtures of styles?",
      ],
    },
    {
      p: "Forward KL `KL(p ‖ q)` punishes the model heavily for giving low probability to anything that really occurs, so the model spreads out to cover everything: **mass-covering**. Reverse KL `KL(q ‖ p)` punishes the model for producing things that do not occur, so it settles on one mode: **mode-seeking**. Fine-tuning with reinforcement learning, which comes in chapter 7, behaves more like the second: models become more focused, and less diverse, than the text they were pre-trained on.",
    },

    { h: "Do abilities emerge suddenly?" },
    {
      p: "Loss falls smoothly, but some abilities seemed to appear abruptly: near-zero performance for small models, then a sharp rise past a certain size. Wei and colleagues collected many such **emergent abilities** [@wei2022emergent]. Schaeffer and colleagues argued that much of this is caused by the *metric*: when a task is scored all-or-nothing (an exact answer of five digits), a smooth improvement per digit looks like a sudden jump in exact-match accuracy. Scored with a continuous metric, the same models improve smoothly [@schaeffer2023].",
    },
    {
      p: "A quick calculation shows the effect. If each of 10 digits is right with probability *p*, the whole answer is right with probability *p*¹⁰. As *p* grows smoothly from 0.5 to 0.9 to 0.99, exact-match accuracy goes from 0.1 % to 35 % to 90 %. The same effect explains why agents' long tasks fail (chapter 1).",
    },
    {
      note: "Both sides have a point. Smooth loss does not mean smooth usefulness: a model that gets a 50-step task right 40 % instead of 4 % of the time is a different product. For safety, the question is whether dangerous abilities can be **predicted** before they arrive.",
      kind: "think",
    },

    { h: "The bitter lesson" },
    {
      p: "In 2019, Rich Sutton wrote that the biggest lesson of 70 years of AI research is that general methods which make use of more computation (search and learning) win in the end, over methods that build in human knowledge about the problem [@sutton2019bitter]. Chess, Go, speech recognition and computer vision all followed that pattern. Scaling laws are the quantitative version of the lesson. Whether it continues to hold, and whether data runs out first, are open questions.",
    },

    {
      quiz: [
        {
          q: "What does a straight line on a log-log plot of loss against compute mean?",
          options: [
            "Loss falls by the same amount for every extra FLOP",
            "Loss follows a power law: every factor more compute lowers the loss by the same factor",
            "Loss stops falling",
            "The model has memorised its data",
          ],
          answer: 1,
          explain: "A power law `L ∝ C^(−a)` becomes `log L = −a·log C + const`: a straight line [@kaplan2020].",
        },
        {
          q: "About how much compute does training a 1-billion-parameter model on 20 billion tokens take?",
          options: ["2·10¹⁰ FLOP", "1.2·10²⁰ FLOP", "10²⁵ FLOP", "6·10⁹ FLOP"],
          answer: 1,
          explain: "6 · 10⁹ · 2·10¹⁰ = 1.2·10²⁰ FLOP.",
        },
        {
          q: "Chinchilla beat Gopher using about the same compute. How?",
          options: [
            "It was bigger",
            "It was smaller but trained on many more tokens",
            "It used a different architecture",
            "It used human feedback",
          ],
          answer: 1,
          explain: "70 billion parameters on 1.4 trillion tokens, against 280 billion on 300 billion [@hoffmann2022].",
        },
        {
          q: "Why can't any language model reach a cross-entropy of zero on real text?",
          options: [
            "Because of rounding errors",
            "Because text itself has entropy: the next word is genuinely uncertain",
            "Because models are too small",
            "Because the tokenizer loses information",
          ],
          answer: 1,
          explain: "Cross-entropy = H(p) + KL(p‖q). Only the KL part can go to zero [@shannon1948].",
        },
        {
          q: "Which fit settles on one bump of a two-bump target?",
          options: ["The one minimising forward KL(p‖q)", "The one minimising reverse KL(q‖p)", "Both", "Neither"],
          answer: 1,
          explain: "Reverse KL punishes putting probability where the target has little, so the fit picks a mode.",
        },
        {
          q: "According to Schaeffer and colleagues, why do some abilities seem to emerge suddenly?",
          options: [
            "Because models suddenly understand",
            "Because all-or-nothing metrics turn smooth improvement into an apparent jump",
            "Because of bugs in training",
            "Because larger models see different data",
          ],
          answer: 1,
          explain: "With a continuous metric, the same improvement is smooth [@schaeffer2023].",
        },
      ],
    },
  ],
});
