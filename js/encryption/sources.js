/* encryption/sources.js: the sources cited in "Encryption" (see js/shared/cite.js for the format). */
(function () {
  const nist = (year, title, venue, url) => ({ authors: "National Institute of Standards and Technology", year, title, venue, url, kind: "standard" });
  const museum = (title, venue, page) => ({ authors: "Crypto Museum", year: 2024, title, venue: `cryptomuseum.com (${venue})`, url: "https://www.cryptomuseum.com/crypto/enigma/" + page, kind: "web" });

  Cite.add({
    suetonius: { authors: "Suetonius", year: 121, title: "The life of Julius Caesar, 56.6", venue: "translated by J. C. Rolfe, 1913; Lexundria", url: "https://lexundria.com/suet_jul/56.6/r", kind: "book" },
    frequencies: { authors: "Cornell University, Department of Mathematics", year: 2004, title: "English letter frequency", venue: "Math Explorer's Club: cryptography", url: "https://pi.math.cornell.edu/~mec/2003-2004/cryptography/subs/frequencies.html", kind: "web" },
    mtuvig: { authors: "Shene, C.-K.", year: 2014, title: "The Vigenère cipher: introduction", venue: "Michigan Technological University (history, after D. Kahn, The codebreakers, and S. Singh, The code book)", url: "https://pages.mtu.edu/~shene/NSF-4/Tutorial/VIG/Vig-Intro.html", kind: "web" },
    vernam1919: { authors: "Vernam, G. S.", year: 1919, title: "Secret signaling system", venue: "US patent 1,310,719, filed in 1918", url: "https://patents.google.com/patent/US1310719A/en", kind: "paper" },
    shannon1949: { authors: "Shannon, C. E.", year: 1949, title: "Communication theory of secrecy systems", venue: "Bell System Technical Journal, 28(4), 656–715", url: "https://doi.org/10.1002/j.1538-7305.1949.tb00928.x", kind: "paper" },
    venona: { authors: "National Security Agency", year: 2009, title: "VENONA: an overview", venue: "Cryptologic Almanac (released in 2009)", url: "https://media.defense.gov/2021/Jun/29/2002752012/-1/-1/0/VENONA_AN_OVERVIEW.PDF", kind: "article" },
    cmworking: museum("Working principle of the Enigma", "rotors, reflector, plugboard and double stepping", "working.htm"),
    cmwiring: museum("Enigma wiring", "the wiring and notches of every rotor", "wiring.htm"),
    cmhist: museum("History of the Enigma", "Scherbius, Rejewski and Bletchley Park", "hist.htm"),
    hamer1997: { authors: "Hamer, D. H.", year: 1997, title: "Enigma: actions involved in the 'double stepping' of the middle rotor", venue: "Cryptologia, 21(1), 47–50", url: "https://doi.org/10.1080/0161-119791885779", kind: "paper" },
    cellar1930: { authors: "Weierud, F.", year: 2000, title: "The Enigma test message from 1930", venue: "CryptoCellar", url: "https://cryptocellar.org/enigma/e-message-1930.html", kind: "web" },
    dh1976: { authors: "Diffie, W. & Hellman, M. E.", year: 1976, title: "New directions in cryptography", venue: "IEEE Transactions on Information Theory, 22(6), 644–654", url: "https://doi.org/10.1109/TIT.1976.1055638", kind: "paper" },
    rsa1978: { authors: "Rivest, R. L., Shamir, A. & Adleman, L.", year: 1978, title: "A method for obtaining digital signatures and public-key cryptosystems", venue: "Communications of the ACM, 21(2), 120–126", url: "https://people.csail.mit.edu/rivest/Rsapaper.pdf", kind: "paper" },
    sp80057: nist(2020, "Recommendation for key management: part 1, general", "SP 800-57 part 1, revision 5 (table 2: key sizes)", "https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final"),
    rfc8446: { authors: "Rescorla, E.", year: 2018, title: "The Transport Layer Security (TLS) protocol version 1.3", venue: "RFC 8446", url: "https://www.rfc-editor.org/rfc/rfc8446", kind: "standard" },
    fips203: nist(2024, "Module-lattice-based key-encapsulation mechanism standard", "FIPS 203 (ML-KEM)", "https://csrc.nist.gov/pubs/fips/203/final"),
    fips186: nist(2023, "Digital signature standard (DSS)", "FIPS 186-5", "https://csrc.nist.gov/pubs/fips/186-5/final"),
    fips180: nist(2015, "Secure hash standard (SHS)", "FIPS 180-4 (SHA-256 and its family)", "https://csrc.nist.gov/pubs/fips/180-4/upd1/final"),
    sha1collision: { authors: "Stevens, M. et al.", year: 2017, title: "The first collision for full SHA-1", venue: "Cryptology ePrint Archive, 2017/190", url: "https://eprint.iacr.org/2017/190", kind: "paper" },
    sp80063b: nist(2025, "Digital identity guidelines: authentication and authenticator management", "SP 800-63B-4, section 3.1.1.2 (password verifiers)", "https://pages.nist.gov/800-63-4/sp800-63b.html"),
    owasp: { authors: "OWASP", year: 2026, title: "Password storage cheat sheet", venue: "OWASP Cheat Sheet Series (read in December 2026)", url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html", kind: "docs" },
  });
})();

// "[@id]" in any text of this course becomes a numbered citation
Course.rich = Cite.wrap(Course.rich);
