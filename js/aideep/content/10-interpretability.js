/* content/10-interpretability.js: chapter 10, looking inside models: features and circuits,
   superposition, sparse autoencoders and dictionary learning, attribution graphs, linear probes
   and their pitfalls, and steering with activation vectors. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "interpretability",
  title: "Looking inside: interpretability",
  summary: "Features, circuits and superposition; sparse autoencoders; probes that find a truth direction; and steering a model by editing its activations.",
  minutes: 50,
  intro:
    "Testing a model from the outside tells you what it does on the inputs you tried. If we could read its internal computation, we could check *why* it gives an answer, and spot deception or dangerous plans that never show up in its output. **Interpretability** research tries to make that possible. It has made real progress, and it is still far from a complete reading of a large model.",
  blocks: [
    { h: "Features and circuits" },
    {
      p: "The **circuits** programme starts from three claims: networks represent meaningful **features** as directions in their activation space; features are connected by weights into **circuits** that compute something understandable; and similar features and circuits appear across different models [@olah2020]. In image models, researchers traced curve detectors, and how they are built from edge detectors in earlier layers. Induction heads (chapter 6) are a circuit in language models.",
    },
    {
      p: "A difficulty appears immediately: single neurons are often **polysemantic**. One neuron may respond to cat faces, car fronts and the word \"tax\". If features were neurons, this would make no sense.",
    },

    { h: "Superposition" },
    {
      p: "Elhage and colleagues proposed an explanation: a network wants to represent more features than it has dimensions. If features are **sparse** (each is active only rarely), it can store them in **superposition**, as nearly orthogonal directions that overlap a little. The overlap causes interference when two features are active at once, but if that is rare, the trade is worth it [@elhage2022]. In their toy models, small networks store 5 features in 2 dimensions as a pentagon.",
    },
    {
      widget: "superposition",
      title: "Watch a tiny network learn superposition",
      tryThis: [
        "Set the sparsity to **0** (every feature always active) and train. How many features are stored, and how?",
        "Set sparsity to **0.9** and train again. How many features does the network store in 2 dimensions now? What shape do the arrows form?",
        "Try values in between. Is the change gradual or sudden?",
        "Press *new random start* a few times at high sparsity. Does the network always find the same arrangement?",
      ],
    },
    {
      p: "Superposition explains polysemantic neurons: a neuron is not a feature, but a basis direction that many feature directions partly point along. It also means we need another way to find the real features.",
    },

    { h: "Sparse autoencoders" },
    {
      p: "A **sparse autoencoder** (SAE) is trained to reconstruct a model's activations as a sparse combination of many more directions than the activation has dimensions: `x ≈ Σ fᵢ(x) · dᵢ`, with most *fᵢ(x)* zero. This is **dictionary learning**. Applied to a small transformer, it found thousands of features that were much more interpretable than neurons: Arabic script, DNA sequences, base64, legal language [@bricken2023]. Scaled up to a production model, it found millions of features, including abstract ones: code with security vulnerabilities, sycophantic praise, deception, a feature for the Golden Gate Bridge that responds to images and text in many languages. Turning a feature up changes the model's behaviour in the matching way [@templeton2024].",
    },
    {
      p: "Features are the vocabulary; the next step is the grammar. **Attribution graphs** trace which features cause which, for one specific prompt, through the model's layers. Using this, researchers watched a model plan the rhyme at the end of a line of poetry before writing the line, and do two-step reasoning internally (\"the capital of the state containing Dallas\" → Texas → Austin) [@lindsey2025].",
    },
    {
      note: "SAE features are not guaranteed to be the model's \"true\" features. They depend on the dictionary size and training choices, they leave part of the activation unexplained, and some features are hard to interpret. Treat them as a useful lens, not ground truth.",
      kind: "careful",
    },

    { h: "Probes: what does the model represent?" },
    {
      p: "A **linear probe** is a simple classifier trained on a model's internal activations to predict some property, such as whether a statement is true [@alain2016]. If a linear probe succeeds, the information is linearly available inside the model. Several studies found a direction that separates true from false statements, which generalises across topics [@marks2023]; one method finds such a direction without any labels, using only logical consistency between a statement and its negation [@burns2022].",
    },
    {
      widget: "probe",
      title: "Train a truth probe, and fool yourself",
      tryThis: [
        "Train the probe on unconfounded data. What are the training and test accuracy, and the angle to the real truth direction?",
        "Switch on the **confound** (most true statements in training are about geography) and train again. The training accuracy looks fine. What happened to the angle and the test accuracy?",
        "Select a false statement and steer its activation along the probe direction. When does the probe call it true? Does that make the statement true?",
      ],
    },
    {
      p: "Probes have two classic pitfalls. A probe can pick up a **correlated** property instead of the one you meant, as the demo shows. And a probe finding information does not show that the model **uses** it. For that, you need an intervention: change the activation along the direction and see if the model's behaviour changes.",
    },

    { h: "Steering" },
    {
      p: "That intervention can also be a tool. **Activation steering** adds a vector to the model's activations while it runs, for instance the difference between the activations for \"love\" and \"hate\", to push the output in a direction without any training [@turner2023steer]. **Representation engineering** uses such directions both to read concepts like honesty from a model and to control them [@zou2023repe]. These methods are cheap and sometimes effective, and they are also evidence that the directions found are causally used by the model.",
    },
    {
      note: [
        "Imagine a perfect lie detector for AI models: a probe that lights up whenever the model says something it represents as false.",
        "What could you do with it? Would you train the model against it? (Think back to chain-of-thought monitoring in chapter 3.)",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Why can a network store more features than it has dimensions?",
          options: [
            "Because it has hidden extra dimensions",
            "Because sparse features are rarely active together, so overlapping directions seldom interfere",
            "Because it forgets features it does not need",
            "It cannot",
          ],
          answer: 1,
          explain: "Superposition [@elhage2022].",
        },
        {
          q: "What is a polysemantic neuron?",
          options: [
            "A neuron that never activates",
            "A neuron that responds to several unrelated things",
            "A neuron in the output layer",
            "A neuron that represents one feature exactly",
          ],
          answer: 1,
          explain: "Superposition is one explanation: several feature directions partly align with that neuron.",
        },
        {
          q: "What does a sparse autoencoder do?",
          options: [
            "It compresses the training data",
            "It rewrites activations as a sparse combination of many learned directions (features)",
            "It removes neurons",
            "It makes the model smaller",
          ],
          answer: 1,
          explain: "Dictionary learning on activations [@bricken2023].",
        },
        {
          q: "A probe predicts truth with 97 % accuracy on its training data. What else would you check?",
          options: [
            "Nothing: 97 % is enough",
            "Whether it works on data without the same correlations, and whether changing the activation along it changes the model's behaviour",
            "Whether the model is large",
            "Whether the probe is linear",
          ],
          answer: 1,
          explain: "Probes can latch on to confounds, and decodable information is not necessarily used [@alain2016].",
        },
        {
          q: "What is activation steering?",
          options: [
            "Retraining the model with new data",
            "Adding a direction to the model's internal activations while it runs to change its behaviour",
            "Choosing which GPU runs the model",
            "Editing the prompt",
          ],
          answer: 1,
          explain: "For example adding a \"love minus hate\" vector [@turner2023steer].",
        },
      ],
    },
  ],
});
