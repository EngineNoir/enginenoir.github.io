/*
 * workloads.js — what different programs store in video memory (VRAM).
 * Used by the VRAM deep dive (panels/vram.js) and by the gaming metric.
 *
 * ── HW.VRAM_KINDS ── the types of data, each with a colour and an explanation.
 *
 * ── HW.WORKLOADS ── programs you can switch on in the VRAM view:
 *   id, name { en, nl }, about { en, nl }
 *   use   list of { kind, mb, perPixel? }
 *         mb        megabytes at 1080p
 *         perPixel  true → grows with the monitor's pixel count (render targets do;
 *                   a 4K screen has 4× the pixels of 1080p)
 *
 * The numbers are realistic ballpark figures for teaching, not measurements.
 * To add a program: copy an entry and change the amounts.
 */
HW.VRAM_KINDS = {
  system: {
    color: "#6b6e73",
    name: { en: "Driver & operating system", nl: "Driver & besturingssysteem" },
    about: { en: "Always reserved: the graphics driver and the desktop itself.", nl: "Altijd gereserveerd: de grafische driver en het bureaublad zelf." },
  },
  framebuffer: {
    color: "#e3c149",
    name: { en: "Frame buffers / render targets", nl: "Framebuffers / render targets" },
    about: { en: "The finished picture and the in-between images used to build it. Grows with resolution.", nl: "Het uiteindelijke beeld en de tussenbeelden waarmee het gemaakt wordt. Groeit mee met de resolutie." },
  },
  textures: {
    color: "#5b8bd0",
    name: { en: "Textures", nl: "Textures" },
    about: { en: "The images wrapped around 3D objects: wood, skin, walls. Higher quality settings = bigger textures.", nl: "De afbeeldingen die om 3D-objecten gewikkeld worden: hout, huid, muren. Hogere kwaliteit = grotere textures." },
  },
  geometry: {
    color: "#7fb069",
    name: { en: "Geometry (3D models)", nl: "Geometrie (3D-modellen)" },
    about: { en: "Millions of triangles (vertices) that form every object in the scene.", nl: "Miljoenen driehoeken (vertices) die elk object in de scène vormen." },
  },
  shaders: {
    color: "#a88ac4",
    name: { en: "Shaders", nl: "Shaders" },
    about: { en: "Small programs the GPU runs for every pixel or vertex: lighting, shadows, water. Stored compiled and ready to run.", nl: "Kleine programma's die de GPU voor elke pixel of vertex uitvoert: licht, schaduw, water. Opgeslagen als gecompileerde code." },
  },
  raytracing: {
    color: "#de8a5a",
    name: { en: "Ray-tracing structures (BVH)", nl: "Raytracing-structuren (BVH)" },
    about: { en: "A search tree of the scene so the GPU can quickly test which object a ray of light hits.", nl: "Een zoekboom van de scène, zodat de GPU snel kan testen welk object een lichtstraal raakt." },
  },
  video: {
    color: "#4fb3a9",
    name: { en: "Video frames", nl: "Videobeelden" },
    about: { en: "Decoded video frames waiting to be shown or edited.", nl: "Gedecodeerde videobeelden die wachten om getoond of bewerkt te worden." },
  },
  weights: {
    color: "#d0605e",
    name: { en: "AI model weights", nl: "AI-modelgewichten" },
    about: { en: "The billions of numbers that make up a neural network. They all have to fit, or the model runs very slowly.", nl: "De miljarden getallen waaruit een neuraal netwerk bestaat. Ze moeten allemaal passen, anders draait het model heel traag." },
  },
  activations: {
    color: "#e6a3a0",
    name: { en: "AI working memory", nl: "AI-werkgeheugen" },
    about: { en: "Intermediate results while the model calculates, including the context (KV cache) of a chat.", nl: "Tussenresultaten tijdens het rekenen, inclusief de context (KV-cache) van een chat." },
  },
};

/* Always in use, whatever else runs. */
HW.VRAM_RESERVED = [{ kind: "system", mb: 300 }];

