/*
 * figures.js: small drawings made from HTML (so they scale, can be read aloud and translated).
 *   AI.figures.nested()   AI ⊃ machine learning ⊃ deep learning ⊃ large language models
 *   AI.figures.loop()     the training loop: predict → compare → adjust
 */
window.AI = window.AI || {};

AI.figures = {
  nested() {
    const rings = [
      { name: { en: "Artificial intelligence", nl: "Kunstmatige intelligentie" }, text: { en: "Any computer system that does tasks we call intelligent, also with hand-written rules (a chess program, a route planner).", nl: "Elk computersysteem dat taken doet die we intelligent noemen, ook met zelfgeschreven regels (een schaakprogramma, een routeplanner)." } },
      { name: { en: "Machine learning", nl: "Machine learning" }, text: { en: "The system learns its rules from examples instead of a programmer writing them.", nl: "Het systeem leert zijn regels uit voorbeelden in plaats van dat een programmeur ze schrijft." } },
      { name: { en: "Deep learning", nl: "Deep learning" }, text: { en: "Machine learning with neural networks of many layers.", nl: "Machine learning met neurale netwerken van veel lagen." } },
      { name: { en: "Large language models", nl: "Grote taalmodellen" }, text: { en: "Huge transformer networks trained on text to predict the next token (ChatGPT, Claude, Gemini, Llama, Mistral).", nl: "Enorme transformernetwerken, getraind op tekst om het volgende token te voorspellen (ChatGPT, Claude, Gemini, Llama, Mistral)." } },
    ];
    const build = (i) =>
      i >= rings.length
        ? null
        : AI.el("div", { class: "ai-ring ring-" + i }, AI.el("p", { class: "ai-ring-name", text: AI.L(rings[i].name) }), AI.el("p", { class: "ai-ring-text", text: AI.L(rings[i].text) }), build(i + 1));
    return build(0);
  },

  loop() {
    const steps = [
      { en: "1. Predict: run the examples through the model", nl: "1. Voorspel: stuur de voorbeelden door het model" },
      { en: "2. Compare: how wrong is it? (the loss)", nl: "2. Vergelijk: hoe fout zit het? (het verlies)" },
      { en: "3. Backpropagation: which weight caused how much of the error?", nl: "3. Backpropagation: welk gewicht veroorzaakte hoeveel van de fout?" },
      { en: "4. Adjust: move every weight a small step to reduce the error", nl: "4. Pas aan: zet elk gewicht een klein stapje in de richting die de fout verkleint" },
    ];
    return AI.el("ol", { class: "ai-loop" }, steps.map((s) => AI.el("li", { text: AI.L(s) })));
  },
};
