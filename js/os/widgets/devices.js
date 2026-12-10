/*
 * widgets/devices.js: how the kernel finds the right driver, with two lookup tables.
 *
 *   OS.widgets.devices({ mode: "irq" | "usb", system })
 *
 *   irq  A device needs attention and sends an interrupt. The CPU looks up the number in the
 *        interrupt table, which points to the driver that handles it.
 *   usb  You plug in a USB device. The kernel asks what kind of device it is (its class) and
 *        looks for a matching driver in its driver table. Then the device gets a name programs can use.
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};

(function () {
  OS.addText({
    dvMode: { en: "Part", nl: "Onderdeel" },
    dvIrq: { en: "Interrupts", nl: "Interrupts" },
    dvUsb: { en: "Plug in a USB device", nl: "USB-apparaat insteken" },
    dvPick: { en: "Choose a device", nl: "Kies een apparaat" },
    dvIrqTable: { en: "Interrupt table (example numbers)", nl: "Interrupttabel (voorbeeldnummers)" },
    dvUsbTable: { en: "Driver table: which driver for which kind of device", nl: "Drivertabel: welke driver bij welk soort apparaat" },
    dvVector: { en: "Number", nl: "Nummer" },
    dvDevice: { en: "Device", nl: "Apparaat" },
    dvDriver: { en: "Driver", nl: "Driver" },
    dvClass: { en: "USB class", nl: "USB-klasse" },
    dvKind: { en: "Kind", nl: "Soort" },
    dvNone: { en: "(no driver)", nl: "(geen driver)" },
  });

  const sys3 = (linux, windows, macos) => ({ linux, windows, macos });

  const IRQ = [
    {
      id: "timer",
      vector: 236,
      subject: { en: "The timer", nl: "De timer" },
      name: { en: "Timer", nl: "Timer" },
      driver: sys3("local APIC timer", "HAL clock interrupt", "timer (AIC)"),
      after: { en: "The timer goes off many times per second. The **scheduler** checks if the running process has had its turn, and may switch to another one. This is how one core can run many programs \"at the same time\".", nl: "De timer gaat vele keren per seconde af. De **planner** kijkt of het draaiende proces zijn beurt heeft gehad, en wisselt misschien naar een ander. Zo kan één kern veel programma's \"tegelijk\" draaien." },
    },
    {
      id: "keyboard",
      vector: 34,
      subject: { en: "The keyboard", nl: "Het toetsenbord" },
      name: { en: "Keyboard", nl: "Toetsenbord" },
      driver: sys3("usbhid + hid-generic", "kbdhid.sys", "IOHIDFamily"),
      after: { en: "The driver turns the signal into a key event and gives it to the window system, which sends it to the window with the focus.", nl: "De driver maakt van het signaal een toetsgebeurtenis en geeft die aan het venstersysteem, dat hem naar het venster met de focus stuurt." },
    },
    {
      id: "mouse",
      vector: 35,
      subject: { en: "The mouse", nl: "De muis" },
      name: { en: "Mouse", nl: "Muis" },
      driver: sys3("usbhid + hid-generic", "mouhid.sys", "IOHIDFamily"),
      after: { en: "The driver reads how far the mouse moved; the window system moves the pointer.", nl: "De driver leest hoe ver de muis bewoog; het venstersysteem verschuift de aanwijzer." },
    },
    {
      id: "disk",
      vector: 38,
      subject: { en: "The SSD", nl: "De SSD" },
      name: { en: "SSD (NVMe)", nl: "SSD (NVMe)" },
      driver: sys3("nvme", "stornvme.sys", "IONVMeFamily"),
      after: { en: "The SSD says: the data you asked for is now in memory. The kernel wakes up the process that was waiting for it.", nl: "De SSD meldt: de gegevens die je vroeg staan nu in het geheugen. De kernel maakt het proces wakker dat erop wachtte." },
    },
    {
      id: "network",
      vector: 41,
      subject: { en: "The network card", nl: "De netwerkkaart" },
      name: { en: "Network card", nl: "Netwerkkaart" },
      driver: sys3("e1000e", { en: "the maker's driver", nl: "driver van de fabrikant" }, "IONetworkingFamily"),
      after: { en: "A network packet has arrived. The driver hands it to the network part of the kernel, which finds the program it is meant for.", nl: "Er is een netwerkpakket binnen. De driver geeft het aan het netwerkdeel van de kernel, dat het programma zoekt waarvoor het bedoeld is." },
    },
  ];

  const CLASSES = [
    { code: "0x03", kind: { en: "Human interface (mouse, keyboard)", nl: "Invoer (muis, toetsenbord)" }, driver: sys3("usbhid", "hidusb.sys", "IOHIDFamily") },
    { code: "0x08", kind: { en: "Mass storage (USB stick)", nl: "Opslag (USB-stick)" }, driver: sys3("usb-storage / uas", "USBSTOR.SYS", "IOUSBMassStorageDriver") },
    { code: "0x0E", kind: { en: "Video (webcam)", nl: "Video (webcam)" }, driver: sys3("uvcvideo", "usbvideo.sys", "UVC (built in)") },
    { code: "0x01", kind: { en: "Audio (headset)", nl: "Audio (headset)" }, driver: sys3("snd-usb-audio", "usbaudio2.sys", "AppleUSBAudio") },
    { code: "0xFF", kind: { en: "Vendor specific", nl: "Eigen soort van de fabrikant" }, driver: null },
  ];

  const USB = [
    { id: "stick", name: { en: "USB stick", nl: "USB-stick" }, cls: "0x08", ids: "0781:5583", file: sys3("/dev/sdb1 → /media/student/USB", "E:\\", "/dev/disk4s1 → /Volumes/USB"), use: { en: "The file manager shows the stick. Programs open files on it as on any other disk.", nl: "De bestandsbeheerder laat de stick zien. Programma's openen er bestanden op zoals op elke andere schijf." } },
    { id: "mouse", name: { en: "Mouse", nl: "Muis" }, cls: "0x03", ids: "046d:c077", file: sys3("/dev/input/event7", "\\Device\\PointerClass1", "IOHIDDevice"), use: { en: "The pointer moves. You did not install anything: the driver for this class comes with the system.", nl: "De aanwijzer beweegt. Je hebt niets geïnstalleerd: de driver voor deze klasse zit bij het systeem." } },
    { id: "webcam", name: { en: "Webcam", nl: "Webcam" }, cls: "0x0E", ids: "046d:0825", file: sys3("/dev/video0", { en: "Camera (in the Camera app)", nl: "Camera (in de app Camera)" }, { en: "FaceTime HD Camera list", nl: "lijst met camera's" }), use: { en: "A video app can now ask the kernel for pictures. The system can ask you first whether the app may use the camera.", nl: "Een video-app kan de kernel nu om beelden vragen. Het systeem kan je eerst vragen of die app de camera mag gebruiken." } },
    { id: "odd", name: { en: "Special measuring device", nl: "Speciaal meetapparaat" }, cls: "0xFF", ids: "1a2b:3c4d", file: null, use: { en: "There is no driver for this device. It is listed (`lsusb`, Device Manager, System Information), but nothing can use it until you install the maker's driver.", nl: "Er is geen driver voor dit apparaat. Het staat wel in de lijst (`lsusb`, Apparaatbeheer, Systeeminformatie), maar niets kan het gebruiken tot je de driver van de fabrikant installeert." } },
  ];

  const val = (v, system) => {
    if (v == null) return "";
    const x = typeof v === "object" && (v.linux || v.windows || v.macos) ? v[system] : v;
    return typeof x === "object" ? OS.L(x) : x;
  };

  function irqSteps(dev, system) {
    return [
      { row: null, text: { en: `${dev.subject.en} needs attention and sends an **interrupt** with a number: ${dev.vector}.`, nl: `${dev.subject.nl} heeft aandacht nodig en stuurt een **interrupt** met een nummer: ${dev.vector}.` } },
      { row: null, text: { en: "The CPU stops the program it was running (it saves where it was) and switches to kernel mode.", nl: "De processor stopt het programma dat hij draaide (hij onthoudt waar hij was) en schakelt naar kernelmodus." } },
      { row: dev.id, text: { en: `The CPU looks up number ${dev.vector} in the **interrupt table**. That row points to the driver: \`${val(dev.driver, system)}\`.`, nl: `De processor zoekt nummer ${dev.vector} op in de **interrupttabel**. Die regel wijst naar de driver: \`${val(dev.driver, system)}\`.` } },
      { row: dev.id, text: dev.after },
      { row: null, text: { en: "Done: the CPU goes back to the program it stopped, which notices nothing.", nl: "Klaar: de processor gaat terug naar het programma dat hij stopte, dat er niets van merkt." } },
    ];
  }

  function usbSteps(dev, system) {
    const match = CLASSES.find((c) => c.code === dev.cls);
    const steps = [
      { row: null, text: { en: "You plug in the device. The USB controller notices it and sends an interrupt.", nl: "Je steekt het apparaat in. De USB-controller merkt het en stuurt een interrupt." } },
      { row: null, text: { en: `The kernel asks the device who it is. The device answers with its **descriptor**: class ${dev.cls}, maker and product ${dev.ids}.`, nl: `De kernel vraagt het apparaat wie het is. Het apparaat antwoordt met zijn **descriptor**: klasse ${dev.cls}, fabrikant en product ${dev.ids}.` } },
      { row: dev.cls, text: { en: `The kernel looks for class ${dev.cls} in its **driver table**.`, nl: `De kernel zoekt klasse ${dev.cls} in zijn **drivertabel**.` } },
    ];
    if (!match.driver) {
      steps.push({ row: dev.cls, text: { en: "No driver is linked to this class: the kernel does not know how to talk to this device.", nl: "Bij deze klasse hoort geen driver: de kernel weet niet hoe hij met dit apparaat moet praten." } });
      steps.push({ row: null, text: dev.use });
      return steps;
    }
    steps.push({ row: dev.cls, text: { en: `Found: \`${val(match.driver, system)}\`. The kernel loads the driver (if it was not loaded yet) and lets it start the device.`, nl: `Gevonden: \`${val(match.driver, system)}\`. De kernel laadt de driver (als die nog niet geladen was) en laat hem het apparaat starten.` } });
    steps.push({ row: null, text: { en: `The device gets a name that programs can use: \`${val(dev.file, system)}\`.`, nl: `Het apparaat krijgt een naam die programma's kunnen gebruiken: \`${val(dev.file, system)}\`.` } });
    steps.push({ row: null, text: dev.use });
    return steps;
  }

  OS.widgets.devices = function (options) {
    let mode = options.mode || "irq";
    let system = options.system || "linux";
    let device = null;
    let steps = [];

    const picker = OS.el("div", { class: "os-dv-picker", attrs: { role: "group", "aria-label": OS.t("dvPick") } });
    const tableBox = OS.el("div", { class: "os-scroll" });
    const log = OS.el("ol", { class: "os-dv-log", attrs: { "aria-live": "polite" } });
    let rows = {};

    function drawTable() {
      rows = {};
      if (mode === "irq") {
        tableBox.replaceChildren(
          OS.el(
            "table",
            { class: "os-dv-table" },
            OS.el("caption", { text: OS.t("dvIrqTable") }),
            OS.el("thead", null, OS.el("tr", null, [OS.t("dvVector"), OS.t("dvDevice"), OS.t("dvDriver")].map((h) => OS.el("th", { scope: "col", text: h })))),
            OS.el("tbody", null, IRQ.map((d) => (rows[d.id] = OS.el("tr", null, OS.el("td", { text: String(d.vector) }), OS.el("td", { text: OS.L(d.name) }), OS.el("td", null, OS.el("code", { text: val(d.driver, system) }))))))
          )
        );
      } else {
        tableBox.replaceChildren(
          OS.el(
            "table",
            { class: "os-dv-table" },
            OS.el("caption", { text: OS.t("dvUsbTable") }),
            OS.el("thead", null, OS.el("tr", null, [OS.t("dvClass"), OS.t("dvKind"), OS.t("dvDriver")].map((h) => OS.el("th", { scope: "col", text: h })))),
            OS.el("tbody", null, CLASSES.map((c) => (rows[c.code] = OS.el("tr", null, OS.el("td", { text: c.code }), OS.el("td", { text: OS.L(c.kind) }), OS.el("td", null, c.driver ? OS.el("code", { text: val(c.driver, system) }) : OS.el("span", { class: "os-muted", text: OS.t("dvNone") }))))))
          )
        );
      }
    }

    function drawPicker() {
      const list = mode === "irq" ? IRQ : USB;
      OS.fill(
        picker,
        list.map((d) =>
          OS.el("button", {
            type: "button",
            class: "os-dv-dev",
            text: OS.L(d.name),
            attrs: { "aria-pressed": String(device === d) },
            on: { click: () => choose(d) },
          })
        )
      );
    }

    function choose(d) {
      device = d;
      steps = mode === "irq" ? irqSteps(d, system) : usbSteps(d, system);
      drawPicker();
      stepper.reset();
    }

    function show(i) {
      if (!device) {
        OS.fill(log, OS.el("li", { class: "os-muted", text: OS.t("dvPick") + "." }));
        return;
      }
      OS.fill(
        log,
        steps.slice(0, i + 1).map((s, n) => OS.el("li", { class: n === i ? "is-now" : "" }, OS.rich(s.text)))
      );
      for (const [key, row] of Object.entries(rows)) row.classList.toggle("is-active", key === steps[i].row);
    }

    const stepper = OS.stepper({ count: () => Math.max(1, steps.length), show });

    function redraw() {
      drawTable();
      drawPicker();
      if (device) steps = mode === "irq" ? irqSteps(device, system) : usbSteps(device, system);
      stepper.reset();
    }

    const controls = OS.el(
      "div",
      { class: "os-w-controls" },
      OS.segmented({
        label: OS.t("dvMode"),
        options: [["irq", OS.t("dvIrq")], ["usb", OS.t("dvUsb")]],
        value: mode,
        onChange: (m) => {
          mode = m;
          device = null;
          steps = [];
          redraw();
        },
      }),
      OS.segmented({ label: OS.t("chooseSystem"), options: OS.SYSTEMS.map((s) => [s, OS.systemName(s)]), value: system, onChange: (s) => ((system = s), redraw()) })
    );

    const el = OS.el("div", { class: "os-dv" }, controls, picker, OS.el("div", { class: "os-dv-grid" }, tableBox, log), stepper.el);
    redraw();
    return el;
  };
})();
