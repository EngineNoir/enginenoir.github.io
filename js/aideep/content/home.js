/*
 * content/home.js: the start page of "AI in depth". Texts are plain strings: the Dutch version is
 * content/nl/home.js.
 * See js/ai/app.js for the block types and js/ai/core.js (AI.rich) for the markup.
 */
window.AI = window.AI || {};

AI.home = {
  kicker: "Interactive course, advanced",
  intro:
    "Language models no longer only answer questions: they write and run code, browse, and work for hours on a task. This course is about what that takes and what it risks. How is an agent built, and what does the program around the model do? Why does thinking longer help? Why do scaling laws hold, and why do huge networks generalise at all? How do we train a model on human preferences, why does that go wrong in predictable ways, and what does it mean for an AI system to be aligned? And how can we check, look inside, evaluate and govern systems that may become more capable than the people overseeing them?",
  blocks: [
    { h: "Before you start" },
    {
      p: "This course follows on from the course *How AI learns* on this site (see the menu at the top). It assumes you know what a neural network, gradient descent, a language model and attention are, and that you are not afraid of a formula now and then. Every formula is explained in words as well.",
    },
    { h: "How this course works" },
    {
      list: [
        "Every chapter mixes explanations with **demos you can change**: a coding agent you can break, a context window you have to manage, a reward model you can fool, a red team you play against, a tiny network that stores more features than it has neurons. Try the suggestions under each demo.",
        "Numbers in square brackets, like this [@ngo2022], link to the **sources** at the bottom of the chapter. All sources are also on the [sources page](#/sources). Many are research papers; most can be read for free.",
        "Several demos use made-up numbers to show an idea clearly. They say so. The effect they show is real; the exact numbers are not measurements of a real model.",
        "This is a fast-moving field. Some results here will be overtaken, and on several questions serious researchers disagree. Where that is the case, the chapter says so, and gives the main positions.",
      ],
    },
    { h: "Four parts" },
    {
      cards: [
        { title: "Agents (chapters 1 to 4)", text: "From a model to an agent; the harness around it (context, tools, permissions, sandboxes); reasoning and search at test time; and the security of agents that read untrusted text." },
        { title: "Foundations (chapters 5 and 6)", text: "Scaling laws and what a loss really measures; why overparameterised networks generalise, double descent, grokking and in-context learning." },
        { title: "Alignment (chapters 7 and 8)", text: "Learning from human preferences and its failure modes; specification gaming, goal misgeneralisation, instrumental convergence and corrigibility." },
        { title: "Safety in practice (chapters 9 to 12)", text: "Scalable oversight and AI control; interpretability; evaluating capabilities and risks; and governance." },
      ],
    },
    {
      note: "Chapters 1 and 2 are the base for chapters 3 and 4, and chapter 7 is the base for chapters 8 and 9. Otherwise the chapters can be read on their own. Chapter 12 works well as a discussion lesson.",
      kind: "key",
      title: "Order",
    },
    { h: "Want to go further?" },
    {
      list: [
        "The standard textbook on AI as building agents [@russell2021aima], and the free textbook on reinforcement learning [@sutton2018].",
        "A book-length argument for why alignment is hard [@russell2019], and a broad, readable survey of the alignment field [@ji2023].",
        "The International AI Safety Report, written by about a hundred experts, on what general-purpose AI can do and what risks it brings [@bengio2025report].",
      ],
    },
  ],
};
