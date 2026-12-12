/* content/07-colours.js: colour codes are three bytes written in hex. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "colours",
  minutes: 20,
  title: { en: "Colour codes", nl: "Kleurcodes" },
  summary: { en: "#FF8800 is three bytes: red, green and blue.", nl: "#FF8800 is drie bytes: rood, groen en blauw." },
  intro: {
    en: "Look very closely at a screen and you see tiny red, green and blue lights. Every colour you see is a mix of those three. A colour code such as `#FF8800` just says how bright each of the three lights is, one byte each.",
    nl: "Kijk heel goed naar een scherm en je ziet piepkleine rode, groene en blauwe lampjes. Elke kleur die je ziet is een mengsel van die drie. Een kleurcode zoals `#FF8800` zegt alleen hoe fel elk van de drie lampjes is, met één byte per lampje.",
  },
  blocks: [
    { h: { en: "Three bytes", nl: "Drie bytes" } },
    {
      p: {
        en: "Each **channel** (red, green, blue) is one byte: a number from 0 (off) to 255 (as bright as possible). Together that is 3 bytes = 24 bits, which gives 2^24 = 16 777 216 different colours. This is the RGB colour model [@csscolor4].",
        nl: "Elk **kanaal** (rood, groen, blauw) is één byte: een getal van 0 (uit) tot en met 255 (zo fel mogelijk). Samen is dat 3 bytes = 24 bits, en dat geeft 2^24 = 16 777 216 verschillende kleuren. Dit is het RGB-kleurmodel [@csscolor4].",
      },
    },
    {
      p: {
        en: "A byte is always exactly two hex digits. So the colour is written as `#` followed by three pairs of hex digits: `#RRGGBB`. In `#FF8800`: red = FF_16 = 255, green = 88_16 = 136, blue = 00_16 = 0. That is orange.",
        nl: "Een byte is altijd precies twee hexcijfers. Daarom schrijf je de kleur als `#` gevolgd door drie paren hexcijfers: `#RRGGBB`. In `#FF8800`: rood = FF_16 = 255, groen = 88_16 = 136, blauw = 00_16 = 0. Dat is oranje.",
      },
    },
    { steps: () => NB.num.hexToRgb("#1E90FF"), title: { en: "#1E90FF to RGB", nl: "#1E90FF naar RGB" } },
    { steps: () => NB.num.rgbToHex([255, 136, 0]), title: { en: "rgb(255, 136, 0) to hex", nl: "rgb(255, 136, 0) naar hex" } },
    {
      widget: "colour",
      title: { en: "Mix a colour", nl: "Meng een kleur" },
      options: { rgb: [30, 144, 255] },
      tryThis: [
        { en: "Make yellow. Which two lights do you need? (Light mixes differently from paint.)", nl: "Maak geel. Welke twee lampjes heb je nodig? (Licht mengt anders dan verf.)" },
        { en: "Set all three channels to the same value. What kind of colour do you always get?", nl: "Zet alle drie de kanalen op dezelfde waarde. Wat voor kleur krijg je altijd?" },
        { en: "Type `#F80`. Which 6-digit code does it become?", nl: "Typ `#F80`. Welke code van 6 hexcijfers wordt het?" },
        { en: "Make a colour, then change one channel by 1. Can you see the difference?", nl: "Maak een kleur en verander dan één kanaal met 1. Zie je het verschil?" },
      ],
    },
    {
      table: {
        caption: { en: "Some colours to recognise", nl: "Een paar kleuren om te herkennen" },
        head: [{ en: "Code", nl: "Code" }, "R", "G", "B", { en: "Colour", nl: "Kleur" }],
        rows: [
          ["`#000000`", "0", "0", "0", { en: "black: all lights off", nl: "zwart: alle lampjes uit" }],
          ["`#FFFFFF`", "255", "255", "255", { en: "white: all lights fully on", nl: "wit: alle lampjes vol aan" }],
          ["`#FF0000`", "255", "0", "0", { en: "red", nl: "rood" }],
          ["`#00FF00`", "0", "255", "0", { en: "green", nl: "groen" }],
          ["`#0000FF`", "0", "0", "255", { en: "blue", nl: "blauw" }],
          ["`#FFFF00`", "255", "255", "0", { en: "yellow = red + green", nl: "geel = rood + groen" }],
          ["`#00FFFF`", "0", "255", "255", { en: "cyan = green + blue", nl: "cyaan = groen + blauw" }],
          ["`#FF00FF`", "255", "0", "255", { en: "magenta = red + blue", nl: "magenta = rood + blauw" }],
          ["`#808080`", "128", "128", "128", { en: "grey: R = G = B", nl: "grijs: R = G = B" }],
        ],
      },
    },
    {
      note: {
        en: "You can often guess a colour from its code: look at how big the three pairs are, and which one is biggest. `#E0F0FF` has three high values, so it is very light, with a little more blue: a pale blue. `#203040` has three low values, so it is dark.",
        nl: "Vaak kun je een kleur raden uit de code: kijk hoe groot de drie paren zijn, en welk paar het grootst is. `#E0F0FF` heeft drie hoge waarden, dus het is heel licht, met iets meer blauw: lichtblauw. `#203040` heeft drie lage waarden, dus het is donker.",
      },
      kind: "think",
      title: { en: "Reading a code", nl: "Een code lezen" },
    },
    { exercises: { types: ["hexToRgb", "rgbToHex"], count: 4, level: 1 }, title: { en: "Colour codes", nl: "Kleurcodes" } },
    { h: { en: "Short codes and transparency", nl: "Korte codes en transparantie" } },
    {
      p: {
        en: "**Short codes:** `#F80` is short for `#FF8800`: every digit is written twice [@csscolor4]. This only works for colours whose pairs are two of the same digit, so only 16 × 16 × 16 = 4096 colours can be written this way.",
        nl: "**Korte codes:** `#F80` is kort voor `#FF8800`: elk cijfer wordt twee keer geschreven [@csscolor4]. Dat kan alleen bij kleuren waarvan elk paar uit twee dezelfde cijfers bestaat, dus zo kun je maar 16 × 16 × 16 = 4096 kleuren schrijven.",
      },
    },
    {
      p: {
        en: "**Transparency:** a fourth byte, the *alpha* channel, says how see-through the colour is: 00 = invisible, FF = solid [@csscolor4]. `#FF880080` is orange at 80_16 / FF_16 = 128 / 255 ≈ 50% opacity. Colours with alpha take 4 bytes = 32 bits.",
        nl: "**Transparantie:** een vierde byte, het *alfakanaal*, zegt hoe doorzichtig de kleur is: 00 = onzichtbaar, FF = helemaal dekkend [@csscolor4]. `#FF880080` is oranje met een dekking van 80_16 / FF_16 = 128 / 255 ≈ 50%. Kleuren met alfa nemen 4 bytes = 32 bits in beslag.",
      },
    },
    {
      p: {
        en: "**How big is one screen image?** A full-HD screen has 1920 × 1080 = 2 073 600 pixels. At 3 bytes per pixel, one image is 6 220 800 bytes ≈ 6.2 MB. A film at 30 images per second would need about 187 MB per second. That is why images and video are compressed (for example as JPEG, PNG or H.264).",
        nl: "**Hoe groot is één schermbeeld?** Een full-hd-scherm heeft 1920 × 1080 = 2 073 600 pixels. Met 3 bytes per pixel is één beeld 6 220 800 bytes ≈ 6,2 MB. Een film met 30 beelden per seconde zou ongeveer 187 MB per seconde nodig hebben. Daarom worden beelden en video gecomprimeerd (bijvoorbeeld als JPEG, PNG of H.264).",
      },
    },
    { exercises: { types: ["hexToRgb", "rgbToHex"], count: 4, level: 3 }, title: { en: "Harder colours", nl: "Moeilijkere kleuren" } },
  ],
});
