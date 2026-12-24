/*
 * nl/part2.js: the Dutch version of ../part2.js (lessons 4 to 6). Only the texts people read are translated;
 * code, ids, answers and citations are the same. Check with: node tools/nl-check.js
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 4. GDScript */
Course.lessons.push({
  id: "gdscript",
  part: "tools",
  title: "GDScript dat je fouten vangt",
  summary: "Types, arrays, dictionaries en enums, en de drie verrassingen die elke beginner een avond kosten.",
  intro: "Je kunt een hele game schrijven met `var` en `if`. Maar met een paar gewoontes vindt Godot je fouten terwijl je typt, in plaats van je spelers terwijl ze spelen.",
  goals: ["variabelen en functies een type geven, en zeggen wat je ermee wint", "kiezen tussen een array en een dictionary", "voorspellen wanneer twee variabelen dezelfde array delen", "`@onready` gebruiken voor kind-nodes"],
  ideas: ["Schrijf een functie `most_common(words: Array[String]) -> String` met een dictionary die telt.", "Vervang elke gewone `var` in het script van je speler door een met een type. Vindt Godot iets?", "Maak een enum voor de vier seizoenen en een functie die het volgende geeft, ook na de winter."],
  blocks: [
    { t: "h", id: "types", text: "Types: laat de editor meedenken" },
    { t: "p", text: "Een type zegt wat er in een variabele mag. Je schrijft het zelf, of laat Godot het bepalen met `:=` [@gdtyping]:" },
    { t: "code", id: "ex-types", title: "Drie manieren, en een functie", code: `extends Node

var lives: int = 3          # you say the type
var speed := 300.0          # Godot sees a float
var anything = "no type"    # may become something else later

func heal(health: int, amount: int, maximum := 100) -> int:
	return mini(health + amount, maximum)

func _ready() -> void:
	print(heal(40, 25))
	print(heal(90, 25))
	print(heal(3, 4, 5))`, after: "`maximum := 100` is een parameter met een standaardwaarde. `-> int` belooft wat er terugkomt, en `-> void` dat er niets terugkomt." },
    { t: "p", text: "Wat je ervoor krijgt: fouten worden aangegeven terwijl je typt, automatisch aanvullen weet wat een variabele kan, en code met types draait ook sneller [@gdtyping]. Deze cursus gebruikt overal types." },
    { t: "bug", id: "bug-type", kind: "error", title: "Geweigerd voordat het draait", task: "Godot geeft een fout aan in dit script. Welke regel?", code: `extends Node

var coins := 0

func add_coins(amount: int) -> void:
	coins += amount

func _ready() -> void:
	add_coins("five")`, line: 9, tag: "types", explain: "`amount` moet een `int` zijn, en `\"five\"` is tekst. Zonder het type in `add_coins` zou Godot het pas merken als iemand een munt oppakt.", fixed: `	add_coins(5)` },
    { t: "h", id: "arrays", text: "Arrays: dingen op volgorde" },
    { t: "code", id: "ex-array", title: "Een lijst vijanden", code: `extends Node

func _ready() -> void:
	var wave: Array[String] = ["slime", "bat", "slime"]
	wave.append("boss")
	print(wave[0], ", ", wave[-1], ", ", wave.size())
	print(wave.count("slime"))
	for i in wave.size():
		print(i, ": ", wave[i])`, after: "De eerste index is 0, en -1 is de laatste. `Array[String]` weigert alles wat geen tekst is." },
    { t: "predict", id: "pre-share", title: "Twee namen, hoeveel arrays?", code: `extends Node

func _ready() -> void:
	var start_items: Array[String] = ["sword"]
	var backpack := start_items
	backpack.append("potion")
	print(start_items.size())

	var copy := start_items.duplicate()
	copy.append("map")
	print(start_items.size())`, options: ["1\n1", "1\n2", "2\n2", "2\n3"], tag: "sharing", explain: "`=` kopieert een array niet: beide namen betekenen dezelfde, dus het drankje staat in allebei. `duplicate()` maakt wel een kopie. Dictionaries, nodes en resources worden op dezelfde manier gedeeld. Getallen, tekst en vectoren worden gekopieerd." },
    { t: "note", kind: "warn", title: "Verwijder niets uit de array waar je doorheen loopt", text: "De items erna schuiven op, dus de lus slaat er een over. Godot ondersteunt dit niet [@gdarray]. Maak in plaats daarvan een nieuwe array: `alive = enemies.filter(func(e): return e.health > 0)`." },
    { t: "h", id: "dictionaries", text: "Dictionaries: dingen op naam" },
    { t: "p", text: "Zoek je iets op via zijn plaats? Gebruik een array. Via een naam of een id? Gebruik een dictionary." },
    { t: "code", id: "ex-dict", title: "Een rugzak", code: `extends Node

var items: Dictionary[String, int] = {"coin": 12, "potion": 2}

func _ready() -> void:
	items["key"] = 1
	items["coin"] += 5
	print(items["coin"])
	print(items.get("bomb", 0))
	print("bomb" in items)
	for item in items:
		print(item, " x", items[item])`, after: "`get` geeft een standaardwaarde als de sleutel ontbreekt. `items[\"bomb\"]` zou hier een fout zijn. Een dictionary onthoudt in welke volgorde je dingen toevoegde." },
    { t: "h", id: "enums", text: "Namen in plaats van getallen" },
    { t: "p", text: "Is een deur open, dicht of op slot? Met tekst (`\"locked\"`) gaat het met één typefout stilletjes stuk. Een **enum** is een lijst van toegestane namen, en `match` kiest ertussen [@gdscript]." },
    { t: "predict", id: "pre-enum", title: "Aankloppen", code: `extends Node

enum Door { OPEN, CLOSED, LOCKED }

func use(door: Door, has_key: bool) -> Door:
	match door:
		Door.CLOSED:
			return Door.OPEN
		Door.LOCKED when has_key:
			return Door.CLOSED
		_:
			return door

func _ready() -> void:
	print(use(Door.LOCKED, false) == Door.LOCKED)
	print(use(Door.LOCKED, true) == Door.OPEN)
	print(Door.LOCKED)`, options: ["true\ntrue\nLOCKED", "true\nfalse\n2", "false\nfalse\n2", "true\nfalse\nLOCKED"], tag: "enum", explain: "Zonder de sleutel blijft de deur op slot. Met de sleutel wordt de deur `CLOSED`, nog niet `OPEN`: je moet hem nog een keer gebruiken. En een enum is alleen een naam voor een getal: `OPEN` is 0, `CLOSED` 1, `LOCKED` 2. `_` vangt al het andere." },
    { t: "h", id: "onready", text: "Nodes: niet voordat ze klaar zijn" },
    { t: "p", text: "Variabelen bovenaan een script krijgen hun waarde als de node wordt gemaakt. Zijn kinderen bestaan op dat moment nog niet. `@onready` wacht tot vlak voor `_ready` [@gdscript]:" },
    { t: "bug", id: "bug-onready", run: true, with: ["Score:Label"], title: "Het label dat er niet is", task: "Er is een kind met de naam `Score`, en toch stopt de game met een fout in `_ready`: *Invalid assignment … on a base object of type 'null instance'*. Welke regel is de oorzaak?", code: `extends Node

var label: Label = get_node_or_null("Score")

func _ready() -> void:
	label.text = "0"
	print("label says ", label.text)`, line: 3, tag: "onready", explain: "De fout verschijnt op regel 6, maar de oorzaak staat op regel 3: op dat moment zijn er geen kinderen, dus `label` werd `null` (niets). Een foutmelding vertelt je waar het misging, niet waar de fout zit.", fixed: `@onready var label: Label = get_node_or_null("Score")` },
    { t: "p", text: "`$Score` is kort voor `get_node(\"Score\")`, dus `@onready var label: Label = $Score` is wat je meestal schrijft. Verander de naam van de node en het pad klopt niet meer. Voor nodes die je veel gebruikt: klik er met de rechtermuisknop op, kies *Access as Unique Name*, en schrijf `%Score`. Dan mag hij ook naar een andere plek in zijn scene verhuizen [@gdunique]." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "order", id: "ord-count", task: "Zet de regels op volgorde: een functie die telt hoe vaak elk woord voorkomt.", code: `func count(words: Array[String]) -> Dictionary[String, int]:
	var result: Dictionary[String, int] = {}
	for word in words:
		result[word] = result.get(word, 0) + 1
	return result`, explain: "`get(word, 0)` laat de eerste keer werken: een woord dat er nog niet is, telt als 0." },
    { t: "quiz", id: "q-gdscript", questions: [
      { q: "Je bewaart de beste tijd van elk level, en levels hebben namen. Wat gebruik je?", options: ["Een array met tijden", "Een dictionary van naam naar tijd", "Eén variabele per level"], answer: 1, explain: "Je zoekt een tijd op via de naam van het level. Bij een array zou je moeten onthouden welke plaats bij welk level hoort." },
      { q: "`var speed := 300` en later `speed = 12.5`. Wat gebeurt er?", options: ["speed wordt 12.5", "speed wordt 12: het is een `int`", "Godot weigert het script"], answer: 1, tag: "types", explain: "`:=` zag 300, een heel getal, dus `speed` is een `int` en verliest de .5. De editor waarschuwt ervoor. Schrijf `300.0` voor een snelheid." },
      { q: "Elke vijand krijgt `var loot := default_loot`, een array. Je voegt bij één vijand een zwaard toe aan de buit. Wie laat er een zwaard vallen?", options: ["Alleen die vijand", "Allemaal", "Niemand"], answer: 1, tag: "sharing", explain: "Ze delen allemaal dezelfde array. Geef elke vijand een eigen met `default_loot.duplicate()`." },
      { q: "Wanneer wordt een `@onready`-variabele gevuld?", options: ["Als de scene wordt opgeslagen", "Vlak voordat `_ready` draait", "De eerste keer dat je hem gebruikt"], answer: 1, tag: "onready", explain: "Op dat moment staan alle kinderen in de boom, dus het pad is te vinden." },
    ] },
    { t: "exercise", id: "ex-inventory", title: "Een rugzak die niet mis kan gaan", task: ["Schrijf een script `Inventory` met `add(item: String, amount := 1)`, `take(item: String, amount := 1) -> bool`, en `count(item: String) -> int`.", "`take` geeft `true` terug en verwijdert de items, of geeft `false` terug en verandert **niets** als er niet genoeg zijn. Items met een aantal van 0 verdwijnen uit de dictionary."], hints: ["Houd een `Dictionary[String, int]` bij met de naam `items`.", "`count` is één regel met `get`, en de andere twee kunnen hem gebruiken.", "In `take`: eerst controleren, dan pas veranderen. Zo hoef je nooit iets te herstellen."], solution: `class_name Inventory
extends Node

var items: Dictionary[String, int] = {}

func add(item: String, amount := 1) -> void:
	items[item] = count(item) + amount

func take(item: String, amount := 1) -> bool:
	if count(item) < amount:
		return false
	items[item] -= amount
	if items[item] == 0:
		items.erase(item)
	return true

func count(item: String) -> int:
	return items.get(item, 0)`, explainSolution: "Andere scripts gebruiken alleen de drie functies en komen nooit aan `items`. Voeg je later een maximum toe, of een signaal `changed`, dan hoeft dat maar op één plek." },
    { t: "links", items: [["GDScript reference", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/gdscript_basics.html", "elk sleutelwoord, met voorbeelden"], ["Static typing in GDScript", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/static_typing.html", "meer over types, casts en waarschuwingen"]] },
  ],
});

