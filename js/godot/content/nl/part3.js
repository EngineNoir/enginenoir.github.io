/*
 * nl/part3.js: the Dutch version of ../part3.js (lessons 7 to 11). Only the texts people read are translated;
 * code, ids, answers and citations are the same. Check with: node tools/nl-check.js
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 7. tiles, camera, layers */
Course.lessons.push({
  id: "levels",
  part: "world",
  title: "Een wereld van tegels bouwen",
  summary: "Schilder levels in plaats van blokken te plaatsen, laat de camera volgen, en bepaal wat waarmee botst.",
  intro: "Tot nu toe is je vloer één onzichtbaar blok. Nu schilder je in een paar minuten een heel level, met een camera die erbinnen blijft. En je regelt wie tegen wie aan botst, voordat dat een puinhoop wordt.",
  goals: ["een tile set met botsvormen maken en ermee schilderen", "een camera de speler laten volgen binnen het level", "collision layers en masks bewust gebruiken", "aan het level vragen welke tegel ergens ligt"],
  ideas: ["Voeg een achtergrond met bergen toe in een `Parallax2D` met een *Scroll Scale* van 0,3.", "Maak een platform waar je van onderen doorheen kunt springen: zet *One Way* aan voor de vorm van die tegel.", "Schilder een geheime kamer achter een muur op een tweede laag, en maak die laag half doorzichtig als de speler binnenkomt."],
  blocks: [
    { t: "h", id: "tiles", text: "Schilder je level" },
    { t: "p", text: "Een **tile set** is een doos bouwblokken, uit één plaatje geknipt. Een `TileMapLayer` is een rooster waarop je ermee schildert [@gdtilemaps]. Gratis tegelplaatjes om mee te oefenen: [Kenney](https://kenney.nl/assets) heeft er veel die je overal voor mag gebruiken." },
    { t: "olist", items: ["Voeg een `TileMapLayer` toe aan je level. Maak in de Inspector een nieuwe *TileSet* bij de eigenschap *Tile Set*, en stel **eerst** de *Tile Size* in, bijvoorbeeld 16 × 16 [@gdtilesets].", "Open onderaan het paneel *TileSet* en sleep je plaatje erin. Laat Godot de tegels maken.", "Klik in de Inspector nog eens op de tile set en voeg een element toe onder *Physics Layers*.", "Terug in het paneel *TileSet* kun je nu botsvormen schilderen op de tegels die hard moeten zijn. In het paneel *TileMap* schilder je het level zelf."] },
    { t: "note", kind: "tip", title: "Zijn je pixels wazig?", text: "Zet voor pixelart *Project Settings → Rendering → Textures → Canvas Textures → Default Texture Filter* op *Nearest*." },
    { t: "p", text: "Gebruik meer dan één `TileMapLayer`: een voor de achtergrond, een voor wat hard is, een voor planten vóór de speler. Ze kunnen één tile set delen: sla die op als eigen bestand. En ben je lang bezig met het zoeken van de juiste hoek? *Terrains* kiezen de passende rand voor je [@gdtilesets]." },
    { t: "h", id: "coords", text: "Pixels en cellen" },
    { t: "p", text: "Het rooster telt in cellen. `local_to_map` maakt van een positie een cel, en `map_to_local` geeft het **midden** van een cel. Zo kun je vragen: waar staat de speler op?" },
    { t: "predict", id: "pre-cell", title: "Links van nul", code: `extends TileMapLayer

func _ready() -> void:
	tile_set = TileSet.new()
	tile_set.tile_size = Vector2i(16, 16)
	print(local_to_map(Vector2(20, 5)))
	print(local_to_map(Vector2(-5, 5)))
	print(map_to_local(Vector2i(1, 0)))`, options: ["(1, 0)\n(0, 0)\n(16.0, 0.0)", "(1, 0)\n(-1, 0)\n(16.0, 0.0)", "(1, 0)\n(-1, 0)\n(24.0, 8.0)", "(1, 0)\n(0, 0)\n(24.0, 8.0)"], tag: "cells", explain: "Vlak links van nul ligt cel -1. Deel je zelf door 16, met hele getallen, dan krijg je aan beide kanten van nul 0: een bekende bug. En `map_to_local` geeft het midden: 16 + 8 = 24." },
    { t: "h", id: "camera", text: "Een camera die binnen blijft" },
    { t: "p", text: "Voeg een `Camera2D` toe als kind van de speler en hij volgt. Zet *Position Smoothing* aan voor een rustiger beeld. Aan de rand van het level wil je de leegte erachter niet zien: de waarden van *Limit* houden de camera daar tegen [@gdcamera]. Laat het level ze invullen:" },
    { t: "code", id: "ex-camera", file: "camera.gd", run: false, title: "`camera.gd`", code: `extends Camera2D

func fit_to(tiles: TileMapLayer) -> void:
	var cells := tiles.get_used_rect()
	var cell_size := tiles.tile_set.tile_size
	limit_left = cells.position.x * cell_size.x
	limit_top = cells.position.y * cell_size.y
	limit_right = cells.end.x * cell_size.x
	limit_bottom = cells.end.y * cell_size.y`, after: "Het level roept dit aan in zijn `_ready`: `$Player/Camera2D.fit_to($Solid)`. `get_used_rect` is de kleinste rechthoek om alle geschilderde cellen. Dit gaat ervan uit dat de laag op (0, 0) staat en niet geschaald is." },
    { t: "h", id: "layers", text: "Wie botst tegen wie?" },
    { t: "p", text: "Zonder instellingen botst alles met alles: vijanden pakken munten op en kogels raken de schutter. Elk lichaam en gebied heeft twee lijsten van 32 nummers [@gdphysics]:" },
    { t: "list", items: ["**Layer**: waar ik *ben*.", "**Mask**: wat ik *zoek*."] },
    { t: "p", text: "A merkt B op als een **mask** van A een **layer** van B bevat. Dat is niet vanzelf wederzijds. Geef de nummers eerst een naam, in *Project Settings → Layer Names → 2D Physics*." },
    { t: "table", head: ["Ding", "Layer (ik ben)", "Mask (ik zoek)"], rows: [
      ["Level (tegels)", "world", "niets: het beweegt niet"],
      ["Speler", "player", "world"],
      ["Vijand", "enemy", "world"],
      ["Munt (`Area2D`)", "pickup", "player"],
      ["Het raakgebied van een vijand (`Area2D`)", "niets", "player"],
    ] },
    { t: "lab", id: "lab-masks", lab: "masks", title: "Wie merkt wie op?", text: "Twee bewegende lichamen. Kies hun layers en masks.", tryThis: ["Laat de speler en de vijand door elkaar heen lopen, terwijl ze allebei stoppen bij muren.", "Maak een spook: het gaat door muren maar stopt nog wel bij de speler.", "Maak een combinatie waarin A stopt bij B, terwijl B dwars door A loopt."] },
    { t: "p", text: "De munt van les 3 controleerde `if body is Player`. Met het juiste mask kan alleen de speler hem nog activeren. Houd de controle: hij kost niets, en vertelt de editor wat `body` is." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-levels", questions: [
      { q: "Een munt heeft layer *pickup* en mask *player*. De speler heeft layer *player* en mask *world*. Merkt de munt de speler op?", options: ["Ja: zijn mask bevat de layer van de speler", "Nee: de speler moet ook naar *pickup* zoeken", "Alleen als de speler beweegt"], answer: 0, tag: "masks", explain: "De munt is degene die zoekt, dus alleen het mask van de munt telt. De speler hoeft niets van munten te weten." },
      { q: "Je speler valt door een pas geschilderde vloer. Wat is de waarschijnlijkste oorzaak?", options: ["De tegels hebben geen botsvorm", "De camera heeft geen grenzen", "De laag heeft de verkeerde naam"], answer: 0, tag: "masks", explain: "Een physics layer in de tile set is niet genoeg: je moet ook op elke harde tegel een vorm schilderen. Controleer het met *Visible Collision Shapes*." },
      { q: "Wat geeft `map_to_local(Vector2i(0, 0))` bij tegels van 32 × 32?", options: ["(0, 0)", "(16, 16)", "(32, 32)"], answer: 1, tag: "cells", explain: "Het midden van de eerste cel. Handig: een vijand die je daar neerzet, staat midden op de tegel." },
      { q: "Je ziet links van het level een grijze leegte als de speler aan het begin staat. Wat stel je in?", options: ["*Limit Left* van de camera", "Een grotere tegelmaat", "*Position Smoothing*"], answer: 0, explain: "De camera stopt dan bij de rand, terwijl de speler er wel naartoe kan lopen." },
    ] },
    { t: "exercise", id: "ex-surface", title: "Glad ijs", task: ["In een tile set kun je *Custom Data Layers* toevoegen: eigen informatie per tegel. Voeg er een toe met de naam `surface` en type *String*, en schilder `ice` op de ijstegels.", "Schrijf een script voor de `TileMapLayer` met een functie `surface_at(point: Vector2) -> String`. Die krijgt een punt in de wereld van de game en geeft de ondergrond, of `\"\"` als er geen tegel ligt."], hints: ["Het punt is globaal, en `local_to_map` wil een lokaal punt: `to_local(point)`.", "`get_cell_tile_data(cell)` geeft `null` voor een lege cel.", "Daarna vraag je naar `data.get_custom_data(\"surface\")`."], solution: `extends TileMapLayer

func surface_at(point: Vector2) -> String:
	var cell := local_to_map(to_local(point))
	var data := get_cell_tile_data(cell)
	if data == null:
		return ""
	return data.get_custom_data("surface")`, explainSolution: "De speler vraagt `surface_at(global_position + Vector2(0, 20))`: een punt net onder zijn voeten. Op ijs verandert zijn snelheid dan langzaam, met `move_toward(velocity.x, direction * speed, 200.0 * delta)`." },
    { t: "links", items: [["Using TileMaps", "https://docs.godotengine.org/en/4.8/tutorials/2d/using_tilemaps.html", "alle schilderhulpmiddelen, met plaatjes"], ["Physics introduction", "https://docs.godotengine.org/en/4.8/tutorials/physics/physics_introduction.html", "layers, masks en de soorten lichamen"]] },
  ],
});

