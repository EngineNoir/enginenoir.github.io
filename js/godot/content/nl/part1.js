/*
 * nl/part1.js: the Dutch version of ../part1.js (lessons 1 to 3). Only the texts people read are translated;
 * code, ids, answers and citations are the same. Check with: node tools/nl-check.js
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 1. nodes and the first script */
Course.lessons.push({
  id: "nodes",
  part: "first",
  title: "Nodes, scenes en je eerste script",
  summary: "Waaruit een Godot-game bestaat, wanneer je code draait, en hoe je iets op elke computer even snel laat bewegen.",
  intro: "Een Godot-game is een boom van kleine onderdelen, die nodes heten. In deze les bouw je je eerste boom, geef je hem een script, en maak je kennis met de meest gemaakte fout bij het programmeren van games.",
  goals: ["uitleggen wat een node, een scene en de scene tree zijn", "een script koppelen en zeggen wanneer `_ready` en `_process` draaien", "een node bij elke framerate even snel laten bewegen", "kiezen tussen `_process` en `_physics_process`"],
  ideas: ["Maak een wijzer van een klok: een node die precies één keer per minuut ronddraait. De eigenschap heet `rotation_degrees`.", "Schrijf de scene tree op van een game die je kent. Welke onderdelen komen vaker voor, en verdienen een eigen scene?", "Beperk je game tot 10 frames per seconde met `Engine.max_fps = 10` in een `_ready`. Wat werkt er nog goed, en wat niet?"],
  blocks: [
    { t: "h", id: "tree", text: "Alles is een node" },
    { t: "p", text: "Een **node** is het kleinste bouwblok. Elke soort doet één ding: een plaatje tonen, een geluid afspelen, een botsing opmerken. Je combineert ze tot een boom, waarin elke node één ouder heeft en zoveel kinderen als je wilt [@gdnodes]." },
    { t: "table", head: ["Node", "Wat hij doet"], rows: [
      ["`Node2D`", "heeft een positie, draaiing en schaal in 2D; een goede wortel voor veel scenes"],
      ["`Sprite2D`", "toont een plaatje"],
      ["`CharacterBody2D`", "een lichaam dat je met code beweegt, en dat botst"],
      ["`StaticBody2D`", "een lichaam dat op zijn plek blijft, zoals een vloer"],
      ["`CollisionShape2D`", "geeft een lichaam of gebied zijn vorm"],
      ["`Area2D`", "merkt het als er iets binnenkomt"],
      ["`Label`", "toont tekst"],
    ] },
    { t: "figure", fig: "tree", caption: "Het level dat je in de eerste drie lessen bouwt. Beweegt een ouder, dan bewegen de kinderen mee." },
    { t: "p", text: "Een **scene** is zo'n boom, opgeslagen in een bestand (`.tscn`). Je kunt een scene in een andere scene zetten, zo vaak als je wilt. De speler is een scene, een munt is een scene, en het level waar ze in staan is ook een scene." },
    { t: "h", id: "start", text: "Je eerste scene" },
    { t: "olist", items: ["Maak een nieuw project in de Project Manager.", "Kies in het paneel *Scene* voor *2D Scene* als wortel. Je krijgt een `Node2D`; noem die `Main`.", "Sleep `icon.svg` uit het paneel *FileSystem* naar de 2D-weergave. Zo ontstaat een `Sprite2D`.", "Sla de scene op als `main.tscn` en druk op **F6** om hem te starten (**Cmd+R** op macOS)."] },
    { t: "p", text: "Klik nu met de rechtermuisknop op de sprite in het paneel Scene en kies *Attach Script* [@gdfirst]. Vervang het sjabloon door dit:" },
    { t: "code", id: "ex-first", title: "Een eerste script", code: `extends Sprite2D

var lives := 3

func _ready() -> void:
	print("Hello from ", name)
	print("Lives: ", lives)`, tree: ["Icon"], after: "`extends` zegt bij welke soort node dit script hoort, zodat je alles kunt gebruiken wat die node heeft, zoals `name` en `position`. `:=` maakt een variabele en laat Godot zelf het type bepalen." },
    { t: "h", id: "ready", text: "Wanneer je code draait" },
    { t: "p", text: "Je roept `_ready` niet zelf aan: dat doet Godot. Functies die met een underscore beginnen, worden op vaste momenten door de engine aangeroepen [@gdvirtual]. `_ready` draait één keer, als de node **en al zijn kinderen** in de boom staan." },
    { t: "predict", id: "pre-ready", title: "Wie is er het eerst klaar?", tree: ["Level", "Level/Player", "Level/Player/Sprite", "Level/Coin"], code: `# This script is on four nodes:
#   Level
#     Player
#       Sprite
#     Coin
extends Node

func _ready() -> void:
	print(name)`, options: ["Level\nPlayer\nSprite\nCoin", "Sprite\nPlayer\nCoin\nLevel", "Coin\nSprite\nPlayer\nLevel", "Sprite\nCoin\nPlayer\nLevel"], tag: "ready-order", explain: "Kinderen komen vóór hun ouder, en broers en zussen gaan van boven naar beneden [@gdnode]. Player moet op Sprite wachten, en Level wacht op iedereen. In de `_ready` van een ouder kun je dus alle kinderen gebruiken." },
    { t: "h", id: "delta", text: "Beweging en delta" },
    { t: "p", text: "`_process` draait één keer voor elk frame dat wordt getekend. Hoe vaak dat is, hangt af van de computer en het scherm: 30, 60 of 144 keer per seconde [@gdidle]. De parameter `delta` is de tijd sinds het vorige frame, in seconden." },
    { t: "code", id: "ex-move", title: "300 pixels per seconde", code: `extends Sprite2D

var speed := 300.0 # pixels per second

func _process(delta: float) -> void:
	position.x += speed * delta
	print(snappedf(position.x, 0.1))`, tree: ["Icon"], frames: 4, fps: 60, after: "Bij 60 frames per seconde beweegt elk frame 300 / 60 = 5 pixels. (`snappedf` rondt af. Zonder dat zie je getallen als 4.99999, omdat een computer 1/60 niet precies kan opslaan.)" },
    { t: "p", text: "Vergeet je `delta`, dan beweeg je een vaste afstand *per frame*. Op je eigen computer ziet dat er prima uit." },
    { t: "lab", id: "lab-frames", lab: "frames", title: "Dezelfde seconde op verschillende computers", text: "Elk streepje is één frame. Beide versies zijn zo gemaakt dat ze bij 60 frames per seconde kloppen.", tryThis: ["Kies 144 frames per seconde, een gewoon gamescherm.", "Kies 20, een oude laptop.", "Bij 144 hebben beide lijnen 144 streepjes. Waarom staan ze op de onderste lijn dichter bij elkaar?"] },
    { t: "note", kind: "deeper", text: "Wordt een game heel traag, dan begrenst Godot `delta`: met de standaardinstellingen op 8/60 seconde, ongeveer 0,13 [@gdnode]. Onder 7,5 frames per seconde gaat de game langzamer lopen, in plaats van met enorme sprongen door muren te gaan." },
    { t: "h", id: "two", text: "Twee process-functies" },
    { t: "table", head: ["", "`_process`", "`_physics_process`"], rows: [
      ["Draait", "één keer per getekend frame", "in een vast tempo, standaard 60 keer per seconde"],
      ["`delta`", "verandert steeds", "altijd hetzelfde (1/60)"],
      ["Gebruik het voor", "animatie, timers, de interface", "alles wat beweegt en botst"],
    ] },
    { t: "p", text: "Physics (de natuurkunde in de game) heeft gelijke stappen nodig om betrouwbaar te zijn. Een lichaam dat botst, beweeg je dus in `_physics_process` [@gdidle]. In de volgende les gebruik je dat." },
    { t: "h", id: "language", text: "Als je Python kent" },
    { t: "p", text: "GDScript voelt vertrouwd: inspringen maakt blokken, en `if`, `for` en `while` zien er hetzelfde uit. Een paar verschillen zijn belangrijk [@gdscript]:" },
    { t: "list", items: ["Een variabele maak je met `var`, en een constante met `const`.", "Je kunt een type vastleggen: `var speed: float = 300.0`. Godot vindt fouten dan voordat de game draait.", "`@export var speed := 300.0` zet de variabele in de Inspector, zodat je hem kunt veranderen zonder aan de code te komen.", "Twee hele getallen delen geeft een heel getal, anders dan in Python."] },
    { t: "predict", id: "pre-int", title: "De helft van de levens", code: `extends Node

func _ready() -> void:
	var health := 7
	print(health / 2)
	print(health / 2.0)`, tag: "int-division", explain: "7 en 2 zijn allebei een `int`, dus de rest valt weg: 3. Met 2.0 wordt er met een `float` gerekend: 3.5. In de editor waarschuwt Godot je voor de eerste." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-delta", title: "Te snel op een nieuw scherm", task: "Deze vijand beweegt mooi op de laptop van de maker. Een speler met een scherm van 144 Hz zegt dat je hem onmogelijk kunt ontwijken. Welke regel is de oorzaak?", code: `extends Sprite2D

var speed := 4.0

func _process(delta: float) -> void:
	position.x -= speed
	if position.x < 0:
		position.x = 1150`, line: 6, tag: "delta", explain: "De vijand beweegt 4 pixels per frame: 240 per seconde op een scherm van 60 Hz, 576 op een van 144 Hz. Maak de snelheid 240 pixels per seconde en vermenigvuldig met `delta`. De editor geeft hier een hint: hij waarschuwt dat `delta` nergens wordt gebruikt.", fixed: `	position.x -= 240.0 * delta` },
    { t: "quiz", id: "q-nodes", questions: [
      { q: "Je hebt in een level twintig keer dezelfde vijand nodig. Wat maak je?", options: ["Twintig kopieën van de nodes van de vijand", "Eén scene van de vijand, twintig keer geplaatst", "Eén script met een lus die twintig plaatjes tekent"], answer: 1, explain: "Verander de scene één keer en alle twintig veranderen mee. Daar zijn scenes voor." },
      { q: "Waar beweeg je een lichaam dat bij muren moet stoppen?", options: ["In `_ready`", "In `_process`", "In `_physics_process`"], answer: 2, tag: "process", explain: "Botsingen worden berekend in stappen die even groot zijn. `_physics_process` loopt daarmee gelijk." },
      { q: "Een game draait op 120 frames per seconde. Hoe groot is `delta` in `_process` ongeveer?", options: ["120", "0.0083", "0.0167", "1"], answer: 1, tag: "delta", explain: "1 seconde / 120 frames ≈ 0,0083 seconde. 0,0167 hoort bij 60 frames per seconde." },
      { q: "Een `Level` wil in zijn eigen `_ready` de positie van zijn kind `Player` lezen. Is dat veilig?", options: ["Ja, kinderen zijn eerder klaar dan hun ouder", "Nee, de speler bestaat dan nog niet", "Alleen als de speler het eerste kind is"], answer: 0, tag: "ready-order", explain: "Andersom is het riskant: een kind dat in `_ready` zijn ouder gebruikt, vindt een ouder die nog niet klaar is." },
    ] },
    { t: "exercise", id: "ex-patrol", title: "Een platform dat heen en weer gaat", task: ["Schrijf een script voor een `Node2D` die vanaf zijn beginpunt naar rechts beweegt, na `distance` pixels omkeert, terugkomt, en dat eindeloos herhaalt.", "Zet `distance` en `speed` in de Inspector. Het moet bij elke framerate even lang duren, en nooit van zijn beginpunt wegdrijven."], hints: ["Onthoud de beginpositie in `_ready`.", "Houd een variabele `direction` bij die 1 of -1 is.", "Keer om als je *voorbij* een uiteinde bent, en zet het platform precies op dat uiteinde. Anders kan het vastlopen en elk frame omkeren."], solution: `extends Node2D

@export var distance := 200.0
@export var speed := 100.0

var direction := 1.0
var start_x := 0.0

func _ready() -> void:
	start_x = position.x

func _process(delta: float) -> void:
	position.x += direction * speed * delta
	if position.x > start_x + distance:
		position.x = start_x + distance
		direction = -1.0
	elif position.x < start_x:
		position.x = start_x
		direction = 1.0`, explainSolution: "Door de positie precies op het uiteinde te zetten, drijft het platform niet weg. Om een speler te dragen heeft een platform een lichaam nodig: gebruik daarvoor een `AnimatableBody2D` en `_physics_process`." },
    { t: "links", items: [["Step by step", "https://docs.godotengine.org/en/4.8/getting_started/step_by_step/index.html", "de officiële introductie, met plaatjes van de editor"], ["GDScript reference", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/gdscript_basics.html", "de hele taal op één pagina"]] },
  ],
});

/* ================================================================ 2. movement */
Course.lessons.push({
  id: "movement",
  part: "first",
  title: "Een personage dat rent en springt",
  summary: "Toetsen, snelheid, zwaartekracht en botsingen, en hoe je een sprong ontwerpt in plaats van gokt.",
  intro: "Hoe een personage beweegt, bepaalt of een game lekker speelt. Je schrijft de beweging in een paar regels. Daarna reken je de sprong uit die je wilt, in plaats van getallen te proberen tot het goed voelt.",
  goals: ["invoeracties instellen", "een `CharacterBody2D` bewegen met `velocity` en `move_and_slide`", "zeggen waar `delta` hoort en waar niet", "zwaartekracht en sprongsnelheid berekenen uit een hoogte en een tijd"],
  ideas: ["Voeg rennen toe: houd een toets ingedrukt om 1,5 keer zo snel te gaan.", "Laat de speler sneller vallen dan stijgen, met meer zwaartekracht als `velocity.y > 0`. Veel platformgames doen dat.", "Meet het hoogste platform dat je speler kan halen. Klopt dat met het lab?"],
  blocks: [
    { t: "h", id: "scene", text: "De scene van de speler" },
    { t: "olist", items: ["Maak een nieuwe scene met een `CharacterBody2D` als wortel. Noem hem `Player`.", "Voeg een `Sprite2D` met een plaatje toe. `icon.svg` mag, maar dat is 128 pixels breed: zet de *Scale* van de **sprite** op 0,25, dan wordt het 32 pixels.", "Voeg een `CollisionShape2D` toe en geef die in de Inspector een `RectangleShape2D` van 32 bij 32. Verander de grootte van de vorm zelf, niet de schaal van de node.", "Sla hem op als `player.tscn`.", "Maak een scene voor het level: een `Node2D` met de naam `Level`, met een `StaticBody2D` als vloer die een eigen `CollisionShape2D` heeft. Maak de vorm breed, en sleep `player.tscn` in het level, boven de vloer."] },
    { t: "note", kind: "tip", text: "Je vloer heeft nog geen plaatje, dus in de game zie je hem niet. Zet *Debug → Visible Collision Shapes* aan om tijdens het spelen alle vormen te zien [@gdkinematic]. Zo vind je ook het snelst een lichaam zonder vorm, dat nergens mee kan botsen." },
    { t: "figure", fig: "axes", caption: "De oorsprong is de hoek linksboven, en de y-as wijst naar **beneden** [@gdvector]. Vallen is positief, springen is negatief." },
    { t: "h", id: "input", text: "Acties, geen toetsen" },
    { t: "p", text: "Vraag in je code niet naar toetsen, maar naar **acties**. Open *Project → Project Settings → Input Map* [@gdfirst2d] en voeg `move_left`, `move_right` en `jump` toe. Geef ze elk een toets, en misschien ook een knop van een controller. Later kun je toetsen veranderen zonder aan een script te komen." },
    { t: "h", id: "velocity", text: "Snelheid en zwaartekracht" },
    { t: "p", text: "Een `CharacterBody2D` heeft een `velocity` (snelheid) in pixels per seconde. `move_and_slide()` beweegt het lichaam met die snelheid en glijdt langs alles wat in de weg staat. Het gebruikt `delta` **zelf al** [@gdcharbody]. Dus:" },
    { t: "list", items: ["**snelheid → `velocity`:** geen `delta`. `velocity.x = direction * speed`", "**versnelling → verandering van snelheid:** met `delta`. `velocity.y += gravity * delta`"] },
    { t: "p", text: "Zwaartekracht is een versnelling: elke seconde komt er snelheid bij. Standaard is dat in Godot 980 pixels per seconde, per seconde [@gdsettings]." },
    { t: "h", id: "player", text: "Het hele script" },
    { t: "code", id: "ex-player", file: "player.gd", title: "`player.gd`", run: false, code: `class_name Player
extends CharacterBody2D

@export var speed := 300.0
@export var jump_velocity := -600.0
@export var gravity := 1500.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y += gravity * delta

	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = jump_velocity

	var direction := Input.get_axis("move_left", "move_right")
	velocity.x = direction * speed

	move_and_slide()`, after: "`get_axis` geeft met toetsen -1, 0 of 1, en met de stick van een controller ook waarden ertussen. `is_on_floor` zegt of de laatste `move_and_slide` een vloer raakte. `class_name Player` geeft dit script een naam die andere scripts kunnen gebruiken. Dat heb je in de volgende les nodig." },
    { t: "p", text: "`is_action_just_pressed` is alleen waar op het moment dat de toets omlaag gaat. Met `is_action_pressed` zou de speler blijven springen zolang je de toets vasthoudt." },
    { t: "h", id: "jump", text: "Ontwerp je sprong" },
    { t: "p", text: "De meeste mensen proberen getallen voor zwaartekracht en sprongsnelheid tot het goed voelt. Het is makkelijker om te kiezen wat je *ziet*: hoe hoog, en hoelang tot de top. Voor iets wat recht omhoog gaat, geldt volgens de natuurkunde van school:" },
    { t: "list", items: ["**sprongsnelheid = 2 × hoogte / tijd**", "**zwaartekracht = 2 × hoogte / tijd²**"] },
    { t: "lab", id: "lab-jump", lab: "jump", title: "Van gevoel naar getallen", text: "Kies een hoogte en een tijd. Neem `jump_velocity` en `gravity` over in de Inspector van je speler.", tryThis: ["Het script gebruikt 120 pixels in 0,4 seconde. Controleer de getallen.", "Houd de hoogte gelijk en halveer de tijd. Wat gebeurt er met de zwaartekracht?", "Maak een sprong die over een gat van 200 pixels komt, maar niet hoger is dan 80."] },
    { t: "note", kind: "deeper", text: "De echt gehaalde hoogte is iets groter dan de formule zegt. De formule beschrijft een vloeiende beweging, en de game zet 60 stappen per seconde. Het lab berekent die stappen net zoals het script, en zit nog geen pixel naast de echte engine." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "predict", id: "pre-toward", title: "Afremmen", code: `extends Node

func _ready() -> void:
	var speed_x := 250.0
	for step in 4:
		speed_x = move_toward(speed_x, 0.0, 100.0)
		print(speed_x)`, explain: "`move_toward` gaat in stappen van hoogstens 100 naar het doel, en nooit eroverheen. De laatste stap is maar 50, en daarna blijft het 0. Een goede manier om een personage te laten uitglijden tot het stilstaat." },
    { t: "bug", id: "bug-velocity", title: "De speler kruipt", task: "De speler komt nauwelijks vooruit: ongeveer 5 pixels per seconde. Welke regel is de oorzaak?", code: `extends CharacterBody2D

var speed := 300.0

func _physics_process(delta: float) -> void:
	var direction := Input.get_axis("move_left", "move_right")
	velocity.x = direction * speed * delta
	move_and_slide()`, line: 7, tag: "velocity-delta", explain: "`velocity` is in pixels per seconde, en `move_and_slide` vermenigvuldigt zelf met `delta`. Hier gebeurt het twee keer: 300 / 60 = 5 pixels per seconde.", fixed: `	velocity.x = direction * speed` },
    { t: "quiz", id: "q-movement", questions: [
      { q: "Welke regel hoort in een sprong?", options: ["`velocity.y = 600`", "`velocity.y = -600`", "`position.y = -600`"], answer: 1, tag: "y-down", explain: "Omhoog is negatieve y. En je stelt de snelheid in, niet de positie: daarmee zou de speler meteen op één plek belanden." },
      { q: "Je houdt de tijd tot de top gelijk en maakt de sprong twee keer zo hoog. Wat gebeurt er met de zwaartekracht?", options: ["Die blijft gelijk", "Die verdubbelt", "Die wordt vier keer zo sterk"], answer: 1, explain: "zwaartekracht = 2 × hoogte / tijd². Twee keer de hoogte geeft twee keer de zwaartekracht. De *tijd* halveren maakt haar vier keer zo sterk." },
      { q: "De speler blijft springen zolang je de toets vasthoudt. Wat staat er in het script?", options: ["`is_action_pressed`", "`is_action_just_pressed`", "`get_axis`"], answer: 0, tag: "just-pressed", explain: "`is_action_pressed` is waar zolang de toets omlaag is, dus bij elke landing volgt een nieuwe sprong." },
      { q: "Je speler valt dwars door de vloer. Wat controleer je eerst?", options: ["Of de zwaartekracht te sterk is", "Of de speler en de vloer allebei een botsvorm hebben", "Of het plaatje groot genoeg is"], answer: 1, explain: "Het plaatje heeft niets met botsingen te maken. Zet *Visible Collision Shapes* aan en je ziet meteen wat er ontbreekt." },
    ] },
    { t: "exercise", id: "ex-coyote", title: "Vergeef de speler", task: ["Spelers drukken net te laat op springen: ze zijn al van de rand gelopen. Goede platformgames staan dat heel even toe. Dat heet **coyote time**.", "Pas `player.gd` aan: tot 0,1 seconde na het verlaten van de vloer werkt springen nog. Zorg dat dit nooit een tweede sprong in de lucht geeft."], hints: ["Houd een variabele `coyote_left` bij: de tijd waarin een sprong nog mag.", "Op de vloer zet je hem op 0.1. In de lucht trek je `delta` eraf.", "Wat moet `coyote_left` zijn, vlak na een sprong?"], solution: `class_name Player
extends CharacterBody2D

const COYOTE_TIME := 0.1

@export var speed := 300.0
@export var jump_velocity := -600.0
@export var gravity := 1500.0

var coyote_left := 0.0

func _physics_process(delta: float) -> void:
	if is_on_floor():
		coyote_left = COYOTE_TIME
	else:
		coyote_left -= delta
		velocity.y += gravity * delta

	if Input.is_action_just_pressed("jump") and coyote_left > 0.0:
		velocity.y = jump_velocity
		coyote_left = 0.0

	var direction := Input.get_axis("move_left", "move_right")
	velocity.x = direction * speed

	move_and_slide()`, explainSolution: "Zonder `coyote_left = 0.0` kun je binnen een tiende seconde twee keer springen. De tegenhanger heet *jump buffering*: onthoud een druk op de knop net *vóór* de landing. Dat werkt net zo, met een tweede timer." },
    { t: "links", items: [["Using CharacterBody2D", "https://docs.godotengine.org/en/4.8/tutorials/physics/using_character_body_2d.html", "meer manieren om te bewegen en te botsen"], ["2D movement overview", "https://docs.godotengine.org/en/4.8/tutorials/2d/2d_movement.html", "voor games van bovenaf gezien"]] },
  ],
});

/* ================================================================ 3. signals */
Course.lessons.push({
  id: "signals",
  part: "first",
  title: "Signalen: munten die zich melden",
  summary: "Verzamel munten en toon een score, zonder dat de onderdelen van je game in de knoop raken.",
  intro: "Een munt wordt opgepakt, dus de score moet omhoog. Wie vertelt het aan wie? Het antwoord bepaalt of je je game over een maand nog kunt veranderen.",
  goals: ["een scene maken die je vaak kunt gebruiken", "een signaal definiëren, uitzenden en verbinden", "\"naar beneden aanroepen, naar boven een signaal\" uitleggen", "vanuit het level tekst op het scherm bijwerken"],
  ideas: ["Maak een grote munt die 5 waard is. Je hebt alleen de Inspector nodig.", "Laat de munt op en neer deinen met `sin(time * 4.0) * 5.0`.", "Maak een knop die ergens anders in het level een deur opent. Welke node verbindt die twee?"],
  blocks: [
    { t: "h", id: "idea", text: "Wie kent wie?" },
    { t: "p", text: "De snelle manier: laat de munt het scorelabel zoeken en aanpassen. Dat werkt, tot je de munt in een level zonder score gebruikt, of het label een andere naam geeft. Dan gaat de munt stuk door iets waar hij niets mee te maken heeft." },
    { t: "figure", fig: "messages", caption: "De munt zegt alleen *ik ben opgepakt*. Het level luistert, telt, en vertelt de HUD wat die moet tonen." },
    { t: "p", text: "Een **signaal** is een bericht dat een node verstuurt zonder te weten wie er luistert [@gdsignals]. Een goede vuistregel is **naar beneden aanroepen, naar boven een signaal** (*call down, signal up*): een node mag functies van zijn kinderen aanroepen, en meldt iets naar buiten met een signaal. Scenes die niets uit hun omgeving nodig hebben, kun je overal gebruiken [@gdorg]." },
    { t: "predict", id: "pre-emit", title: "Wat komt het eerst?", code: `extends Node

signal collected(value: int)

func _ready() -> void:
	collected.connect(_on_collected)
	print("before")
	collected.emit(5)
	print("after")

func _on_collected(value: int) -> void:
	print("got ", value)`, options: ["before\nafter\ngot 5", "before\ngot 5\nafter", "got 5\nbefore\nafter"], tag: "signal-now", explain: "Een signaal uitzenden roept de verbonden functies meteen aan, één voor één. Pas daarna gaat de zender verder met zijn volgende regel." },
    { t: "h", id: "coin", text: "De munt" },
    { t: "p", text: "Maak een scene met een `Area2D` als wortel, met de naam `Coin`, en met een `Sprite2D` en een `CollisionShape2D`. Een `Area2D` houdt niets tegen; hij merkt wat er binnenkomt [@gdarea]." },
    { t: "code", id: "ex-coin", file: "coin.gd", title: "`coin.gd`", run: false, code: `extends Area2D

signal collected(value: int)

@export var value := 1

func _ready() -> void:
	body_entered.connect(_on_body_entered)

func _on_body_entered(body: Node2D) -> void:
	if body is Player:
		collected.emit(value)
		queue_free()`, after: "`body_entered` is een signaal dat elke `Area2D` al heeft. `collected` is van jezelf. `is Player` werkt dankzij `class_name Player` uit de vorige les: een vijand die door de munt loopt, pakt hem niet op." },
    { t: "note", kind: "warn", title: "Geen haakjes", text: "Schrijf `connect(_on_body_entered)`, niet `connect(_on_body_entered())`. Je geeft de functie zelf door, zodat die *later* kan worden aangeroepen. Met haakjes roep je hem nu aan." },
    { t: "p", text: "Verbinden kan ook in de editor, in het paneel *Signals* naast de Inspector. Verbindingen in code vind je makkelijker terug, en voor nodes die je tijdens het spelen maakt is het de enige manier." },
    { t: "p", text: "`queue_free()` verwijdert de node aan het **eind** van het frame [@gdnode]. De rest van je functie draait nog gewoon veilig." },
    { t: "h", id: "hud", text: "De score op het scherm" },
    { t: "p", text: "Maak een scene met een `CanvasLayer` als wortel, met de naam `HUD`, en daarin een `Label` met de naam `Score`. Een `CanvasLayer` blijft op zijn plek als de camera beweegt." },
    { t: "code", id: "ex-hud", file: "hud.gd", title: "`hud.gd`", run: false, code: `extends CanvasLayer

func show_score(score: int) -> void:
	$Score.text = "Coins: %d" % score`, after: "`$Score` vindt het kind met die naam. De rest van de game hoeft niet te weten dat er een label is: die roept `show_score` aan." },
    { t: "h", id: "level", text: "Het level verbindt alles" },
    { t: "p", text: "Voeg aan je scene `Level` toe: `hud.tscn`, en een `Node2D` met de naam `Coins` met daarin zoveel kopieën van `coin.tscn` als je wilt. Koppel dit script aan `Level`:" },
    { t: "code", id: "ex-level", file: "level.gd", title: "`level.gd`", run: false, code: `extends Node2D

var score := 0

func _ready() -> void:
	for coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)
	$HUD.show_score(score)

func _on_coin_collected(value: int) -> void:
	score += value
	$HUD.show_score(score)`, after: "Zet er in de editor een munt bij en hij telt mee, zonder een nieuwe regel code. Dat werkt omdat kinderen eerder klaar zijn dan hun ouder: als deze `_ready` draait, zijn alle munten er." },
    { t: "p", text: "Dat is het hele level. Start het met **F5** en kies `level.tscn` als hoofdscene." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-connect", kind: "error", title: "Godot weigert dit script", task: "Deze stekel moet de speler pijn doen, maar Godot geeft een fout aan. Welke regel is fout?", code: `extends Area2D

signal touched

func _ready() -> void:
	body_entered.connect(_on_body_entered())

func _on_body_entered(_body: Node2D) -> void:
	touched.emit()`, line: 6, tag: "connect-call", explain: "De haakjes roepen de functie meteen aan, zonder het lichaam dat ze nodig heeft, en er is geen resultaat om te verbinden. Geef de functie zelf door.", fixed: `	body_entered.connect(_on_body_entered)` },
    { t: "quiz", id: "q-signals", questions: [
      { q: "Een vijand gaat dood, en er moet een geluid klinken, de score moet omhoog en een deur moet open. Wat doet de vijand?", options: ["Hij zoekt de geluidsspeler, de score en de deur op, en roept ze alle drie aan", "Hij zendt één signaal uit, zoals `died`", "Hij controleert elk frame of de deur open is"], answer: 1, tag: "coupling", explain: "De vijand meldt wat er is gebeurd. Wie daar iets mee doet, wordt één niveau hoger bepaald. Je kunt een vierde reactie toevoegen zonder aan de vijand te komen." },
      { q: "Mag het level `$HUD.show_score(score)` aanroepen?", options: ["Ja, de HUD is een kind van het level", "Nee, dat moet ook een signaal zijn", "Alleen vanuit `_ready`"], answer: 0, tag: "coupling", explain: "Naar beneden aanroepen is prima: het level heeft de HUD er zelf neergezet, dus het weet dat die bestaat." },
      { q: "Je maakt tijdens het spelen munten met code, en ze tellen niet mee. Hoe komt dat?", options: ["`_ready` van het level draaide voordat ze bestonden, dus niemand heeft ze verbonden", "Signalen werken alleen voor nodes die in de editor zijn gemaakt", "Ze hebben geen `value`"], answer: 0, explain: "De lus in `_ready` ziet alleen de munten van dat moment. Verbind een nieuwe munt meteen nadat je hem maakt, voordat iemand hem kan oppakken." },
      { q: "Wat doet `queue_free()`?", options: ["Het verwijdert de node onmiddellijk, midden in de functie", "Het verwijdert de node aan het eind van het frame", "Het verbergt de node"], answer: 1, explain: "Daardoor kun je jezelf veilig verwijderen terwijl je eigen functie nog draait." },
    ] },
    { t: "exercise", id: "ex-goal", file: "level.gd", title: "Een finish die opengaat", task: ["Zet een node met de naam `Goal` in het level, die eerst onzichtbaar is. Als de laatste munt is opgepakt, verschijnt hij.", "Verander alleen `level.gd`. Het moet met elk aantal munten werken, ook als sommige meer dan 1 waard zijn."], hints: ["De score zegt niet hoeveel munten er nog zijn, als een munt 5 waard kan zijn.", "Tel de munten in `_ready`, en trek er voor elke munt één af.", "Elke 2D-node heeft een eigenschap `visible`. Wat moet er gebeuren in een level zonder munten?"], solution: `extends Node2D

var score := 0
var coins_left := 0

func _ready() -> void:
	for coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)
		coins_left += 1
	$HUD.show_score(score)
	$Goal.visible = coins_left == 0

func _on_coin_collected(value: int) -> void:
	score += value
	coins_left -= 1
	$HUD.show_score(score)
	$Goal.visible = coins_left == 0`, explainSolution: "Hier vragen of `$Coins.get_child_count() == 0` lijkt korter, maar het is fout: de munt wordt pas aan het eind van het frame verwijderd, dus de laatste munt telt nog mee." },
    { t: "links", items: [["Using signals", "https://docs.godotengine.org/en/4.8/getting_started/step_by_step/signals.html", "laat ook zien hoe je in de editor verbindt"], ["Scene organization", "https://docs.godotengine.org/en/4.8/tutorials/best_practices/scene_organization.html", "meer over scenes die op zichzelf staan"]] },
  ],
});
