/* content/06-generalisation.js: chapter 6, why big networks generalise: classical learning theory
   (PAC, the bias-variance trade-off), universal approximation, networks that fit random labels,
   double descent, grokking, and in-context learning (Bayesian view, induction heads, learning
   algorithms inside the forward pass). */
window.AI = window.AI || {};

AI.chapters.push({
  id: "generalisation",
  title: "Why do huge networks generalise?",
  summary: "Classical learning theory, networks that memorise random labels, double descent, grokking and learning in context.",
  minutes: 45,
  intro:
    "A modern network has far more parameters than it needs to memorise its training data, and classical theory says such a model should overfit badly. It does not. Understanding why is one of the big open problems of the field, and it matters for safety: we want to know not only how a model behaves on its training data, but how it will behave on situations it has never seen.",
  blocks: [
    { h: "The classical picture" },
    {
      p: "Learning theory asks when a rule learned from examples will work on new examples. Valiant's **PAC** framework (probably approximately correct) gives one answer: if the class of possible rules is not too rich, then with enough examples, a rule that fits the training data is, with high probability, approximately right on new data [@valiant1984]. The number of examples needed grows with the richness of the class, measured for instance by its number of parameters or its VC dimension.",
    },
    {
      p: "This gives the familiar **bias-variance** U-curve: a model that is too simple cannot fit the pattern (bias), a model that is too rich fits the noise too (variance), and the best model sits in between. The advice that follows: keep the model small compared to the data, or regularise it.",
    },
    {
      p: "On the other side, the **universal approximation theorem** says that a network with one hidden layer of enough units can approximate any continuous function on a bounded region as closely as you like [@hornik1989]. So networks are rich enough to fit anything. The theorem says nothing about how many units that takes, whether gradient descent will find the weights, or whether the result generalises.",
    },

    { h: "Networks that memorise noise" },
    {
      p: "Zhang and colleagues ran a simple experiment: train a standard image classifier on CIFAR-10 with the labels **replaced by random ones**. The network reached zero training error: it memorised 50,000 meaningless labels. The same network on the real labels generalised well [@zhang2016]. So the network class is rich enough to memorise anything, and classical bounds based on that richness say nothing useful. Something else, in the data, the architecture or the training algorithm, decides which of the many perfect fits gets found.",
    },

    { h: "Double descent" },
    {
      p: "Belkin and colleagues showed that the U-curve is only the first half of the story. As a model gets bigger, test error first falls, then rises as the model becomes just large enough to fit the training data exactly (the **interpolation threshold**), and then **falls again** as the model grows further [@belkin2019]. The same shape appears in deep networks, as a function of model size and even of training time [@nakkiran2019].",
    },
    {
      widget: "doubledescent",
      title: "Double descent with random features",
      tryThis: [
        "Look at the test error curve. Where is the peak, and why exactly there? (There are 12 training points.)",
        "Set the model to **p = 12** and look at the fit. Then try **p = 200**. Both go through every point. Why does the bigger one look so much calmer?",
        "Set the noise to **0**. What happens to the peak?",
        "Add a little ridge regularisation. What happens to the peak now? Why does that tell you the minimum-norm choice matters?",
      ],
    },
    {
      p: "The intuition: right at the threshold, there is exactly one way to fit every point, and it usually needs wild weights to fit the noise. With many more parameters than points there are infinitely many perfect fits, and the training procedure picks a *simple* one: least squares starting from zero, and gradient descent too, find the fit with the smallest weights. Bigger models give more room to find a smooth interpolation. This **implicit bias** of the training algorithm towards simple solutions is a large part of the modern answer to the generalisation puzzle.",
    },

    { h: "Grokking" },
    {
      p: "Train a small transformer on modular arithmetic, such as `(a + b) mod 97`, with half the table as training data. It soon memorises the training half, with test accuracy near chance. Keep training, long after the training loss is zero, and at some point test accuracy suddenly jumps to 100 %: the network has **grokked** the rule [@power2022]. Weight decay speeds this up. Later analysis of such networks found that they end up computing addition with rotations (sines and cosines), a compact algorithm that replaces the memorised table, and that the change happens gradually inside the network even though test accuracy jumps [@nanda2023].",
    },
    {
      note: "Grokking is a small, clear example of a worrying general point: two models with the same training performance can contain very different algorithms, which behave the same on the training data and differently off it. Chapter 8 returns to this.",
      kind: "key",
    },

    { h: "Learning inside the prompt" },
    {
      p: "Large language models can learn a new task from a few examples in the prompt, without any change to their weights: **in-context learning**, made famous by GPT-3 [@brown2020]. Where does that ability come from?",
    },
    {
      p: "One explanation treats it as **Bayesian inference**. Pre-training text is produced by many hidden \"concepts\" (a topic, a format, a task). To predict well, a model must work out from the context which concept is producing the text. A few examples in a prompt are evidence about the concept, and the model's predictions follow the posterior [@xie2021].",
    },
    {
      widget: "bayesicl",
      title: "In-context learning as inference",
      tryThis: [
        "Start with an empty prompt and add one example. How many rules still fit? What does the model predict?",
        "Add examples until one rule wins. How many did you need? Try a rule where the first example is ambiguous.",
        "Switch to the **strong prior**, choose a rule other than *double*, and add one example. How many examples does it take to overcome the prior?",
        "Add a wrong example with ε = 0. What happens? Now set ε to 0.1 and add it again. Why is the model more robust?",
      ],
    },
    {
      p: "Mechanistic work has found concrete circuits behind in-context learning. **Induction heads** are pairs of attention heads that look back for an earlier occurrence of the current token and copy what came after it (`… A B … A → B`). They form in a sudden phase during training, at the same moment as a jump in the model's in-context learning ability [@olsson2022]. For simple regression tasks, transformers have also been shown to implement something like a step of gradient descent inside their forward pass [@vonoswald2022]: a learning algorithm, learned.",
    },
    {
      note: [
        "If a model can learn new tasks from its context, then what it can do is not fixed when training ends. Its behaviour depends on everything it reads.",
        "What does that mean for testing a model before release? And for prompt injection (chapter 4)?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "What did training on random labels show?",
          options: [
            "Networks cannot learn random labels",
            "Networks can memorise random labels perfectly, so their richness alone cannot explain why they generalise",
            "Random labels improve generalisation",
            "Networks only learn the true labels",
          ],
          answer: 1,
          explain: "Zero training error on meaningless labels: the class can fit anything [@zhang2016].",
        },
        {
          q: "In double descent, where is the test error highest?",
          options: [
            "For the smallest model",
            "Around the size where the model can just fit every training point",
            "For the largest model",
            "It is the same everywhere",
          ],
          answer: 1,
          explain: "At the interpolation threshold there is only one exact fit, and it bends wildly to fit the noise [@belkin2019].",
        },
        {
          q: "Among the many perfect fits of an overparameterised model, which one does gradient descent from zero find for least squares?",
          options: ["A random one", "The one with the smallest weights", "The one with the largest weights", "The one that fits the noise best"],
          answer: 1,
          explain: "The minimum-norm solution: an implicit preference for simple fits.",
        },
        {
          q: "What is grokking?",
          options: [
            "Overfitting after long training",
            "Test accuracy jumping to near perfect long after training accuracy was already perfect",
            "A model forgetting its training data",
            "A way to speed up training",
          ],
          answer: 1,
          explain: "The network moves from a memorised table to a general algorithm [@power2022].",
        },
        {
          q: "What does an induction head do?",
          options: [
            "It reads the system prompt",
            "It finds an earlier occurrence of the current token and predicts the token that followed it",
            "It counts tokens",
            "It removes repeated text",
          ],
          answer: 1,
          explain: "`… A B … A → B`: a simple copying circuit linked to in-context learning [@olsson2022].",
        },
      ],
    },
  ],
});