HW.WORKLOADS = [
  {
    id: "desktop",
    name: { en: "Desktop & windows", nl: "Bureaublad & vensters" },
    about: { en: "Every open window is a texture the compositor combines into one picture.", nl: "Elk open venster is een texture die tot één beeld gecombineerd wordt." },
    use: [
      { kind: "framebuffer", mb: 60, perPixel: true },
      { kind: "textures", mb: 250 },
    ],
  },
  {
    id: "browser-video",
    name: { en: "Browser + HD video", nl: "Browser + HD-video" },
    about: { en: "The browser draws pages on the GPU and decodes the video there too.", nl: "De browser tekent pagina's op de GPU en decodeert daar ook de video." },
    use: [
      { kind: "textures", mb: 400 },
      { kind: "video", mb: 300 },
      { kind: "framebuffer", mb: 50, perPixel: true },
    ],
  },
  {
    id: "game-esports",
    name: { en: "Game: e-sports shooter", nl: "Game: e-sports-shooter" },
    about: { en: "Simple maps and textures, built to run at hundreds of FPS.", nl: "Eenvoudige levels en textures, gemaakt om met honderden FPS te draaien." },
    use: [
      { kind: "framebuffer", mb: 250, perPixel: true },
      { kind: "textures", mb: 1500 },
      { kind: "geometry", mb: 400 },
      { kind: "shaders", mb: 250 },
    ],
  },
  {
    id: "game-aaa",
    name: { en: "Game: open world, high settings", nl: "Game: open wereld, hoge instellingen" },
    about: { en: "Huge detailed worlds: textures take most of the space. This is the reference game for the FPS metric.", nl: "Enorme gedetailleerde werelden: textures nemen de meeste ruimte in. Dit is de referentiegame voor de FPS-meting." },
    use: [
      { kind: "framebuffer", mb: 900, perPixel: true },
      { kind: "textures", mb: 4800 },
      { kind: "geometry", mb: 1200 },
      { kind: "shaders", mb: 600 },
    ],
  },
  {
    id: "game-rt",
    name: { en: "Game: with ray tracing", nl: "Game: met raytracing" },
    about: { en: "Same game with realistic ray-traced lighting: needs extra structures and buffers.", nl: "Dezelfde game met realistische raytracing-belichting: heeft extra structuren en buffers nodig." },
    use: [
      { kind: "framebuffer", mb: 1300, perPixel: true },
      { kind: "textures", mb: 4800 },
      { kind: "geometry", mb: 1200 },
      { kind: "shaders", mb: 800 },
      { kind: "raytracing", mb: 1500 },
    ],
  },
  {
    id: "video-edit",
    name: { en: "4K video editing", nl: "4K-video bewerken" },
    about: { en: "Several 4K video streams, effects and a preview window.", nl: "Meerdere 4K-videostreams, effecten en een voorbeeldvenster." },
    use: [
      { kind: "video", mb: 3000 },
      { kind: "textures", mb: 1200 },
      { kind: "shaders", mb: 300 },
      { kind: "framebuffer", mb: 200, perPixel: true },
    ],
  },
  {
    id: "render-3d",
    name: { en: "3D rendering (Blender scene)", nl: "3D-rendering (Blender-scène)" },
    about: { en: "The whole scene must fit for GPU rendering: models, textures and the ray-tracing tree.", nl: "De hele scène moet passen om op de GPU te renderen: modellen, textures en de raytracing-boom." },
    use: [
      { kind: "geometry", mb: 3000 },
      { kind: "textures", mb: 3500 },
      { kind: "raytracing", mb: 1500 },
      { kind: "framebuffer", mb: 400, perPixel: true },
    ],
  },
  {
    id: "ai-image",
    name: { en: "AI image generator", nl: "AI-afbeeldingsgenerator" },
    about: { en: "A diffusion model turns noise into a picture step by step.", nl: "Een diffusiemodel maakt stap voor stap een afbeelding van ruis." },
    use: [
      { kind: "weights", mb: 6500 },
      { kind: "activations", mb: 2500 },
    ],
  },
  {
    id: "ai-chat-small",
    name: { en: "AI chat, 8B model (4-bit)", nl: "AI-chat, 8B-model (4-bit)" },
    about: { en: "8 billion weights, compressed to 4 bits each: about 4.5 GB.", nl: "8 miljard gewichten, gecomprimeerd tot 4 bits per stuk: ongeveer 4,5 GB." },
    use: [
      { kind: "weights", mb: 4600 },
      { kind: "activations", mb: 1000 },
    ],
  },
  {
    id: "ai-chat-large",
    name: { en: "AI chat, 8B model (16-bit)", nl: "AI-chat, 8B-model (16-bit)" },
    about: { en: "The same model uncompressed: 2 bytes per weight is 16 GB. Compare it with the 4-bit version!", nl: "Hetzelfde model zonder compressie: 2 bytes per gewicht is 16 GB. Vergelijk het met de 4-bit-versie!" },
    use: [
      { kind: "weights", mb: 16000 },
      { kind: "activations", mb: 1500 },
    ],
  },
];

HW.getWorkload = (id) => HW.WORKLOADS.find((w) => w.id === id);

/* Megabytes a workload needs on a monitor with this many pixels (1080p if unknown). */
HW.workloadUse = function (workload, pixels) {
  const scale = (pixels || 1920 * 1080) / (1920 * 1080);
  return workload.use.map((u) => ({ kind: u.kind, mb: Math.round(u.perPixel ? u.mb * scale : u.mb) }));
};

HW.workloadMB = (workload, pixels) => HW.workloadUse(workload, pixels).reduce((sum, u) => sum + u.mb, 0);