/* ================================================================ 8. time, chance, spawning */
Course.lessons.push({
  id: "time",
  part: "world",
  title: "Tijd, toeval en nieuwe dingen",
  summary: "Maak kogels en vijanden terwijl de game draait, wacht zonder vast te lopen, en gebruik geluk dat eerlijk voelt.",
  intro: "Een level waar alles al klaarstaat, is snel verkend. In deze les maakt je code dingen: op de juiste plek, na een tijdje, en met een beetje geluk.",
  goals: ["scenes maken vanuit code en ze een plek geven", "wachten met een `Timer` en met `await`", "willekeurig kiezen, met grotere en kleinere kansen", "opruimen wat niet meer nodig is"],
  ideas: ["Maak regen: druppels die boven het scherm verschijnen en onderaan verdwijnen.", "Laat een kist langzaam opengaan: wachten, geluid, wachten, buit.", "Schud een lijst met stukken level en plaats ze achter elkaar, zodat elke keer spelen anders is."],
  blocks: [
    { t: "h", id: "spawn", text: "Een scene maken" },
    { t: "p", text: "Een opgeslagen scene is een mal. `instantiate()` maakt een nieuwe kopie, en `add_child()` zet die in de game [@gdinstancing]. Daartussen is het moment om hem in te stellen." },
    { t: "predict", id: "pre-spawn", title: "Eerst de plek of eerst de boom?", code: `extends Node2D

class Bullet extends Node2D:
	func _ready() -> void:
		print("starts at ", position.x)

func _ready() -> void:
	var a := Bullet.new()
	add_child(a)
	a.position.x = 50

	var b := Bullet.new()
	b.position.x = 50
	add_child(b)`, options: ["starts at 50.0\nstarts at 50.0", "starts at 0.0\nstarts at 50.0", "starts at 0.0\nstarts at 0.0"], tag: "spawn-order", explain: "`add_child` draait `_ready` meteen. Alles wat je daarna instelt, komt te laat voor `_ready`. Dus: maken, instellen, en dan pas toevoegen." },
    { t: "code", id: "ex-shoot", run: false, title: "Schieten", code: `extends Node2D

@export var bullet_scene: PackedScene

func shoot(direction: Vector2) -> void:
	var bullet: Node2D = bullet_scene.instantiate()
	bullet.rotation = direction.angle()
	bullet.position = global_position
	get_tree().current_scene.add_child(bullet)`, after: "Sleep `bullet.tscn` naar het veld in de Inspector. De kogel wordt een kind van het **level**, niet van de speler: anders beweegt hij mee als de speler zich omdraait. `position` klopt hier omdat de wortel van het level op (0, 0) staat." },
    { t: "p", text: "Alles wat je maakt, moet ook weer weg. Geef de kogel een `VisibleOnScreenNotifier2D` en verbind het signaal `screen_exited` met `queue_free`. Anders wordt je game bij elk schot trager." },
    { t: "note", kind: "warn", title: "Can't change this state while flushing queries", text: "Deze fout krijg je als je een botsing toevoegt of verwijdert *binnen* een signaal zoals `body_entered`: de physics is nog aan het tellen. Stel het uit tot het eind van het frame: `add_child.call_deferred(bomb)`, of `shape.set_deferred(\"disabled\", true)` [@gdobject]." },
    { t: "h", id: "waiting", text: "Wachten" },
    { t: "p", text: "Twee hulpmiddelen. Een **`Timer`-node** voor iets dat zich herhaalt, of dat je wilt kunnen stoppen. En **`await`** voor iets dat één keer gebeurt, op volgorde [@gdscript]." },
    { t: "predict", id: "pre-await", frames: 30, title: "Wacht iedereen?", code: `extends Node

func _ready() -> void:
	countdown()
	print("the game goes on")

func countdown() -> void:
	print("ready")
	await get_tree().create_timer(0.2).timeout
	print("go!")`, options: ["ready\ngo!\nthe game goes on", "ready\nthe game goes on\ngo!", "the game goes on\nready\ngo!"], tag: "await", explain: "`await` pauzeert alleen deze functie. Wie hem aanriep, gaat meteen verder. Wil je er ook op wachten? Schrijf dan `await countdown()`." },
    { t: "note", kind: "deeper", title: "En als de node dan al weg is?", text: "Dan draait de rest van de functie gewoon nooit, zonder fout. Voor een deur die langzaam opengaat is dat prima. Maar laat `await` nooit iets bewaken wat *moet* gebeuren, zoals de besturing weer aanzetten: zet dat in een node die blijft." },
    { t: "code", id: "ex-spawner", file: "spawner.gd", with: ["Timer:Timer", "Things:Node2D"], run: false, title: "`spawner.gd`: af en toe een nieuwe vijand", code: `extends Node2D

@export var scene: PackedScene
@export var maximum := 5
@export var width := 200.0

func _ready() -> void:
	$Timer.timeout.connect(_on_timer_timeout)

func _on_timer_timeout() -> void:
	if $Things.get_child_count() >= maximum:
		return
	var thing: Node2D = scene.instantiate()
	thing.position.x = randf_range(-width / 2, width / 2)
	$Things.add_child(thing)`, after: "De scene heeft twee kinderen: een `Timer` met *Autostart* aan, en een lege `Node2D` met de naam `Things`. Omdat alle kopieën in `Things` zitten, zijn ze makkelijk te tellen." },
    { t: "h", id: "chance", text: "Toeval" },
    { t: "table", head: ["Je wilt", "Code"], rows: [
      ["een heel getal van 1 tot en met 6", "`randi_range(1, 6)`"],
      ["een getal met decimalen tussen twee grenzen", "`randf_range(0.8, 1.2)`"],
      ["waar in 30% van de gevallen", "`randf() < 0.3`"],
      ["één uit een array", "`words.pick_random()`"],
      ["alles één keer, in willekeurige volgorde", "`cards.shuffle()`"],
    ] },
    { t: "p", text: "De willekeurige getallen zijn elke keer dat je speelt anders. Wil je steeds dezelfde reeks, zoals voor een \"level van de dag\", zet dan eerst `seed(20260101)` [@gdrandom]." },
    { t: "lab", id: "lab-chance", lab: "chance", title: "Pech is normaal", text: "Elke vijand laat met een zekere kans een zwaard vallen. Hoeveel spelers hebben na een aantal vijanden nog steeds niets?", tryThis: ["Hoeveel spelers hebben bij 10% na 10 vijanden geen zwaard? Had je dat gedacht?", "Na hoeveel vijanden heeft 95% van de spelers er een?", "Zet het vangnet aan. Wat doet het met de spelers die het meeste pech hebben?"] },
    { t: "p", text: "Spelers onthouden pech. Veel games buigen het toeval daarom een beetje: een gegarandeerde prijs na zoveel pogingen, of een geschudde zak die helemaal wordt uitgedeeld voordat hij weer wordt gevuld." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-random", run: true, title: "De dobbelsteen die nooit zes gooit", task: "Een speler klaagt dat er nooit een zes valt. Welke regel is de oorzaak?", code: `extends Node

func throw() -> int:
	return randi() % 6

func _ready() -> void:
	var seen_six := false
	for i in 1000:
		if throw() == 6:
			seen_six = true
	print("six in 1000 throws: ", seen_six)`, line: 4, tag: "random", explain: "`% 6` is de rest van een deling door 6: 0 tot en met 5. Er is dus ook een nul, en die heeft geen dobbelsteen. `randi_range(1, 6)` zegt precies wat je bedoelt, met beide grenzen erbij.", fixed: `	return randi_range(1, 6)` },
    { t: "quiz", id: "q-time", questions: [
      { q: "Kogels draaien mee als de speler zich omdraait. Hoe komt dat?", options: ["Ze zijn kinderen van de speler", "Ze hebben geen eigen snelheid", "Hun mask klopt niet"], answer: 0, tag: "spawn-order", explain: "Kinderen bewegen, draaien en spiegelen mee met hun ouder. Voeg kogels toe aan het level." },
      { q: "Een vijand moet elke 2 seconden schieten, tot hij doodgaat. Wat gebruik je?", options: ["`await` in een lus in `_process`", "Een `Timer`-node in de scene van de vijand", "Een teller die elk frame omhooggaat"], answer: 1, tag: "await", explain: "De timer herhaalt zichzelf, en verdwijnt samen met de vijand. Een `await` in `_process` zou *elk frame* opnieuw gaan wachten." },
      { q: "In `body_entered` wil je de munt verwijderen en een explosie met een `Area2D` toevoegen. Wat doe je?", options: ["`add_child(explosion)`", "`add_child.call_deferred(explosion)`", "`await add_child(explosion)`"], answer: 1, tag: "deferred", explain: "De physics is op dat moment bezig. `call_deferred` wacht tot het veilig is." },
      { q: "De kans is 1 op 20. Een speler probeert het 20 keer. Hoe zeker is de prijs?", options: ["100%", "Ongeveer 64%", "5%"], answer: 1, tag: "random", explain: "1 - 0,95²⁰ is 0,64. Meer dan een derde van de spelers krijgt niets. Controleer het in het lab." },
    ] },
    { t: "exercise", id: "ex-loot", title: "Een buittabel", task: ["Schrijf `pick(table: Dictionary[String, float]) -> String`. De tabel heeft een gewicht voor elk item, zoals `{\"coin\": 70, \"potion\": 25, \"sword\": 5}`. Een item met gewicht 70 moet 14 keer zo vaak voorkomen als een met gewicht 5.", "De gewichten hoeven samen geen 100 te zijn. Een lege tabel geeft `\"\"`."], hints: ["Tel alle gewichten op, en kies een willekeurig punt tussen 0 en dat totaal.", "Zie de items als stukken van een liniaal, achter elkaar. In welk stuk ligt je punt?", "Loop door de items en trek elk gewicht van je punt af. Kom je voor het eerst onder 0, dan heb je hem."], solution: `extends Node

func pick(table: Dictionary[String, float]) -> String:
	var total := 0.0
	for weight: float in table.values():
		total += weight
	var point := randf() * total
	var last := ""
	for item in table:
		last = item
		point -= table[item]
		if point < 0.0:
			break
	return last`, explainSolution: "Omdat het totaal wordt berekend, kun je een item toevoegen zonder de andere te veranderen. Godot kan het ook: `RandomNumberGenerator.rand_weighted` krijgt een lijst gewichten en geeft het nummer van de gekozene." },
    { t: "links", items: [["Random number generation", "https://docs.godotengine.org/en/4.8/tutorials/math/random_number_generation.html", "gewichten, geschudde zakken en ruis"], ["Creating instances", "https://docs.godotengine.org/en/4.8/getting_started/step_by_step/instancing.html", "meer over scenes als mal"]] },
  ],
});