/* ================================================================ 5. vectors */
Course.lessons.push({
  id: "vectors",
  part: "tools",
  title: "Richtingen en vloeiend bewegen",
  summary: "Het beetje wiskunde achter richten, achtervolgen, volgen en kijken, zonder formuleblad.",
  intro: "Waar is de speler? Hoe ver? Welke kant moet ik op draaien? Bijna elke vraag in een game beantwoord je met een vector: een pijl. Je hebt ongeveer zes bewerkingen nodig.",
  goals: ["de richting en afstand van het ene ding naar het andere bepalen", "in elke richting even snel gaan", "bij elke framerate vloeiend volgen", "ergens naartoe draaien, en testen of het in zicht is"],
  ideas: ["Laat een sprite de muis volgen, maar 40 pixels ervandaan stoppen.", "Teken een lijn van de speler naar de muis met `_draw` en `queue_redraw()`.", "Maak een maan die om een planeet draait met `Vector2.from_angle(time)`."],
  blocks: [
    { t: "h", id: "arrows", text: "Een vector is een pijl" },
    { t: "p", text: "`Vector2(3, 4)` kan een plek zijn, maar ook een stap: 3 naar rechts en 4 omlaag. De pijl van A naar B is **B min A**: doel min begin [@gdvector]." },
    { t: "figure", fig: "vector", caption: "De pijl van de vijand naar de speler. De lengte is de afstand; de korte pijl heeft dezelfde richting, met lengte 1." },
    { t: "code", id: "ex-vector", title: "Van vijand naar speler", code: `extends Node

func _ready() -> void:
	var enemy := Vector2(100, 100)
	var player := Vector2(400, 500)
	var arrow := player - enemy
	print(arrow)
	print(arrow.length())
	print(arrow.normalized())
	print(enemy.direction_to(player))
	print(enemy.distance_to(player))`, after: "`normalized()` houdt de richting en maakt de lengte 1. `direction_to` en `distance_to` doen het allemaal in één keer." },
    { t: "p", text: "Een richting met lengte 1 keer een snelheid geeft een snelheid mét richting. Achtervolgen is dus één regel: `velocity = position.direction_to(player.position) * speed`." },
    { t: "h", id: "diagonal", text: "De diagonaal die te snel is" },
    { t: "p", text: "In een game van bovenaf beweeg je in twee richtingen tegelijk. Rechts geeft `(1, 0)` en omlaag geeft `(0, 1)`. Samen is dat `(1, 1)`, een pijl met lengte 1,41: schuin ben je 41% sneller." },
    { t: "lab", id: "lab-diagonal", lab: "diagonal", title: "Acht richtingen of een stick", text: "De gestippelde cirkel is de snelheid die je wilt. Beweeg de invoer en vergelijk.", tryThis: ["Zet beide op 1. Hoe snel ga je zonder grens?", "Zet x op 0,5 en y op 0, zoals een stick die je half indrukt. Welke versie negeert dat?", "Zoek een invoer waarbij alle drie hetzelfde zijn."] },
    { t: "code", id: "ex-topdown", title: "Beweging van bovenaf", run: false, code: `extends CharacterBody2D

@export var speed := 200.0

func _physics_process(_delta: float) -> void:
	var direction := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	velocity = direction * speed
	move_and_slide()`, after: "`get_vector` begrenst de lengte zelf tot 1, en behoudt de halve snelheid van een stick [@gdinput]. Kies hier *Floating* als *Motion Mode* van het lichaam: van bovenaf gezien is niets een vloer." },
    { t: "h", id: "smooth", text: "Vloeiend volgen" },
    { t: "p", text: "Een camera of huisdier dat je volgt, moet snel beginnen en afremmen als het dichtbij is. `lerp(a, b, 0.1)` gaat 10% van de weg van a naar b. Doe dat elk frame en je krijgt precies deze beweging [@gdinterpolation]. Maar 10% *per frame* is op een snelle computer veel meer." },
    { t: "lab", id: "lab-smooth", lab: "smooth", title: "Hetzelfde volgen bij twee framerates", text: "Elk punt is een frame. Het doel is de lijn bovenaan.", tryThis: ["Vergelijk 30 en 144 frames per seconde met *een vast deel per frame*.", "Kies *snelheid × delta*. Beter, maar nog steeds niet hetzelfde.", "Kies nu 12 frames per seconde en een snelheid van 15. Wat gaat er mis?"] },
    { t: "p", text: "De versie die bij elke framerate klopt, gebruikt `exp`. Je hoeft hem niet af te leiden, neem hem gewoon over:" },
    { t: "code", id: "ex-smooth", title: "Eén seconde volgen, bij 20 frames per seconde", fps: 20, frames: 21, code: `extends Node2D

const FOLLOW := 5.0
var target := Vector2(1000, 0)
var frames := 0

func _process(delta: float) -> void:
	position = position.lerp(target, 1.0 - exp(-FOLLOW * delta))
	frames += 1
	if frames == 20:
		print(roundi(position.x))`, after: "Bij 144 frames per seconde komt er hetzelfde getal uit. `FOLLOW` zegt hoe snel het volgt: hoger is sneller." },
    { t: "h", id: "angles", text: "Hoeken" },
    { t: "p", text: "Godot rekent hoeken in **radialen**: een halve draai is `PI`, ongeveer 3,14. In de Inspector zie je graden. In code reken je om met `deg_to_rad` en `rad_to_deg`. Hoek 0 wijst naar rechts, en omdat y omlaag wijst, draait een positieve hoek met de klok mee." },
    { t: "predict", id: "pre-angle", title: "Welke kant is dat?", code: `extends Node

func _ready() -> void:
	print(roundi(rad_to_deg(Vector2.RIGHT.angle())))
	print(roundi(rad_to_deg(Vector2.DOWN.angle())))
	print(roundi(rad_to_deg(Vector2.UP.angle())))`, options: ["0\n90\n-90", "0\n-90\n90", "90\n180\n0"], tag: "angles", explain: "Omlaag is een kwartslag met de klok mee vanaf rechts: +90 graden. Bij wiskunde is het andersom, omdat y daar omhoog wijst." },
    { t: "p", text: "`look_at(point)` draait een node in één keer naar een punt: zijn **rechterkant** wijst erheen. Teken je sprites dus naar rechts kijkend. `rotate_toward(from, to, step)` draait beetje bij beetje, langs de kortste kant." },
    { t: "note", kind: "deeper", title: "Is het voor me?", text: "`a.dot(b)` van twee pijlen met lengte 1 is 1 als ze dezelfde kant op wijzen, 0 bij een rechte hoek, en -1 als ze tegengesteld zijn. Dus `facing.dot(direction_to_player) > 0` betekent: voor me. Zonder hoeken." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-arrow", run: true, title: "De bangerik", task: "Deze vijand moet naar de speler rennen, maar hij rent weg. Welke regel is fout?", code: `extends Node

func _ready() -> void:
	var enemy := Vector2(100, 0)
	var player := Vector2(300, 0)
	var direction := (enemy - player).normalized()
	enemy += direction * 50.0
	print("distance is now ", enemy.distance_to(player))`, line: 6, tag: "arrow", explain: "Doel min begin: `player - enemy`. Deze pijl wijst van de speler naar de vijand, dus weg. `enemy.direction_to(player)` leest beter, en je haalt het minder snel door elkaar.", fixed: `	var direction := (player - enemy).normalized()` },
    { t: "quiz", id: "q-vectors", questions: [
      { q: "Wat is de lengte van `Vector2(1, 1)`?", options: ["1", "Ongeveer 1,41", "2"], answer: 1, tag: "diagonal", explain: "De wortel van 1² + 1². Daarom gaat schuin bewegen te snel zonder `get_vector` of `normalized`." },
      { q: "Een geschutstoren moet weten of de speler binnen 300 pixels is. Wat is genoeg?", options: ["`position.distance_to(player.position) < 300`", "`position.direction_to(player.position) < 300`", "`position.angle_to_point(player.position) < 300`"], answer: 0, tag: "arrow", explain: "Een afstand is een getal. Een richting is een pijl met lengte 1, en die met 300 vergelijken heeft geen zin." },
      { q: "`position = position.lerp(target, 0.1)` staat in `_process`. Op welke computer volgt het sneller?", options: ["Op een trage", "Op een snelle", "Op allebei even snel"], answer: 1, tag: "delta", explain: "Meer frames per seconde betekent meer stappen van 10%. Gebruik `1.0 - exp(-FOLLOW * delta)` als laatste argument." },
      { q: "Je pijl-sprite is naar boven wijzend getekend. Na `look_at(target)` staat hij een kwartslag verkeerd. Hoe komt dat?", options: ["`look_at` richt de rechterkant op het doel", "`look_at` gebruikt graden", "De y-as wijst omlaag"], answer: 0, tag: "angles", explain: "Hoek 0 is naar rechts. Draai het plaatje, of de sprite-node binnen zijn scene, 90 graden." },
    ] },
    { t: "exercise", id: "ex-turret", title: "Een geschutstoren die draait", task: ["Schrijf een script voor een `Node2D` met een functie `aim(target: Vector2, delta: float)` die de toren naar een punt draait, met hoogstens `turn_speed` graden per seconde en langs de kortste kant.", "Voeg `can_see(target: Vector2) -> bool` toe: waar als het doel hoogstens `view_distance` pixels ver is, en hoogstens 30 graden links of rechts van waar de toren heen wijst."], hints: ["De hoek die je wilt is `global_position.direction_to(target).angle()`.", "`rotate_toward` krijgt de stap in radialen: `deg_to_rad(turn_speed) * delta`.", "`angle_difference(a, b)` geeft het verschil langs de kortste kant. Het kan negatief zijn."], solution: `extends Node2D

@export var turn_speed := 90.0
@export var view_distance := 300.0

func aim(target: Vector2, delta: float) -> void:
	var wanted := global_position.direction_to(target).angle()
	global_rotation = rotate_toward(global_rotation, wanted, deg_to_rad(turn_speed) * delta)

func can_see(target: Vector2) -> bool:
	if global_position.distance_to(target) > view_distance:
		return false
	var to_target := global_position.direction_to(target).angle()
	return absf(angle_difference(global_rotation, to_target)) <= deg_to_rad(30.0)`, explainSolution: "Zelf twee hoeken aftrekken gaat mis rond een halve draai: van 170 naar -170 graden is maar 20, niet 340. `rotate_toward` en `angle_difference` lossen dat op." },
    { t: "links", items: [["Vector math", "https://docs.godotengine.org/en/4.8/tutorials/math/vector_math.html", "met tekeningen, ook over het inproduct (dot product)"], ["Interpolation", "https://docs.godotengine.org/en/4.8/tutorials/math/interpolation.html", "meer over lerp en vloeiend maken"]] },
  ],
});

/* ================================================================ 6. debugging */
Course.lessons.push({
  id: "debugging",
  part: "tools",
  title: "Bugs vinden",
  summary: "Lees een foutmelding, stop de game op het goede moment, en kijk erin terwijl hij draait.",
  intro: "Een flink deel van je tijd ben je bezig met uitzoeken waarom iets niet werkt. Dat is normaal, en je kunt het leren. De truc is kijken in plaats van gokken.",
  goals: ["een foutmelding lezen en de oorzaak vinden", "de game pauzeren met een breakpoint en door de code stappen", "de scene tree van de draaiende game bekijken", "voorkomen dat je nodes gebruikt die niet meer bestaan"],
  ideas: ["Zet een breakpoint in de sprong van je speler. Welke waarde heeft `velocity.y` voor en na de regel?", "Maak je eigen game expres op drie manieren stuk. Welke melding geeft elk?", "Toon de toestand van je speler in een `Label` boven zijn hoofd, en verberg die met een toets."],
  blocks: [
    { t: "h", id: "kinds", text: "Drie soorten bugs" },
    { t: "table", head: ["Soort", "Wanneer je het merkt", "Waar je kijkt"], rows: [
      ["Godot kan het script niet lezen", "terwijl je typt", "de rode regel in de scripteditor"],
      ["Een fout terwijl de game draait", "de game stopt in de editor", "het paneel *Debugger*: melding, regel en variabelen"],
      ["Geen fout, maar het doet iets verkeerds", "tijdens het spelen", "je moet zelf zoeken: breakpoint, `print`, de boom op afstand"],
    ] },
    { t: "h", id: "errors", text: "Lees de melding" },
    { t: "code", id: "ex-nil", fails: true, title: "De meest voorkomende", code: `extends Node

func _ready() -> void:
	print("before")
	var player: Node = get_node_or_null("Player")
	print(player.name)
	print("after")`, after: "*Null instance* en *Nil* betekenen allebei: niets. De melding zegt: je vraagt naar de `name` van iets wat er niet is. De vraag is dus niet \"wat is er mis met `name`?\", maar \"**waarom is `player` leeg?**\" Het pad klopt niet, of de node is er nog niet." },
    { t: "p", text: "Zie je wat er ontbreekt? *after*. De functie stopt bij de fout. In de editor pauzeert daar de hele game, maar in een geëxporteerde game gaat hij door **zonder de rest van die functie**. Spelers zien dan vreemd gedrag in plaats van een fout." },
    { t: "table", head: ["In de melding staat", "Betekent meestal"], rows: [
      ["*on a base object of type 'Nil'* of *'null instance'*", "een variabele is leeg: een verkeerd pad, een vergeten `@onready`, of een veld in de Inspector dat je niet hebt ingevuld"],
      ["*previously freed*", "de node is verwijderd met `queue_free`, en je gebruikt hem nog"],
      ["*Node not found*", "een typefout in een `$Path`, of de node heeft een andere naam of plek gekregen"],
      ["*Identifier … not declared*", "een typefout in een naam, of een variabele uit een andere functie"],
    ] },
    { t: "h", id: "freed", text: "Nodes die weg zijn" },
    { t: "p", text: "Een raket volgt een vijand, en iemand anders vernietigt die vijand. De variabele `target` bestaat nog, maar de node niet meer. Vraag het eerst met `is_instance_valid` [@gdglobal]:" },
    { t: "predict", id: "pre-freed", frames: 4, title: "Na queue_free", code: `extends Node

func _ready() -> void:
	var enemy := Node.new()
	add_child(enemy)
	enemy.queue_free()
	print(is_instance_valid(enemy))
	await get_tree().process_frame
	await get_tree().process_frame
	print(is_instance_valid(enemy))`, options: ["true\nfalse", "false\nfalse", "true\ntrue"], tag: "freed", explain: "`queue_free` wacht tot het eind van het frame, dus vlak erna is de node er nog. Even later is hij weg. Wil je weten of hij *op het punt staat* te verdwijnen: `enemy.is_queued_for_deletion()`." },
    { t: "h", id: "breakpoints", text: "Stop op het goede moment" },
    { t: "p", text: "Klik links van een regelnummer en je krijgt een rode stip: een **breakpoint**. De game stopt daar, *voordat* die regel wordt uitgevoerd, en het paneel *Debugger* toont alle variabelen [@gddebug]. Daarna:" },
    { t: "list", items: ["**Step Over**: voer deze regel uit en ga naar de volgende.", "**Step Into**: ga de functie in die deze regel aanroept.", "**Continue**: draai door tot het volgende breakpoint.", "Het tabblad *Evaluator* rekent alles uit wat je typt, met de waarden van dit moment."] },
    { t: "p", text: "Gaat het pas de honderdste keer mis? Zet het breakpoint in een `if`, met het sleutelwoord `breakpoint`:" },
    { t: "code", id: "ex-break", run: false, title: "Stop alleen als het misgaat", code: `extends CharacterBody2D

func _physics_process(_delta: float) -> void:
	if velocity.y > 5000.0:
		breakpoint # how did we get this fast?
	move_and_slide()` },
    { t: "h", id: "remote", text: "Kijk in de draaiende game" },
    { t: "p", text: "Terwijl de game draait, krijgt het paneel *Scene* twee tabbladen: *Local* en **Remote**. Remote toont de boom zoals die nu is, met alles wat je code heeft gemaakt. Klik op een node en je ziet zijn echte waarden veranderen in de Inspector. Zijn de kogels verwijderd? Is de vijand er wel, of staat hij alleen ver buiten het scherm? Je ziet het in seconden." },
    { t: "h", id: "assert", text: "Zeg wat je verwacht" },
    { t: "code", id: "ex-assert", fails: true, title: "Een aanname die zichzelf controleert", code: `extends Node

@export var bullet_scene: PackedScene

func _ready() -> void:
	assert(bullet_scene != null, "Fill in bullet_scene in the Inspector")
	print("ready to shoot")`, after: "`assert` stopt de game op de plek waar de fout zit, met een melding die je voor jezelf schreef. Zonder zou je bij het eerste schot een vage *Nil* krijgen." },
    { t: "note", kind: "warn", title: "Een assert hoort niet bij je game", text: "In een geëxporteerde release-versie worden asserts helemaal overgeslagen [@gdscriptapi]. Zet er dus nooit iets in wat moet gebeuren, zoals `assert(save_game())`. Voor problemen die een speler kan krijgen, gebruik je `if` en `push_warning`." },
    { t: "h", id: "method", text: "Een methode die altijd werkt" },
    { t: "olist", items: ["**Laat het elke keer gebeuren.** Wat doe je precies? Schrijf het op.", "**Zeg wat je verwacht, en wat je ziet.** \"Het werkt niet\" is niet op te lossen.", "**Halveer het.** Klopt de waarde halverwege de keten nog? Dan zit de fout erachter. Anders ervoor.", "**Verander één ding tegelijk**, en draai terug wat niet hielp.", "**Controleer de reparatie** met de stappen van 1."] },
    { t: "p", text: "Neem een munt die niet telt. De keten is: overlap → signaal → level → label. Eén `print` in `_on_body_entered` vertelt je in welke helft je moet kijken." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-freed", run: true, frames: 5, title: "De raket die crasht", task: "Dit werkt tot iemand anders het doel vernietigt. Dan toont de Debugger *previously freed*. Welke regel stopt het script?", code: `extends Node2D

var target := Node2D.new()

func _ready() -> void:
	target.free() # somebody else destroys it

func _process(_delta: float) -> void:
	look_at(target.position)
	print("still flying")`, line: 9, tag: "freed", explain: "De variabele wijst nog naar iets wat weg is, dus alles na deze regel wordt ook overgeslagen. Vraag het eerst met `is_instance_valid`. Bepaal wat de raket zonder doel doet: doorvliegen, of een nieuw doel zoeken.", fixed: `	if is_instance_valid(target): look_at(target.position)` },
    { t: "quiz", id: "q-debugging", questions: [
      { q: "*Invalid access to property or key 'health' on a base object of type 'Nil'*, in de regel `enemy.health -= 1`. Wat is er leeg?", options: ["`health`", "`enemy`", "Het script"], answer: 1, tag: "nil", explain: "Het *base object* is wat voor de punt staat. Zoek uit waar `enemy` zijn waarde had moeten krijgen." },
      { q: "Je vijanden komen tevoorschijn, maar je ziet ze niet. Wat doe je eerst?", options: ["De code die ze maakt herschrijven", "In de Remote-boom kijken of ze bestaan, en op welke positie", "De sprites groter maken"], answer: 1, explain: "Zo splits je het probleem in tweeën: ze worden niet gemaakt, of ze staan op de verkeerde plek. Binnen tien seconden weet je welke helft." },
      { q: "In een geëxporteerde game treedt midden in `_ready` een fout op. Wat gebeurt er met de rest van die `_ready`?", options: ["Die wordt overgeslagen, en de game gaat door", "De game sluit af", "Godot probeert het in het volgende frame opnieuw"], answer: 0, explain: "Alles na de fout ontbreekt: verbindingen, beginwaarden, een score. Daarom kan een kleine fout ergens anders vreemde gevolgen hebben." },
      { q: "Welke van deze is een goede `assert`?", options: ["`assert(file_exists)`, voor een savebestand van de speler", "`assert(max_health > 0)`, voor een waarde in de Inspector", "`assert(add_score(5))`"], answer: 1, tag: "assert", explain: "Die bewaakt een fout van *jou*. Een ontbrekend savebestand is normaal voor een nieuwe speler, en de derde telt in de release-versie de score niet meer." },
    ] },
    { t: "exercise", id: "ex-healthbar", title: "Drie bugs in twaalf regels", task: ["Dit script voor levens heeft drie bugs. Vind ze met de methode hierboven, en repareer ze.", "Verwacht: schade gaat nooit onder 0, genezen nooit boven het maximum, en `died` wordt precies **één keer** uitgezonden, op het moment dat de levens 0 worden."], starter: `extends Node

signal died

@export var max_health := 5
var health := max_health

func damage(amount: int) -> void:
	health -= amount
	if health == 0:
		died.emit()

func heal(amount: int) -> void:
	health = max(health + amount, max_health)`, hints: ["Probeer het: wat gebeurt er bij 1 leven en 2 schade?", "Genees 1 bij 3 van de 5 levens. Wat komt eruit, en wat verwachtte je?", "Je zet `max_health` in de Inspector op 8. Wanneer krijgt `health` zijn waarde?"], solution: `extends Node

signal died

@export var max_health := 5
@onready var health := max_health

func damage(amount: int) -> void:
	if health == 0:
		return
	health = maxi(health - amount, 0)
	if health == 0:
		died.emit()

func heal(amount: int) -> void:
	health = mini(health + amount, max_health)`, explainSolution: "Eén: `health == 0` is nooit waar als de schade over 0 heen springt. Twee: `max` moet `min` zijn, een klassieker. Drie: `health` kreeg zijn waarde voordat de waarde uit de Inspector was ingevuld, dus het was altijd 5. En `died` meer dan eens? Dat voorkomt de eerste regel van `damage`." },
    { t: "links", items: [["Overview of debugging tools", "https://docs.godotengine.org/en/4.8/tutorials/scripting/debug/overview_of_debugging_tools.html", "alle opties van het menu Debug"], ["Debugger panel", "https://docs.godotengine.org/en/4.8/tutorials/scripting/debug/debugger_panel.html", "elk tabblad uitgelegd"]] },
  ],
});
