/*
 * hardware/sources.js: the sources cited in the hardware simulator (see js/shared/cite.js).
 *
 * The simulator draws its panels with template strings, so the texts are not built by one rich-text
 * function. Instead a MutationObserver turns every "[@id]" that appears on the page into a citation
 * (Cite.scan), and one live list of sources sits at the bottom of the page. Numbers stay the same
 * when a panel is drawn again, because Cite.begin() is called only once.
 */
Cite.add({
  hennessy2019: { authors: "Hennessy, J. L. & Patterson, D. A.", year: 2019, title: "Computer architecture: a quantitative approach (6th edition)", venue: "Morgan Kaufmann (memory hierarchy, caches, GPUs, power and heat)", url: "https://search.worldcat.org/search?q=bn:9780128119051", kind: "book" },
  patterson2020: { authors: "Patterson, D. A. & Hennessy, J. L.", year: 2020, title: "Computer organization and design: the hardware/software interface (RISC-V edition, 2nd edition)", venue: "Morgan Kaufmann (fetch, decode, execute; the program counter)", url: "https://search.worldcat.org/search?q=bn:9780128203316", kind: "book" },
  denning2005: { authors: "Denning, P. J.", year: 2005, title: "The locality principle", venue: "Communications of the ACM, 48(7), 19–24", url: "https://doi.org/10.1145/1070838.1070856", kind: "paper" },
  norvig: { authors: "Norvig, P.", year: 2001, title: "Teach yourself programming in ten years", venue: "norvig.com (the table of approximate timings for a PC)", url: "https://norvig.com/21-days.html", kind: "web" },
  ostepdisks: { authors: "Arpaci-Dusseau, R. H. & Arpaci-Dusseau, A. C.", year: 2023, title: "Hard disk drives", venue: "Operating systems: three easy pieces, chapter 37 (seek time and rotational delay)", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf", kind: "book" },
  ostepssd: { authors: "Arpaci-Dusseau, R. H. & Arpaci-Dusseau, A. C.", year: 2023, title: "Flash-based SSDs", venue: "Operating systems: three easy pieces, chapter 44 (wear out, TRIM)", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf", kind: "book" },
  msdefrag: { authors: "Microsoft", year: 2025, title: "defrag", venue: "Windows commands documentation (optimisation and retrim)", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/defrag", kind: "docs" },
  winsearch: { authors: "Microsoft", year: 2025, title: "Windows Search", venue: "Windows developer documentation (the indexer)", url: "https://learn.microsoft.com/en-us/windows/win32/search/windows-search", kind: "docs" },
  uefi: { authors: "UEFI Forum", year: 2024, title: "UEFI specifications", venue: "uefi.org (boot services, Secure Boot)", url: "https://uefi.org/specifications", kind: "standard" },
  jedecddr5: { authors: "JEDEC", year: 2024, title: "JESD79-5: DDR5 SDRAM standard", venue: "JEDEC Solid State Technology Association", url: "https://www.jedec.org/standards-documents/docs/jesd79-5", kind: "standard" },
  plus80: { authors: "CLEAResult", year: 2025, title: "80 PLUS: certified power supplies", venue: "the 80 PLUS efficiency levels", url: "https://www.clearesult.com/80plus/", kind: "web" },
  sataio: { authors: "SATA-IO", year: 2025, title: "Serial ATA specifications", venue: "sata-io.org (6 Gb/s)", url: "https://sata-io.org/", kind: "standard" },
  nvme: { authors: "NVM Express", year: 2024, title: "NVM Express specifications", venue: "nvmexpress.org", url: "https://nvmexpress.org/specifications/", kind: "standard" },
  pcisig: { authors: "PCI-SIG", year: 2025, title: "PCI Express specifications", venue: "pcisig.com", url: "https://pcisig.com/specifications", kind: "standard" },
  intelsdm: { authors: "Intel", year: 2025, title: "Intel 64 and IA-32 architectures software developer's manual", venue: "volume 3, power and thermal management (thermal monitor)", url: "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html", kind: "docs" },
  cuda: { authors: "NVIDIA", year: 2025, title: "CUDA C++ programming guide", venue: "introduction: the benefits of using GPUs", url: "https://docs.nvidia.com/cuda/cuda-c-programming-guide/", kind: "docs" },
  krizhevsky2017: { authors: "Krizhevsky, A., Sutskever, I. & Hinton, G. E.", year: 2017, title: "ImageNet classification with deep convolutional neural networks", venue: "Communications of the ACM, 60(6), 84–90 (training a neural network on GPUs)", url: "https://doi.org/10.1145/3065386", kind: "paper" },
});

(function () {
  Cite.begin();
  const list = Cite.list("hw-sources");
  const scan = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue.includes("[@") && node.parentNode) Cite.scan(node.parentNode);
    } else if (node.nodeType === Node.ELEMENT_NODE && node.textContent.includes("[@")) {
      Cite.scan(node);
    }
  };
  new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", () => {
    (document.getElementById("hw-app") || document.body).append(list);
    scan(document.body);
  });
})();