/* ================================================================ 9. enemies */
Course.lessons.push({
  id: "enemies",
  part: "world",
  title: "Vijanden met een plan",
  summary: "Een vijand die patrouilleert, je ziet, je achtervolgt en niet van het platform valt, en een speler die een klap kan hebben.",
  intro: "Een goede vijand is niet slim, hij is *duidelijk*. De speler moet zien wat hij doet en wat hij zo gaat doen. Precies dat krijg je met een state machine (een toestandsmachine).",
  goals: ["gedrag beschrijven als toestanden en overgangen", "vooruitkijken met een `RayCast2D`", "de speler vinden via een groep", "een speler levens geven, en na een klap even veiligheid"],
  ideas: ["Laat de speler een vijand verslaan door erop te springen: valt de speler, en is hij boven de vijand?", "Maak een vliegende vijand zonder zwaartekracht die met `sin` op en neer beweegt.", "Maak een vijand die wegrent als hij nog 1 leven heeft."],
  blocks: [
    { t: "h", id: "states", text: "Toestanden in plaats van een stapel ifs" },
    { t: "p", text: "Patrouilleren, achtervolgen, verdoofd, dood: op elk moment doet een vijand er **één** van. Schrijf dat in één variabele. Anders krijg je `is_chasing`, `is_stunned` en `is_dead`, en vroeg of laat zijn er twee tegelijk waar." },
    { t: "figure", fig: "states", caption: "Elk vak is een toestand, elke pijl een reden om te veranderen. Teken dit voordat je code schrijft." },
    { t: "h", id: "senses", text: "Kijken en voelen" },
    { t: "p", text: "Een `RayCast2D` is een onzichtbare lijn die zegt of hij iets raakt [@gdraycast]. Houd hem net voor de voeten van de vijand, omlaag gericht: geen grond betekent omkeren. Voeg drie kinderen toe aan de scene van de vijand:" },
    { t: "table", head: ["Node", "Naam", "Taak"], rows: [
      ["`CollisionShape2D`", "`Shape`", "het lichaam zelf, 32 × 32"],
      ["`RayCast2D`", "`Edge`", "kijkt omlaag; *Target Position* (0, 30), mask *world*"],
      ["`Area2D` met een vorm", "`Hitbox`", "wat pijn doet; iets groter dan het lichaam, mask *player*"],
    ] },
    { t: "p", text: "Hoe vindt de vijand de speler? Zet de speler in een **groep** met de naam `player` (in de editor, in het paneel *Groups*). Een groep is een label waarop je kunt zoeken [@gdgroups]. De vijand hoeft dan niet te weten waar de speler in de boom staat." },
    { t: "h", id: "enemy", text: "De vijand" },
    { t: "code", id: "ex-enemy", file: "enemy.gd", with: ["Edge:RayCast2D", "Hitbox:Area2D"], run: false, title: "`enemy.gd`", code: `class_name Enemy
extends CharacterBody2D

enum State { PATROL, CHASE }

@export var walk_speed := 60.0
@export var chase_speed := 140.0
@export var view_distance := 200.0
@export var gravity := 1500.0

var state := State.PATROL
var direction := 1.0

@onready var player: Player = get_tree().get_first_node_in_group("player")

func _physics_process(delta: float) -> void:
	if is_on_floor():
		match state:
			State.PATROL:
				patrol()
			State.CHASE:
				chase()
	else:
		velocity.y += gravity * delta
	move_and_slide()
	for body in $Hitbox.get_overlapping_bodies():
		if body is Player:
			body.take_hit(global_position)

func patrol() -> void:
	if is_on_wall() or not ground_ahead():
		direction = -direction
	velocity.x = direction * walk_speed
	if sees_player():
		state = State.CHASE

func chase() -> void:
	var ahead := player.global_position.x - global_position.x
	if absf(ahead) > 5.0:
		direction = signf(ahead)
	velocity.x = direction * chase_speed if ground_ahead() else 0.0
	if not sees_player():
		state = State.PATROL

func ground_ahead() -> bool:
	$Edge.position.x = direction * 20.0
	return $Edge.is_colliding()

func sees_player() -> bool:
	return global_position.distance_to(player.global_position) < view_distance`, after: "Elke toestand is een functie: die beweegt, en beslist of het tijd is voor een andere toestand. De straal beweegt mee naar de kant waar de vijand heen loopt. Hij kijkt één keer per physics-tick; heb je ooit meteen na het verplaatsen een antwoord nodig, roep dan `force_raycast_update()` aan. En de `> 5.0` in `chase`: recht boven de vijand zou `signf` 0 geven, en een vijand met richting 0 beweegt nooit meer." },
    { t: "note", kind: "tip", title: "Afstellen in de Inspector", text: "Alle getallen zijn `@export`, dus je maakt van dezelfde scene een snelle, bijziende vijand en een trage die alles ziet." },
    { t: "h", id: "hit", text: "Een speler die een klap kan hebben" },
    { t: "p", text: "De vijand roept `take_hit` aan in **elke** physics-tick waarin ze elkaar raken. Zonder bescherming zijn drie levens weg in 0,05 seconde. Na een klap is de speler dus een seconde veilig, en wordt hij teruggeduwd:" },
    { t: "code", id: "ex-player", file: "player.gd", run: false, title: "`player.gd`, met levens", code: `class_name Player
extends CharacterBody2D

signal health_changed(health: int)
signal died

const COYOTE_TIME := 0.1
const SAFE_TIME := 1.0
const STUN_TIME := 0.2

@export var speed := 300.0
@export var jump_velocity := -600.0
@export var gravity := 1500.0
@export var health := 3

var coyote_left := 0.0
var safe_left := 0.0

func _physics_process(delta: float) -> void:
	safe_left -= delta
	coyote_left -= delta
	if is_on_floor():
		coyote_left = COYOTE_TIME
	else:
		velocity.y += gravity * delta

	var stunned := safe_left > SAFE_TIME - STUN_TIME
	if not stunned:
		if Input.is_action_just_pressed("jump") and coyote_left > 0.0:
			velocity.y = jump_velocity
			coyote_left = 0.0
		velocity.x = Input.get_axis("move_left", "move_right") * speed
	move_and_slide()

func take_hit(from: Vector2) -> void:
	if safe_left > 0.0 or health <= 0:
		return
	health -= 1
	safe_left = SAFE_TIME
	velocity = Vector2(250.0 * signf(global_position.x - from.x), -300.0)
	health_changed.emit(health)
	if health == 0:
		died.emit()`, after: "De eerste 0,2 seconde kan de speler niet sturen. Anders zou de volgende tick de duw overschrijven. De speler meldt alleen `died`. Wat er dan gebeurt, bepaalt het level: zie les 14." },
    { t: "p", text: "Laat zien dat de speler veilig is, bijvoorbeeld door te knipperen: `visible = safe_left <= 0.0 or fmod(safe_left, 0.2) > 0.1`." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "predict", id: "pre-states", title: "Eén stap per aanroep", code: `extends Node

enum State { SLEEP, AWAKE, ANGRY }
var state := State.SLEEP

func hear_noise() -> void:
	match state:
		State.SLEEP:
			state = State.AWAKE
		State.AWAKE:
			state = State.ANGRY

func _ready() -> void:
	for i in 3:
		hear_noise()
		print(State.keys()[state])`, options: ["ANGRY\nANGRY\nANGRY", "AWAKE\nANGRY\nANGRY", "AWAKE\nANGRY\nSLEEP"], tag: "states", explain: "`match` voert alleen de eerste tak uit die past, dus één stap per aanroep. Voor `ANGRY` is er geen tak, dus daarna verandert er niets meer. `State.keys()` geeft de namen, handig bij het zoeken naar fouten." },
    { t: "quiz", id: "q-enemies", questions: [
      { q: "De vijand keert in de lucht elke tick om, terwijl hij nog naar zijn platform valt. Wat voorkomt dat in ons script?", options: ["`match` draait alleen `if is_on_floor()`", "`match` zelf", "De groep `player`"], answer: 0, tag: "states", explain: "In de lucht is er geen grond voor hem, dus zou hij elke tick omkeren. De toestanden hebben alleen op de grond iets te zeggen." },
      { q: "Je raakt een vijand aan en bent meteen dood, terwijl je 3 levens hebt. Wat ontbreekt er?", options: ["Een groter raakgebied", "Een tijd waarin je niet opnieuw geraakt kunt worden", "Een signaal"], answer: 1, tag: "every-tick", explain: "Aanraken is niet één gebeurtenis: het duurt, en het script controleert 60 keer per seconde." },
      { q: "Waarom zoekt de vijand de speler via een groep, en niet met `$\"../Player\"`?", options: ["Groepen zijn sneller", "Dan werkt de vijand ook als de speler ergens anders in de boom staat", "`..` is niet toegestaan"], answer: 1, tag: "coupling", explain: "De scene hangt dan niet meer van zijn omgeving af. Hetzelfde idee als bij signalen: weet zo min mogelijk van elkaar." },
      { q: "Een vijand ziet de speler door een muur heen. Hoe los je dat op?", options: ["Een kleinere `view_distance`", "Een straal naar de speler die niet eerst de wereld mag raken", "Een andere collision layer voor de speler"], answer: 1, explain: "Richt een tweede `RayCast2D` met mask *world* op de speler. Botst hij? Dan zit er een muur tussen." },
    ] },
    { t: "exercise", id: "ex-alert", title: "Waarschuw de speler", task: ["Uit het niets achtervolgd worden voelt oneerlijk. Voeg een toestand `ALERT` toe: als de vijand de speler ziet, staat hij eerst een halve seconde stil. Daarna begint hij te achtervolgen.", "Is de speler uit het zicht voordat die tijd om is? Dan gaat hij weer patrouilleren, en de volgende keer begint de halve seconde weer bij nul."], hints: ["Teken eerst het nieuwe vak in het schema. Welke pijlen gaan erin, welke eruit?", "Houd een variabele `alert_left` bij, en zet die op 0.5 op het moment dat je de toestand *binnengaat*.", "De functie voor deze toestand heeft `delta` nodig om af te tellen."], solution: `class_name Enemy
extends CharacterBody2D

enum State { PATROL, ALERT, CHASE }

const ALERT_TIME := 0.5

@export var walk_speed := 60.0
@export var chase_speed := 140.0
@export var view_distance := 200.0
@export var gravity := 1500.0

var state := State.PATROL
var direction := 1.0
var alert_left := 0.0

@onready var player: Player = get_tree().get_first_node_in_group("player")

func _physics_process(delta: float) -> void:
	if is_on_floor():
		match state:
			State.PATROL:
				patrol()
			State.ALERT:
				alert(delta)
			State.CHASE:
				chase()
	else:
		velocity.y += gravity * delta
	move_and_slide()
	for body in $Hitbox.get_overlapping_bodies():
		if body is Player:
			body.take_hit(global_position)

func patrol() -> void:
	if is_on_wall() or not ground_ahead():
		direction = -direction
	velocity.x = direction * walk_speed
	if sees_player():
		state = State.ALERT
		alert_left = ALERT_TIME

func alert(delta: float) -> void:
	velocity.x = 0.0
	alert_left -= delta
	if not sees_player():
		state = State.PATROL
	elif alert_left <= 0.0:
		state = State.CHASE

func chase() -> void:
	var ahead := player.global_position.x - global_position.x
	if absf(ahead) > 5.0:
		direction = signf(ahead)
	velocity.x = direction * chase_speed if ground_ahead() else 0.0
	if not sees_player():
		state = State.PATROL

func ground_ahead() -> bool:
	$Edge.position.x = direction * 20.0
	return $Edge.is_colliding()

func sees_player() -> bool:
	return global_position.distance_to(player.global_position) < view_distance`, explainSolution: "Kijk hoe weinig er veranderde: één nieuwe functie, één regel in `match`, en één pijl die ergens anders heen wijst. Aan het achtervolgen hoefde niets te veranderen. Hier toon je ook een uitroepteken en speel je een geluid af." },
    { t: "links", items: [["Ray-casting", "https://docs.godotengine.org/en/4.8/tutorials/physics/ray-casting.html", "stralen vanuit code, zonder node"], ["Groups", "https://docs.godotengine.org/en/4.8/tutorials/scripting/groups.html", "ook om een hele groep tegelijk aan te roepen"]] },
  ],
});

