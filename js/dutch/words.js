/*
 * js/dutch/words.js: the word pool.
 *
 * One noun per line:   article word | English | plural
 * The plural is left out for words that are rarely used in the plural (most abstract nouns).
 * Each block is one kind of noun; the sentence patterns in sentences.js pick nouns by kind,
 * so "the bridge is closed today" is only made with buildings, "I have pain in my ..." only
 * with body parts, and so on.
 *
 *   thing    objects, food, clothes, transport       person   people
 *   animal   animals                                  body     body parts
 *   building buildings and rooms                      outside  outdoor places, nature, geography
 *   idea     abstract nouns, activities, events       time     time words ("this week", "that year")
 *   past     time words that only sound right with die/dat ("that night")
 *
 * To add a word: put it in the right block. Check the article in a dictionary first
 * (woordenlijst.org): a few nouns take both de and het, leave those out.
 */
window.DU = window.DU || {};

DU.WORDS = {
  thing: `
de tafel | table | tafels
de stoel | chair | stoelen
de deur | door | deuren
de muur | wall | muren
de vloer | floor | vloeren
de lamp | lamp | lampen
de kast | cupboard | kasten
de bank | couch | banken
de pen | pen | pennen
de tas | bag | tassen
de sleutel | key | sleutels
de fiets | bicycle | fietsen
de auto | car | auto's
de bus | bus | bussen
de trein | train | treinen
de boot | boat | boten
de vrachtwagen | truck | vrachtwagens
de wagen | cart, car | wagens
de motor | engine, motorbike | motoren
de helm | helmet | helmen
de telefoon | phone | telefoons
de computer | computer | computers
de laptop | laptop | laptops
de printer | printer | printers
de camera | camera | camera's
de radio | radio | radio's
de televisie | television | televisies
de stekker | plug | stekkers
de batterij | battery | batterijen
de klok | clock | klokken
de bril | glasses | brillen
de jas | coat | jassen
de broek | trousers | broeken
de trui | jumper | truien
de jurk | dress | jurken
de rok | skirt | rokken
de schoen | shoe | schoenen
de handschoen | glove | handschoenen
de sok | sock | sokken
de laars | boot | laarzen
de hoed | hat | hoeden
de pet | cap | petten
de muts | woolly hat | mutsen
de sjaal | scarf | sjaals
de das | tie | dassen
de riem | belt | riemen
de ring | ring | ringen
de ketting | necklace | kettingen
de armband | bracelet | armbanden
de oorbel | earring | oorbellen
de knoop | button | knopen
de mok | mug | mokken
de vork | fork | vorken
de lepel | spoon | lepels
de pan | pan | pannen
de schaal | bowl | schalen
de pot | pot, jar | potten
de theepot | teapot | theepotten
de fles | bottle | flessen
de koelkast | fridge | koelkasten
de oven | oven | ovens
de magnetron | microwave | magnetrons
de waterkoker | kettle | waterkokers
de machine | machine | machines
de wasmachine | washing machine | wasmachines
de stofzuiger | vacuum cleaner | stofzuigers
de kraan | tap | kranen
de douche | shower | douches
de spiegel | mirror | spiegels
de handdoek | towel | handdoeken
de zeep | soap
de tandenborstel | toothbrush | tandenborstels
de borstel | brush | borstels
de kam | comb | kammen
de deken | blanket | dekens
de krant | newspaper | kranten
de brief | letter | brieven
de envelop | envelope | enveloppen
de postzegel | stamp | postzegels
de kaart | card, map | kaarten
de foto | photo | foto's
de map | folder | mappen
de agenda | diary | agenda's
de kalender | calendar | kalenders
de rekenmachine | calculator | rekenmachines
de gum | rubber, eraser | gummen
de schaar | scissors | scharen
de hamer | hammer | hamers
de spijker | nail | spijkers
de emmer | bucket | emmers
de doos | box | dozen
de zak | bag, pocket | zakken
de rugzak | backpack | rugzakken
de koffer | suitcase | koffers
de portemonnee | wallet | portemonnees
de paraplu | umbrella | paraplu's
de mand | basket | manden
de kaars | candle | kaarsen
de vaas | vase | vazen
de tent | tent | tenten
de vlag | flag | vlaggen
de bal | ball | ballen
de pop | doll | poppen
de appel | apple | appels
de peer | pear | peren
de banaan | banana | bananen
de sinaasappel | orange | sinaasappels
de aardbei | strawberry | aardbeien
de tomaat | tomato | tomaten
de aardappel | potato | aardappelen
de wortel | carrot | wortels
de ui | onion | uien
de kaas | cheese | kazen
de boterham | slice of bread | boterhammen
de taart | cake | taarten
de koek | biscuit | koeken
de pizza | pizza | pizza's
de soep | soup
de saus | sauce | sauzen
de boter | butter
de suiker | sugar
de olie | oil
de melk | milk
de koffie | coffee
de thee | tea
de wijn | wine | wijnen
de steen | stone | stenen
de bloem | flower | bloemen
de plant | plant | planten
de boom | tree | bomen
het boek | book | boeken
het woordenboek | dictionary | woordenboeken
het tijdschrift | magazine | tijdschriften
het schrift | exercise book | schriften
het potlood | pencil | potloden
het papier | paper
het bed | bed | bedden
het raam | window | ramen
het dak | roof | daken
het gordijn | curtain | gordijnen
het tapijt | carpet | tapijten
het kussen | pillow, cushion | kussens
het laken | sheet | lakens
het schilderij | painting | schilderijen
het beeld | statue | beelden
het bureau | desk | bureaus
het toilet | toilet | toiletten
het bad | bath | baden
het fornuis | cooker | fornuizen
het aanrecht | kitchen counter | aanrechten
het stopcontact | socket | stopcontacten
het snoer | cable | snoeren
het scherm | screen | schermen
het toetsenbord | keyboard | toetsenborden
het apparaat | device | apparaten
het mobieltje | mobile phone | mobieltjes
het horloge | watch | horloges
het overhemd | shirt | overhemden
het T-shirt | T-shirt | T-shirts
het vest | cardigan | vesten
het pak | suit | pakken
het glas | glass | glazen
het bord | plate | borden
het mes | knife | messen
het kopje | cup | kopjes
het servet | napkin | servetten
het tafelkleed | tablecloth | tafelkleden
het brood | bread | broden
het broodje | bread roll | broodjes
het koekje | biscuit | koekjes
het ei | egg | eieren
het fruit | fruit
het vlees | meat
het gebak | pastry
het snoep | sweets
het ijsje | ice cream | ijsjes
het water | water
het sap | juice
het bier | beer | bieren
het zout | salt
het vliegtuig | aeroplane | vliegtuigen
het schip | ship | schepen
het wiel | wheel | wielen
het hek | fence, gate | hekken
het slot | lock | sloten
het touw | rope | touwen
het blik | tin, can | blikken
het pakket | parcel | pakketten
het cadeau | present | cadeaus
het speelgoed | toys
het spel | game | spellen
het instrument | instrument | instrumenten
het gereedschap | tools
het geld | money
het kaartje | ticket | kaartjes
het paspoort | passport | paspoorten
het rijbewijs | driving licence | rijbewijzen
het formulier | form | formulieren
het document | document | documenten
het bestand | file | bestanden
het album | album | albums
het visum | visa | visa
het hout | wood
het plastic | plastic
het gras | grass
het zand | sand
het blad | leaf | bladeren
`,

  person: `
de man | man | mannen
de vrouw | woman | vrouwen
de jongen | boy | jongens
de vader | father | vaders
de moeder | mother | moeders
de broer | brother | broers
de zus | sister | zussen
de oom | uncle | ooms
de tante | aunt | tantes
de opa | grandad | opa's
de oma | grandma | oma's
de zoon | son | zonen
de dochter | daughter | dochters
de neef | nephew, cousin | neven
de nicht | niece, cousin | nichten
de vriend | friend | vrienden
de vriendin | friend (f) | vriendinnen
de buurman | neighbour | buren
de buurvrouw | neighbour (f) | buurvrouwen
de mens | human being | mensen
de persoon | person | personen
de baby | baby | baby's
de leraar | teacher | leraren
de lerares | teacher (f) | leraressen
de leerling | pupil | leerlingen
de student | student | studenten
de dokter | doctor | dokters
de arts | doctor | artsen
de huisarts | GP | huisartsen
de tandarts | dentist | tandartsen
de verpleegkundige | nurse | verpleegkundigen
de collega | colleague | collega's
de baas | boss | bazen
de directeur | director | directeuren
de politieagent | police officer | politieagenten
de kok | cook | koks
de bakker | baker | bakkers
de slager | butcher | slagers
de kapper | hairdresser | kappers
de ober | waiter | obers
de verkoper | salesperson | verkopers
de chauffeur | driver | chauffeurs
de piloot | pilot | piloten
de boer | farmer | boeren
de postbode | postman | postbodes
de schrijver | writer | schrijvers
de kunstenaar | artist | kunstenaars
de zanger | singer | zangers
de journalist | journalist | journalisten
de advocaat | lawyer | advocaten
de rechter | judge | rechters
de burgemeester | mayor | burgemeesters
de koning | king | koningen
de koningin | queen | koninginnen
de klant | customer | klanten
de gast | guest | gasten
de bezoeker | visitor | bezoekers
de toerist | tourist | toeristen
de reiziger | traveller | reizigers
de speler | player | spelers
de winnaar | winner | winnaars
de eigenaar | owner | eigenaren
het kind | child | kinderen
het kleinkind | grandchild | kleinkinderen
het meisje | girl | meisjes
het jongetje | little boy | jongetjes
het zusje | little sister | zusjes
het broertje | little brother | broertjes
het neefje | little nephew | neefjes
het nichtje | little niece | nichtjes
het lid | member | leden
het familielid | relative | familieleden
het echtpaar | married couple | echtparen
`,

  animal: `
de hond | dog | honden
de kat | cat | katten
de vogel | bird | vogels
de vis | fish | vissen
de walvis | whale | walvissen
de haai | shark | haaien
de koe | cow | koeien
de geit | goat | geiten
de kip | chicken | kippen
de haan | rooster | hanen
de eend | duck | eenden
de ezel | donkey | ezels
de muis | mouse | muizen
de rat | rat | ratten
de leeuw | lion | leeuwen
de tijger | tiger | tijgers
de olifant | elephant | olifanten
de aap | monkey | apen
de beer | bear | beren
de wolf | wolf | wolven
de vos | fox | vossen
de slang | snake | slangen
de spin | spider | spinnen
de vlieg | fly | vliegen
de mug | mosquito | muggen
de bij | bee | bijen
de mier | ant | mieren
de vlinder | butterfly | vlinders
de uil | owl | uilen
de duif | pigeon | duiven
de meeuw | seagull | meeuwen
de kikker | frog | kikkers
de schildpad | tortoise | schildpadden
de egel | hedgehog | egels
de eekhoorn | squirrel | eekhoorns
de giraf | giraffe | giraffen
de zebra | zebra | zebra's
de pinguïn | penguin | pinguïns
de slak | snail | slakken
het dier | animal | dieren
het huisdier | pet | huisdieren
het beest | beast, animal | beesten
het paard | horse | paarden
het nijlpaard | hippo | nijlpaarden
het schaap | sheep | schapen
het varken | pig | varkens
het konijn | rabbit | konijnen
het hert | deer | herten
het kalf | calf | kalveren
het lam | lamb | lammeren
het veulen | foal | veulens
het kuiken | chick | kuikens
het insect | insect | insecten
het hondje | puppy, little dog | hondjes
het katje | kitten | katjes
het vogeltje | little bird | vogeltjes
het visje | little fish | visjes
`,

  body: `
de neus | nose | neuzen
de mond | mouth | monden
de arm | arm | armen
de hand | hand | handen
de vinger | finger | vingers
de duim | thumb | duimen
de voet | foot | voeten
de teen | toe | tenen
de knie | knee | knieën
de enkel | ankle | enkels
de pols | wrist | polsen
de elleboog | elbow | ellebogen
de schouder | shoulder | schouders
de rug | back | ruggen
de buik | belly | buiken
de nek | neck | nekken
de keel | throat | kelen
de tand | tooth | tanden
de kies | molar | kiezen
de lip | lip | lippen
de tong | tongue | tongen
de wang | cheek | wangen
de maag | stomach | magen
de heup | hip | heupen
het hoofd | head | hoofden
het voorhoofd | forehead | voorhoofden
het oog | eye | ogen
het oor | ear | oren
het been | leg | benen
het gezicht | face | gezichten
het hart | heart | harten
het bot | bone | botten
het gewricht | joint | gewrichten
`,

  building: `
de school | school | scholen
de kerk | church | kerken
de winkel | shop | winkels
de supermarkt | supermarket | supermarkten
de bibliotheek | library | bibliotheken
de apotheek | pharmacy | apotheken
de bakkerij | bakery | bakkerijen
de fabriek | factory | fabrieken
de garage | garage | garages
de boerderij | farm | boerderijen
de universiteit | university | universiteiten
de gevangenis | prison | gevangenissen
de bank | bank | banken
de keuken | kitchen | keukens
de kamer | room | kamers
de woonkamer | living room | woonkamers
de slaapkamer | bedroom | slaapkamers
de badkamer | bathroom | badkamers
de gang | hallway | gangen
de zolder | attic | zolders
de kelder | cellar | kelders
de lift | lift | liften
de trap | stairs | trappen
het huis | house | huizen
het ziekenhuis | hospital | ziekenhuizen
het stadhuis | town hall | stadhuizen
het warenhuis | department store | warenhuizen
het station | station | stations
het kantoor | office | kantoren
het postkantoor | post office | postkantoren
het restaurant | restaurant | restaurants
het hotel | hotel | hotels
het café | café, pub | cafés
het museum | museum | musea
het theater | theatre | theaters
het zwembad | swimming pool | zwembaden
het stadion | stadium | stadions
het kasteel | castle | kastelen
het paleis | palace | paleizen
het gebouw | building | gebouwen
het appartement | flat | appartementen
het winkelcentrum | shopping centre | winkelcentra
het balkon | balcony | balkons
het terras | terrace | terrassen
`,

  outside: `
de straat | street | straten
de weg | road | wegen
de snelweg | motorway | snelwegen
de brug | bridge | bruggen
de stoep | pavement | stoepen
de halte | stop | haltes
de kruising | crossroads | kruisingen
de markt | market | markten
de stad | city | steden
de hoofdstad | capital | hoofdsteden
de wijk | district | wijken
de buurt | neighbourhood | buurten
de tuin | garden | tuinen
de haven | harbour | havens
de berg | mountain | bergen
de heuvel | hill | heuvels
de zee | sea | zeeën
de rivier | river | rivieren
de kust | coast | kusten
de woestijn | desert | woestijnen
de zon | sun
de maan | moon
de ster | star | sterren
de wolk | cloud | wolken
het park | park | parken
het plein | square | pleinen
het strand | beach | stranden
het bos | forest | bossen
het veld | field | velden
het dorp | village | dorpen
het land | country | landen
het platteland | countryside
het eiland | island | eilanden
het meer | lake | meren
het kanaal | canal | kanalen
het pad | path | paden
het vliegveld | airport | vliegvelden
het centrum | centre | centra
het dal | valley | dalen
het gebergte | mountain range | gebergten
het landschap | landscape | landschappen
`,

  idea: `
de liefde | love
de vrijheid | freedom
de waarheid | truth
de gezondheid | health
de mogelijkheid | possibility
de schoonheid | beauty
de veiligheid | safety
de snelheid | speed
de verkoudheid | cold (illness)
de oplossing | solution
de vergadering | meeting
de opleiding | training, education
de ervaring | experience
de mening | opinion
de rekening | bill
de regering | government
de bedoeling | intention
de verandering | change
de beslissing | decision
de uitnodiging | invitation
de oefening | exercise
de vergissing | mistake
de poging | attempt
de verzekering | insurance
de tentoonstelling | exhibition
de voorstelling | show, performance
de samenleving | society
de verkiezing | election
de belasting | tax
de richting | direction
de overwinning | victory
de vraag | question
de les | lesson
de taal | language
de toekomst | future
de geschiedenis | history
de kennis | knowledge
de gebeurtenis | event
de vakantie | holiday
de informatie | information
de situatie | situation
de organisatie | organisation
de traditie | tradition
de discussie | discussion
de functie | function, job
de positie | position
de relatie | relationship
de reactie | reaction
de politie | police
de activiteit | activity
de kwaliteit | quality
de identiteit | identity
de realiteit | reality
de muziek | music
de politiek | politics
de kritiek | criticism
de techniek | technique, technology
de kunst | art
de cultuur | culture
de natuur | nature
de temperatuur | temperature
de wetenschap | science
de vriendschap | friendship
de boodschap | message, errand
de familie | family
de energie | energy
de economie | economy
de democratie | democracy
de ruzie | argument, quarrel
de kans | chance
de keuze | choice
de reden | reason
de manier | way, manner
de fout | mistake
de hulp | help
de angst | fear
de pijn | pain
de honger | hunger
de dorst | thirst
de slaap | sleep
de droom | dream
de hoop | hope
de moed | courage
de rust | rest, quiet
de stem | voice, vote
de naam | name
de plek | spot, place
de plaats | place
de ruimte | space
de afstand | distance
de prijs | price, prize
de kleur | colour
de vorm | shape
de grootte | size
de hoogte | height
de lengte | length
de warmte | warmth
de kou | cold
de gedachte | thought
de gewoonte | habit
de belofte | promise
de ziekte | illness
de geboorte | birth
de taak | task
de baan | job
de opdracht | assignment
de uitleg | explanation
de sport | sport
de wedstrijd | match, competition
de reis | journey
de cursus | course
de toets | test
de grap | joke
de zin | sentence
de wereld | world
de oorlog | war
de vrede | peace
de regel | rule
de wet | law
de straf | punishment
de schuld | debt, guilt
de winst | profit
de dienst | service
de afspraak | appointment
de dood | death
de jeugd | youth
de leeftijd | age
de verjaardag | birthday
de feestdag | public holiday
de bruiloft | wedding
de film | film
de serie | series
de website | website
de app | app
de video | video
de maaltijd | meal
de lunch | lunch
de koorts | fever
de griep | flu
de groep | group
de klas | class
de ploeg | team, squad
de aandacht | attention
de zorg | care, worry
de smaak | taste
de geur | smell
de stijl | style
de sfeer | atmosphere
de kracht | strength
de macht | power
het leven | life
het werk | work
het probleem | problem
het idee | idea
het antwoord | answer
het verhaal | story
het gesprek | conversation
het gevoel | feeling
het geluk | happiness, luck
het plezier | fun
het nieuws | news
het weer | weather
het weerbericht | weather forecast
het onweer | thunderstorm
het begin | beginning
het einde | end
het doel | goal
het plan | plan
het resultaat | result
het voordeel | advantage
het nadeel | disadvantage
het verschil | difference
het verkeer | traffic
het vervoer | transport
het gevaar | danger
het geheim | secret
het geluid | sound
het lawaai | noise
het licht | light
het donker | dark
het vuur | fire
het feest | party
het concert | concert
het examen | exam
het onderwerp | subject, topic
het vak | school subject, trade
het beroep | profession
het bedrijf | company
het salaris | salary
het contract | contract
het project | project
het systeem | system
het programma | programme
het risico | risk
het succes | success
het belang | importance
het effect | effect
het gedrag | behaviour
het karakter | character
het humeur | mood
het gebied | area
het deel | part
het stuk | piece
het aantal | number, amount
het bedrag | amount (of money)
het onderzoek | research
het onderwijs | education
het gezin | family (household)
het huwelijk | marriage
het klimaat | climate
het milieu | environment
het internet | internet
het team | team
het publiek | audience
het gezelschap | company, group
het overleg | consultation
het debat | debate
het journaal | news programme
het ontbijt | breakfast
het diner | dinner
het avondeten | evening meal
het recept | recipe, prescription
het menu | menu
het gerecht | dish
het toetje | dessert
het woord | word
het gedicht | poem
het lied | song
het liedje | song
het hoofdstuk | chapter
het artikel | article
het rapport | report
het cijfer | grade, digit
het punt | point
het voorbeeld | example
het teken | sign
het nummer | number
het adres | address
het bericht | message
het wachtwoord | password
het telefoontje | phone call
het bezoek | visit
het verlof | leave
het pensioen | pension
het ongeluk | accident
het geduld | patience
het respect | respect
het verdriet | sorrow
het talent | talent
het geloof | faith
het recht | right, law
het verleden | past
het toerisme | tourism
het optimisme | optimism
het racisme | racism
het eten | food, eating
het drinken | drinking, drinks
het zwemmen | swimming
het lezen | reading
het koken | cooking
het vertrouwen | trust
het Nederlands | Dutch (language)
het Engels | English (language)
het Frans | French (language)
het Duits | German (language)
het noorden | the north
het zuiden | the south
het oosten | the east
het westen | the west
het goud | gold
het zilver | silver
het ijzer | iron
het staal | steel
het rood | red
het blauw | blue
het groen | green
`,

  time: `
de week | week | weken
de maand | month | maanden
de zomer | summer | zomers
de winter | winter | winters
de herfst | autumn | herfsten
de lente | spring | lentes
het jaar | year | jaren
het weekend | weekend | weekenden
het voorjaar | spring | voorjaren
het najaar | autumn | najaren
het seizoen | season | seizoenen
het semester | semester | semesters
het kwartaal | quarter (of a year) | kwartalen
`,

  past: `
de dag | day | dagen
de ochtend | morning | ochtenden
de middag | afternoon | middagen
de avond | evening | avonden
de nacht | night | nachten
het moment | moment | momenten
het uur | hour | uren
het kwartier | quarter of an hour | kwartieren
`,
};

/* Parse the blocks above into DU.nouns: [{id, art, word, gloss, plural, kind}]. */
DU.nouns = (function () {
  const list = [];
  const seen = new Set();
  for (const [kind, block] of Object.entries(DU.WORDS)) {
    for (const raw of block.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const [head, gloss, plural] = line.split("|").map((s) => s.trim());
      const m = /^(de|het) (.+)$/.exec(head);
      if (!m) throw new Error("words.js: bad line " + line);
      const id = kind + ":" + m[2];
      if (seen.has(id)) throw new Error("words.js: twice " + line);
      seen.add(id);
      list.push({ id, art: m[1], word: m[2], gloss, plural: plural || null, kind });
    }
  }
  return list;
})();