/* ================================================================ 10. animation */
Course.lessons.push({
  id: "animation",
  part: "world",
  title: "Beweging die je begrijpt",
  summary: "Frames, tweens en easing: maak zichtbaar wat er gebeurt, zonder dat je spelregels ervan afhangen.",
  intro: "Dezelfde game met en zonder animatie voelt als twee verschillende games. Godot heeft er drie hulpmiddelen voor. De juiste kiezen scheelt je veel werk.",
  goals: ["kiezen tussen `AnimatedSprite2D`, `AnimationPlayer` en een tween", "de juiste animatie kiezen op grond van wat het personage doet", "dingen laten bewegen met easing", "voorkomen dat twee animaties om één eigenschap vechten"],
  ideas: ["Laat de speler uitrekken bij een sprong en platdrukken bij een landing: tween de `scale` van de sprite.", "Laat de tekst van het titelscherm letter voor letter verschijnen, met `visible_ratio` van een `Label`.", "Neem één animatie in je game en halveer de duur. Beter of slechter?"],
  blocks: [
    { t: "h", id: "tools", text: "Drie hulpmiddelen" },
    { t: "table", head: ["Hulpmiddel", "Gebruik het voor", "Voorbeeld"], rows: [
      ["`AnimatedSprite2D`", "een rij tekeningen achter elkaar", "rennen, knipperen, een explosie"],
      ["`AnimationPlayer`", "een vaste choreografie van allerlei eigenschappen, met de hand gemaakt op een tijdlijn [@gdanimation]", "een deur die opengaat met geluid en stof"],
      ["`Tween`, vanuit code", "van hier naar daar, waarbij je het eind pas tijdens het spelen weet [@gdtween]", "een munt die naar de score vliegt"],
    ] },
    { t: "h", id: "sprite", text: "Wat doet het personage?" },
    { t: "p", text: "Vervang de `Sprite2D` van de speler door een `AnimatedSprite2D` met de animaties `idle`, `run` en `jump` [@gdsprite]. Strooi geen aanroepen van `play` door al je bewegingscode. Kijk op één plek naar **wat het personage doet**:" },
    { t: "code", id: "ex-visual", run: false, title: "`player_sprite.gd`, op de AnimatedSprite2D", code: `extends AnimatedSprite2D

@onready var player: Player = get_parent()

func _process(_delta: float) -> void:
	if player.velocity.x != 0.0:
		flip_h = player.velocity.x < 0.0
	if not player.is_on_floor():
		play("jump")
	elif player.velocity.x != 0.0:
		play("run")
	else:
		play("idle")`, after: "`play` aanroepen met de animatie die al draait, start die niet opnieuw. Je mag het dus elk frame doen. Zonder de eerste `if` zou het personage altijd naar rechts draaien als het stopt." },
    { t: "note", kind: "tip", title: "Eerst de regels, dan de plaatjes", text: "Het bewegingsscript weet niets van animaties. De game blijft dus werken als er een plaatje ontbreekt, en je kunt alle tekeningen vervangen zonder de sprong stuk te maken." },
    { t: "h", id: "tweens", text: "Tweens" },
    { t: "p", text: "Een tween verandert een eigenschap van de huidige waarde naar een nieuwe. De stappen gaan na elkaar, tenzij je ze tegelijk wilt [@gdtween]." },
    { t: "predict", id: "pre-tween", frames: 40, title: "In welke volgorde?", code: `extends Node2D

func _ready() -> void:
	var tween := create_tween()
	tween.tween_callback(func() -> void: print("start"))
	tween.tween_property(self, "position:x", 100.0, 0.3)
	tween.tween_callback(func() -> void: print("x is ", position.x))
	print("tween made")`, options: ["start\ntween made\nx is 100.0", "tween made\nstart\nx is 100.0", "start\nx is 100.0\ntween made"], tag: "tween-order", explain: "`create_tween` schrijft alleen het plan op, en de tween begint in het volgende frame. Daarna gaan de stappen op volgorde: de laatste wacht tot de beweging klaar is." },
    { t: "h", id: "easing", text: "Easing: niets begint op volle snelheid" },
    { t: "p", text: "Met een rechte lijn beweegt alles als een robot. De *transition* (`TRANS_…`) is de vorm van de curve, en de *ease* zegt waar het langzame deel zit: `EASE_OUT` begint snel en remt af." },
    { t: "lab", id: "lab-ease", lab: "ease", title: "Voel de curve", text: "Onder de curve zie je de beweging zelf, met één punt per tick.", tryThis: ["Vergelijk *Linear* met *Cubic, out*. Welke voelt als iets zwaars dat afremt?", "Probeer *Back, out*: die schiet voorbij het eind. Goed voor een menu dat tevoorschijn springt.", "Wanneer kies je *in* in plaats van *out*?"] },
    { t: "note", kind: "tip", title: "Een vuistregel", text: "Iets **verschijnt** of **komt aan**: out. Iets **vertrekt** of **valt**: in. Interface: 0,1 tot 0,3 seconde, anders voelt je game traag." },
    { t: "h", id: "fighting", text: "Twee tweens, één eigenschap" },
    { t: "bug", id: "bug-tweens", run: true, frames: 60, title: "Het menu dat niet dichtgaat", task: "De speler opent een menu en sluit het meteen weer. Soms blijft het open. `move_to` moet afbreken wat nog bezig was. Welke regel vergeet dat te onthouden?", code: `extends Node2D

var tween: Tween

func move_to(x: float, time: float) -> void:
	if tween:
		tween.kill()
	var tween := create_tween()
	tween.tween_property(self, "position:x", x, time)

func _ready() -> void:
	move_to(300.0, 0.5)
	move_to(0.0, 0.2)
	await get_tree().create_timer(0.8).timeout
	print("ends at ", position.x)`, line: 8, tag: "tween-fight", explain: "`var` ervoor maakt een **nieuwe** variabele die alleen in deze functie bestaat. Die bovenaan blijft leeg, dus er wordt nooit iets gestopt, en de langzaamste tween wint. Godot waarschuwt ervoor: *shadowing an already-declared variable*.", fixed: `	tween = create_tween()` },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-animation", questions: [
      { q: "Een schatkist gaat open met een deksel, een flits en een geluid, altijd hetzelfde. Wat gebruik je?", options: ["`AnimatedSprite2D`", "`AnimationPlayer`", "Een tween"], answer: 1, tag: "anim-tool", explain: "Meerdere eigenschappen met een vaste timing. Op een tijdlijn zie en verschuif je alles, en hij kan ook het geluid afspelen of een functie aanroepen." },
      { q: "Een schadegetal vliegt omhoog vanaf de plek waar de vijand toevallig staat. Wat gebruik je?", options: ["`AnimatedSprite2D`", "`AnimationPlayer`", "Een tween"], answer: 2, tag: "anim-tool", explain: "Begin en eind zijn pas tijdens het spelen bekend." },
      { q: "Je gebruikt een animatie van 0,4 seconde voor de zwaai van een zwaard. Wanneer krijgt de vijand schade?", options: ["Als het plaatje het laat zien, dus je telt frames in de vijand", "De aanval bepaalt het, en de animatie laat het zien", "Aan het eind, met `animation_finished`"], answer: 1, explain: "De aanval heeft een eigen timing, of een methode die de `AnimationPlayer` aanroept. De vijand hoort niets van plaatjes te weten. En aan het eind is te laat: dat voelt traag." },
      { q: "Welke easing voor een venster dat het scherm in schuift?", options: ["In: langzaam begin, snel eind", "Out: snel begin, langzaam eind", "Linear"], answer: 1, explain: "Het reageert meteen en landt zacht." },
    ] },
    { t: "exercise", id: "ex-coin", file: "coin.gd", title: "Een munt die dankjewel zegt", task: ["Pas `coin.gd` aan: een opgepakte munt stijgt in 0,3 seconde 40 pixels terwijl hij vervaagt, en verdwijnt dan pas.", "Let op de valkuil: in die 0,3 seconde bestaat de munt nog. Hij moet precies één keer tellen, ook als de speler weggaat en terugkomt."], hints: ["Zend eerst `collected` uit: de score moet niet op de animatie wachten.", "`set_parallel()` laat de stappen tegelijk lopen, en `chain()` wacht erop.", "Zet `monitoring` uit. Je zit binnen `body_entered`, dus doe het met `set_deferred`."], solution: `extends Area2D

signal collected(value: int)

@export var value := 1

func _ready() -> void:
	body_entered.connect(_on_body_entered)

func _on_body_entered(body: Node2D) -> void:
	if not body is Player:
		return
	collected.emit(value)
	set_deferred("monitoring", false)
	var tween := create_tween().set_parallel()
	tween.tween_property(self, "position:y", position.y - 40.0, 0.3).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tween.tween_property(self, "modulate:a", 0.0, 0.3)
	tween.chain().tween_callback(queue_free)`, explainSolution: "Eerst de regel, dan de show: die volgorde werkt overal. `modulate:a` is de dekking, en die werkt ook op de kinderen, dus de sprite vervaagt mee." },
    { t: "links", items: [["Tween", "https://docs.godotengine.org/en/4.8/classes/class_tween.html", "alles wat een tween kan"], ["Easings", "https://easings.net/", "alle curves naast elkaar"]] },
  ],
});

/* ================================================================ 11. sound and impact */
Course.lessons.push({
  id: "sound",
  part: "world",
  title: "Geluid en impact",
  summary: "Geluidsbussen en volume, een schok, een piepkleine pauze: de laatste tien procent waardoor een game goed voelt.",
  intro: "Zet het geluid uit van een game waar je van houdt en er blijft weinig over. Impact is vooral geluid en timing, en kost verrassend weinig code. De kunst is weten wanneer je moet stoppen.",
  goals: ["geluiden afspelen die niet worden afgekapt", "een volumeschuif maken die goed voelt", "een screen shake en een hit stop toevoegen", "de speler een keuze laten"],
  ideas: ["Neem met je telefoon vijf geluiden op: stappen, een munt, een klap. Gebruik ze.", "Zet de muziek even zachter als er iets belangrijks gebeurt.", "Laat een vriend spelen met en zonder screen shake, zonder te zeggen wat je hebt veranderd."],
  blocks: [
    { t: "h", id: "players", text: "Een geluid afspelen" },
    { t: "p", text: "`AudioStreamPlayer` is voor muziek en de interface. `AudioStreamPlayer2D` heeft een plek in de wereld: verder weg is zachter, en je hoort links en rechts [@gdaudio]. Gebruik WAV voor korte effecten, en Ogg Vorbis voor muziek." },
    { t: "note", kind: "warn", title: "De munt zonder geluid", text: "Een munt die een geluid afspeelt en dan `queue_free()` aanroept, is stil: de speler-node van het geluid verdwijnt samen met de munt. Laat iets het afspelen dat blijft, zoals het level dat `collected` ontvangt. Of roep `queue_free` pas aan bij het signaal `finished`." },
    { t: "p", text: "Twintig keer achter elkaar hetzelfde geluid is irritant. Verander de toonhoogte elke keer een beetje: `$Step.pitch_scale = randf_range(0.9, 1.1)`. En kappen snelle munten elkaar af? Zet *Max Polyphony* hoger dan 1." },
    { t: "h", id: "volume", text: "Bussen en decibels" },
    { t: "p", text: "In het paneel *Audio* onderaan maak je **bussen**: `Music` en `Effects`, die allebei uitkomen in `Master`. Kies voor elke player een bus, en je kunt alle effecten in één keer zachter zetten [@gdbuses]." },
    { t: "p", text: "Volume meet je in **decibel**. 0 dB is onveranderd, en elke 6 dB minder halveert de amplitude. Een schuif gaat van 0 tot 1, dus je moet omrekenen, met `linear_to_db`:" },
    { t: "lab", id: "lab-volume", lab: "volume", title: "Van schuif naar decibel", text: "De curve toont wat `linear_to_db` van de schuif maakt.", tryThis: ["Zet de schuif op de helft. Hoeveel decibel is dat?", "Wat gebeurt er bij 0?", "Lees wat er misgaat als je de waarde van de schuif zelf als decibel gebruikt."] },
    { t: "code", id: "ex-volume", title: "Het volume van een bus", code: `extends Node

func set_volume(bus_name: String, value: float) -> void:
	var bus := AudioServer.get_bus_index(bus_name)
	AudioServer.set_bus_volume_linear(bus, value)

func _ready() -> void:
	set_volume("Master", 0.5)
	print(snappedf(AudioServer.get_bus_volume_db(0), 0.01), " dB")`, after: "`set_bus_volume_linear` rekent het voor je om. Is er geen bus met die naam? Dan geeft `get_bus_index` -1, dus let op je spelling." },
    { t: "h", id: "impact", text: "Impact" },
    { t: "p", text: "Een klap voelt sterk als meerdere zintuigen hetzelfde zeggen: een geluid, een flits, een duw, en een ogenblik **niets**. Dat laatste heet *hit stop*: een paar honderdsten van een seconde waarin de game bijna stilstaat." },
    { t: "code", id: "ex-hitstop", title: "Hit stop", frames: 30, code: `extends Node

func hit_stop(seconds := 0.08) -> void:
	Engine.time_scale = 0.05
	await get_tree().create_timer(seconds, true, false, true).timeout
	Engine.time_scale = 1.0

func _ready() -> void:
	await hit_stop()
	print("back to ", Engine.time_scale)`, after: "De laatste `true` betekent: negeer de vertraagde tijd. Zonder dat zou de timer ook 20 keer zo langzaam lopen. Zet dit in een node die blijft, niet in de vijand die doodgaat: anders zet niemand de tijd terug op 1." },
    { t: "p", text: "Deeltjes maken het af: een `GPUParticles2D` met *One Shot* aan, een paar stippen, een halve seconde. Begin met stof bij een landing." },
    { t: "note", kind: "tip", title: "Laat de keuze aan de speler", text: "Van schudden en flitsen worden sommige mensen misselijk, en flitsen kan gevaarlijk zijn voor mensen met epilepsie. Maak een optie om het te verminderen. En vertel iets belangrijks nooit alleen met geluid of alleen met kleur." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-volume", run: true, title: "De schuif die bijna niets doet", task: "De volumeschuif gaat van 0 tot 1. Op 0 is de muziek nog even hard als altijd. Welke regel is de oorzaak?", code: `extends Node

func _on_volume_changed(value: float) -> void:
	AudioServer.set_bus_volume_db(0, value)

func _ready() -> void:
	_on_volume_changed(0.0)
	print("silent: ", AudioServer.get_bus_volume_db(0) < -60.0)`, line: 4, tag: "decibel", explain: "0 tot 1 *decibel* is een verschil dat je nauwelijks hoort, en 0 dB is vol volume. Gebruik de functie voor een lineaire waarde.", fixed: `	AudioServer.set_bus_volume_linear(0, value)` },
    { t: "quiz", id: "q-sound", questions: [
      { q: "Een schuif staat op 0,25. Hoeveel decibel is dat ongeveer?", options: ["-3 dB", "-12 dB", "-25 dB"], answer: 1, tag: "decibel", explain: "Een kwart is twee keer halveren: 2 × -6 dB." },
      { q: "Een vijand gaat dood, speelt een gil af en roept `queue_free()` aan. Je hoort niets. Wat is een goede oplossing?", options: ["Het geluid harder afspelen", "Het level laten afspelen, bij het signaal `died`", "5 seconden wachten met `await`"], answer: 1, explain: "Het level blijft. Zo houd je de vijand ook vrij van geluidscode." },
      { q: "Na een hit stop blijft de game voor altijd traag. Wat is er gebeurd?", options: ["De node met de `await` werd verwijderd voordat de tijd om was", "De timer was te kort", "`time_scale` kun je maar één keer instellen"], answer: 0, tag: "await", explain: "De rest van de functie is nooit uitgevoerd. Zet `hit_stop` in een node die niet verdwijnt." },
      { q: "Welk geluid heeft een `AudioStreamPlayer2D` nodig?", options: ["De klik van een knop", "De achtergrondmuziek", "Een waterval die je dichterbij hoort komen"], answer: 2, explain: "Alleen de waterval heeft een plek in de wereld." },
    ] },
    { t: "exercise", id: "ex-shake", title: "Een screen shake met manieren", task: ["Schrijf een script voor een `Camera2D` met `shake(strength: float)`. De camera beweegt willekeurig, hoogstens 12 pixels in elke richting, en komt binnen een halve seconde tot rust.", "Twee schokken tellen op, maar nooit tot meer dan het maximum. Als het voorbij is, is `offset` precies nul. En met `amount` (0 tot 1, voor het optiemenu) op 0 beweegt er niets."], hints: ["Houd één getal `trauma` bij van 0 tot 1. `shake` telt erbij op, en `_process` laat het dalen.", "`offset` is willekeurig tussen -1 en 1, keer het maximum, keer het trauma.", "Probeer het *kwadraat* van het trauma: kleine schokken blijven dan klein, en grote vallen op."], solution: `extends Camera2D

const MAX_OFFSET := 12.0
const CALM_TIME := 0.5

@export_range(0.0, 1.0) var amount := 1.0

var trauma := 0.0

func shake(strength: float) -> void:
	trauma = minf(trauma + strength, 1.0)

func _process(delta: float) -> void:
	trauma = maxf(trauma - delta / CALM_TIME, 0.0)
	var reach := MAX_OFFSET * trauma * trauma * amount
	offset = Vector2(randf_range(-reach, reach), randf_range(-reach, reach))`, explainSolution: "Alleen `offset` beweegt, niet de camera zelf. De camera blijft de speler dus volgen, en er is achteraf niets terug te zetten." },
    { t: "links", items: [["Audio buses", "https://docs.godotengine.org/en/4.8/tutorials/audio/audio_buses.html", "bussen, effecten en decibels"], ["Freesound", "https://freesound.org/", "gratis geluiden; controleer de licentie van elk geluid"]] },
  ],
});
