/*
 * nl/part4.js: the Dutch version of ../part4.js (lessons 12 to 15). Only the texts people read are translated;
 * code, ids, answers and citations are the same. Check with: node tools/nl-check.js
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 12. interface */
Course.lessons.push({
  id: "ui",
  part: "whole",
  title: "Menu's en interface",
  summary: "Knoppen, balken en tekst die op elk scherm op de juiste plek blijven, en een pauze die echt pauzeert.",
  intro: "Je interface ziet er perfect uit, tot iemand de game op een ander scherm opent. In deze les laat je Godot alles plaatsen, en maak je een pauzemenu dat ook met een controller werkt.",
  goals: ["controls plaatsen met anchors en containers", "een menu maken dat zonder muis werkt", "de game pauzeren, maar het menu niet", "kiezen hoe de game met het venster meegroeit"],
  ideas: ["Maak een titelscherm: naam, start, opties, stoppen. Eerst op papier.", "Maak één `Theme` met je eigen lettertype en kleuren, en stel dat in op de wortel van je interface.", "Bedien je menu met alleen het toetsenbord. En daarna met alleen de muis."],
  blocks: [
    { t: "h", id: "controls", text: "Twee werelden van nodes" },
    { t: "p", text: "Dingen in de game zijn een `Node2D` en hebben een positie. Dingen in de interface zijn een `Control` en hebben een **rechthoek**, die van hun ouder afhangt. Zet de interface in een `CanvasLayer`, zodat de camera hem niet meesleept." },
    { t: "h", id: "anchors", text: "Anchors: waar houd je je vast?" },
    { t: "p", text: "Elke kant van een control zit vast aan een punt van zijn ouder. Dat punt is het **anchor**: 0 is links (of boven), 1 is rechts (of onder). De **offset** is de afstand tot dat punt in pixels [@gdanchors]. Positie = anchor × breedte van de ouder + offset." },
    { t: "lab", id: "lab-anchors", lab: "anchors", title: "Verander het venster", text: "Het vak is een control met een offset van 20 pixels aan de kanten waar het vastzit. Maak het venster breder.", tryThis: ["Maak het rechts vast, en verander de breedte. Wat blijft gelijk?", "Kies nu *Full width*. Welke getallen veranderen nu?", "Welke keuze neem je voor een score rechtsboven? En voor een balk onderaan?"] },
    { t: "p", text: "Je typt die getallen zelden zelf. Kies een preset in de werkbalk boven de 2D-weergave, zoals *Top Right* of *Full Rect*." },
    { t: "h", id: "containers", text: "Containers: niet plaatsen, maar ordenen" },
    { t: "p", text: "Een **container** ordent zijn kinderen zelf. Je kunt ze niet meer met de hand verplaatsen, en dat is precies de bedoeling [@gdcontainers]." },
    { t: "table", head: ["Container", "Doet"], rows: [
      ["`VBoxContainer`, `HBoxContainer`", "onder elkaar, naast elkaar"],
      ["`MarginContainer`", "houdt ruimte vrij langs de randen"],
      ["`CenterContainer`", "zet zijn kind in het midden"],
      ["`GridContainer`", "een rooster, voor een rugzak"],
      ["`PanelContainer`", "een achtergrond die met zijn inhoud meegroeit"],
    ] },
    { t: "p", text: "Je combineert ze. Een menu is vaak: `PanelContainer` → `MarginContainer` → `VBoxContainer` → knoppen. Moet een kind alle ruimte krijgen die over is? Zet er *Expand* voor aan. Is het te klein? Stel *Custom Minimum Size* in." },
    { t: "h", id: "scaling", text: "Eén game, veel schermen" },
    { t: "p", text: "In *Project Settings → Display → Window* kies je de grootte waarvoor je ontwerpt. Kies bij *Stretch → Mode* voor `canvas_items`: alles groeit met het venster mee en tekst blijft scherp. Voor pixelart is er `viewport`, dat het kleine beeld als geheel vergroot [@gdscreens]. Met de standaard, `disabled`, groeit er niets: op een groot scherm zie je dan gewoon meer van het level." },
    { t: "h", id: "pause", text: "Een echte pauze" },
    { t: "p", text: "`get_tree().paused = true` stopt physics, `_process` en invoer voor alle nodes, *ook voor je pauzemenu*. Hoe kom je er dan weer uit? Met de *Process Mode* van het menu: zet die op **Always**. De kinderen volgen [@gdpausing]." },
    { t: "p", text: "Voeg een actie `pause` toe aan de Input Map. Maak een scene met een `CanvasLayer` als wortel (Process Mode: Always), en ergens daarin een knop met de unieke naam `%Continue`:" },
    { t: "code", id: "ex-pause", file: "pause.gd", with: ["%Continue:Button"], run: false, title: "`pause.gd`", code: `extends CanvasLayer

func _ready() -> void:
	hide()
	%Continue.pressed.connect(toggle)

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("pause"):
		toggle()

func toggle() -> void:
	var paused := not get_tree().paused
	get_tree().paused = paused
	visible = paused
	if paused:
		%Continue.grab_focus()`, after: "`_unhandled_input` krijgt alleen wat nog geen knop heeft gebruikt. Daarom past het hier beter dan `Input` in `_process`. `grab_focus` selecteert de knop, zodat pijltjestoetsen en een controller meteen werken [@gdfocus]." },
    { t: "note", kind: "warn", title: "Geen focus, geen controller", text: "Zonder `grab_focus` drukt een speler met een controller op alle knoppen en gebeurt er niets. Doe het elke keer dat je een menu opent." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "predict", id: "pre-anchor", title: "Van 800 naar 1200 breed", code: `extends Control

func _ready() -> void:
	size = Vector2(800, 600)
	var box := Control.new()
	add_child(box)
	box.anchor_left = 1.0
	box.anchor_right = 1.0
	box.offset_left = -120.0
	box.offset_right = -20.0
	print(box.position.x, " ", box.size.x)
	size.x = 1200
	print(box.position.x, " ", box.size.x)`, options: ["680.0 100.0\n680.0 100.0", "680.0 100.0\n1080.0 100.0", "680.0 100.0\n1020.0 150.0", "-120.0 100.0\n-120.0 100.0"], tag: "anchors", explain: "Beide kanten hangen aan de rechterrand: 120 en 20 pixels ervandaan. Het vak beweegt dus met die rand mee en houdt zijn breedte van 100." },
    { t: "quiz", id: "q-ui", questions: [
      { q: "Je sleept een knop in een `VBoxContainer` naar een andere plek, en hij springt terug. Hoe komt dat?", options: ["De knop is vergrendeld", "De container bepaalt de plek", "De anchors kloppen niet"], answer: 1, tag: "container", explain: "Verander in plaats daarvan de volgorde in de boom, de *Separation* of de size flags. Of zet de knop buiten de container." },
      { q: "Je pauzeert de game, en de knop *Continue* reageert niet. Wat ben je vergeten?", options: ["`grab_focus`", "*Process Mode: Always* voor het menu", "Het signaal verbinden"], answer: 1, tag: "pause", explain: "Het menu is ook gepauzeerd. Zonder focus zou je er nog wel met de muis op kunnen klikken." },
      { q: "Een levensbalk moet linksboven blijven, hoe groot het venster ook is. Welke preset?", options: ["*Top Left*", "*Full Rect*", "*Center*"], answer: 0, tag: "anchors", explain: "Alle anchors op 0: altijd even ver van die hoek." },
      { q: "Je score schuift weg als de speler loopt. Wat ontbreekt er?", options: ["Een `CanvasLayer` om de interface", "Een hogere *Z Index*", "Een container"], answer: 0, explain: "Buiten een `CanvasLayer` is het label gewoon een ding in het level dat de camera achter zich laat." },
    ] },
    { t: "exercise", id: "ex-hearts", title: "Een rij hartjes", task: ["Schrijf een script voor een `HBoxContainer` met `show_health(health: int, maximum: int)`. Er staan `maximum` hartjes naast elkaar, en de verloren hartjes zijn bijna doorzichtig.", "Het moet ook werken als het maximum tijdens de game verandert, omhoog of omlaag. Het plaatje van het hart komt uit de Inspector."], hints: ["Een plaatje in de interface is een `TextureRect`.", "Maak alleen hartjes als er te weinig zijn: `while get_child_count() < maximum`.", "`modulate.a` is de dekking. Voor hart `i`: is `i` kleiner dan `health`?"], solution: `extends HBoxContainer

@export var heart: Texture2D

func show_health(health: int, maximum: int) -> void:
	while get_child_count() < maximum:
		var icon := TextureRect.new()
		icon.texture = heart
		add_child(icon)
	for i in get_child_count():
		var icon: TextureRect = get_child(i)
		icon.visible = i < maximum
		icon.modulate.a = 1.0 if i < health else 0.25`, explainSolution: "De functie beschrijft altijd het **complete** beeld bij een aantal levens, wat er eerst ook stond. Ze kan dus niet uit de pas lopen. Een container slaat onzichtbare kinderen over, dus verbergen is genoeg als het maximum daalt." },
    { t: "links", items: [["Size and anchors", "https://docs.godotengine.org/en/4.8/tutorials/ui/size_and_anchors.html", "met tekeningen"], ["Using containers", "https://docs.godotengine.org/en/4.8/tutorials/ui/gui_containers.html", "alle containers in één overzicht"], ["Introduction to GUI skinning", "https://docs.godotengine.org/en/4.8/tutorials/ui/gui_skinning.html", "je eigen uiterlijk, met thema's"]] },
  ],
});

/* ================================================================ 13. resources */
Course.lessons.push({
  id: "resources",
  part: "whole",
  title: "Gegevens los van code",
  summary: "Twintig wapens zonder twintig scripts, en de valkuil waarin alle vijanden hun levens delen.",
  intro: "Zodra je meer dan drie vijanden of items hebt, wil je de getallen uit je scripts hebben. In Godot maak je daar een eigen soort bestand voor, dat je met de Inspector invult.",
  goals: ["je eigen `Resource` maken en invullen", "zeggen wanneer meerdere objecten dezelfde gegevens delen", "op het juiste moment een kopie maken", "inhoud toevoegen zonder aan code te komen"],
  ideas: ["Maak een resource `Dialogue` met een naam, een portret en een array met zinnen.", "Zet je levels in een lijst van resources, met een titel, een scene en een streeftijd.", "Laat een vriend die niet kan programmeren een nieuwe vijand maken, met alleen de Inspector."],
  blocks: [
    { t: "h", id: "own", text: "Je eigen soort bestand" },
    { t: "p", text: "Plaatjes, geluiden en scenes zijn **resources**: gegevens die Godot kan laden en opslaan. Je kunt een eigen soort toevoegen [@gdresources]:" },
    { t: "code", id: "ex-weapon-data", file: "weapon_data.gd", run: false, title: "`weapon_data.gd`", code: `class_name WeaponData
extends Resource

@export var title := "Sword"
@export var damage := 5
@export_range(0.05, 5.0) var cooldown := 0.4
@export var picture: Texture2D` },
    { t: "p", text: "Klik met de rechtermuisknop in het paneel *FileSystem*, kies *Create New → Resource* en zoek `WeaponData`. Sla het op als `axe.tres` en vul de velden in de Inspector in. Eén scene `weapon.tscn` kan dan elk wapen zijn:" },
    { t: "code", id: "ex-weapon", file: "weapon.gd", run: false, title: "`weapon.gd`", code: `extends Node2D

signal hit(damage: int)

@export var data: WeaponData

var wait_left := 0.0

func _process(delta: float) -> void:
	wait_left -= delta

func attack() -> void:
	if wait_left > 0.0:
		return
	wait_left = data.cooldown
	hit.emit(data.damage)`, after: "Een nieuw wapen is nu een nieuw bestand, geen nieuwe code. In de Inspector sleep je `axe.tres` naar het veld *Data*." },
    { t: "h", id: "shared", text: "Iedereen heeft dezelfde" },
    { t: "p", text: "Godot laadt een resource maar één keer. Wie er later om vraagt, krijgt **hetzelfde object** [@gdresources]. Dat spaart geheugen, en het is de oorzaak van een heel verwarrende bug." },
    { t: "predict", id: "pre-shared", title: "Eén zwaard slijpen", code: `extends Node

class Sword extends Resource:
	@export var damage := 5

func _ready() -> void:
	var from_shop := Sword.new()
	var ann := from_shop
	var bob: Sword = from_shop.duplicate()
	ann.damage += 3
	print("shop ", from_shop.damage)
	print("ann ", ann.damage)
	print("bob ", bob.damage)`, options: ["shop 5\nann 8\nbob 5", "shop 8\nann 8\nbob 5", "shop 8\nann 8\nbob 8"], tag: "sharing", explain: "Ann heeft geen eigen zwaard: ze heeft dat in de winkel veranderd. Iedereen die het later krijgt, heeft ook 8 schade. Bob heeft een kopie." },
    { t: "p", text: "De eenvoudigste regel: **wat in het bestand staat, verandert nooit tijdens de game**. Wat wel verandert, zoals het huidige aantal levens, hoort in een variabele van de node:" },
    { t: "table", head: ["In de resource (vast)", "In de node (verandert)"], rows: [
      ["maximaal aantal levens", "levens nu"],
      ["wachttijd van een wapen", "hoelang je nog moet wachten"],
      ["prijs in de winkel", "hoeveel je er hebt"],
    ] },
    { t: "p", text: "Wil je het echt voor één object veranderen? Maak een kopie met `duplicate()`, of zet *Local to Scene* aan in de resource: dan krijgt elke kopie van de scene een eigen exemplaar." },
    { t: "note", kind: "deeper", title: "Een kopie met een gedeelde inhoud", text: "`duplicate()` kopieert getallen en tekst, maar arrays en andere resources erin blijven gedeeld. `duplicate(true)` kopieert ook arrays en dictionaries [@gdresource]." },
    { t: "h", id: "loading", text: "Laden" },
    { t: "table", head: ["Hoe", "Wanneer het wordt geladen", "Gebruik het voor"], rows: [
      ["een veld met `@export`", "samen met de scene", "bijna alles: je ziet het in de Inspector"],
      ["`preload(\"res://…\")`", "samen met het script", "kleine dingen die je altijd nodig hebt"],
      ["`load(path)`", "op die regel", "een pad dat je pas tijdens het spelen weet"],
    ] },
    { t: "p", text: "Een groot level met `load` kan de game even laten haperen. `ResourceLoader.load_threaded_request` laadt op de achtergrond, terwijl jij een laadscherm toont." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-shared", run: true, title: "Alle slijmpjes gaan samen dood", task: "Je raakt één slijmpje, en ze verliezen allemaal levens. Welke regel geeft ze iets gedeelds?", code: `extends Node

class Stats extends Resource:
	@export var health := 10

class Slime extends Node:
	var stats: Stats

func _ready() -> void:
	var file := Stats.new()
	var slimes: Array[Slime] = [Slime.new(), Slime.new()]
	for slime in slimes:
		slime.stats = file
		add_child(slime)
	slimes[0].stats.health -= 4
	print(slimes[0].stats.health, " ", slimes[1].stats.health)`, line: 13, tag: "sharing", explain: "Beide slijmpjes krijgen hetzelfde object. Een kopie lost het op. Nog beter: houd `health` in het slijmpje zelf, en alleen het maximum in de resource.", fixed: `		slime.stats = file.duplicate()` },
    { t: "quiz", id: "q-resources", questions: [
      { q: "Je wilt 30 soorten vijanden die alleen in getallen en plaatjes verschillen. Wat maak je?", options: ["30 scripts", "30 scenes met een kopie van het script", "Eén scene en 30 resource-bestanden"], answer: 2, explain: "Eén plek voor het gedrag, 30 kleine bestanden voor de verschillen. Een bug repareer je één keer." },
      { q: "Welke waarde hoort **niet** in `EnemyData`?", options: ["Loopsnelheid", "Huidig aantal levens", "Het plaatje"], answer: 1, tag: "sharing", explain: "Die verandert tijdens het spelen, en is voor elke vijand anders." },
      { q: "Veranderingen in een resource blijven tot je afsluit, zelfs als je het level opnieuw start. Hoe komt dat?", options: ["Het bestand is overschreven", "De resource blijft in het geheugen zolang iets hem gebruikt, en wordt niet opnieuw geladen", "`reload_current_scene` werkt niet"], answer: 1, tag: "sharing", explain: "Het nieuwe level krijgt hetzelfde, veranderde object. Nog een reden om gegevens uit een bestand nooit te veranderen." },
    ] },
    { t: "exercise", id: "ex-upgrade", title: "Een upgrade voor één wapen", file: "weapon.gd", task: ["Breid `weapon.gd` uit met `upgrade()`: dit wapen krijgt 2 extra schade. Andere wapens met dezelfde `data` mogen er niets van merken, en de resource uit het bestand moet blijven zoals hij was.", "Twee keer upgraden geeft 4 extra. De wachttijd blijft werken als voorheen."], hints: ["Er zijn twee manieren: een kopie van `data`, of een variabele `bonus` in het wapen.", "Met een kopie: wanneer maak je die? Bij elke `upgrade` mag, maar één keer is genoeg.", "Welke van de twee kun je later makkelijker in een bestand opslaan?"], solution: `extends Node2D

signal hit(damage: int)

const UPGRADE := 2

@export var data: WeaponData

var bonus := 0
var wait_left := 0.0

func _process(delta: float) -> void:
	wait_left -= delta

func upgrade() -> void:
	bonus += UPGRADE

func attack() -> void:
	if wait_left > 0.0:
		return
	wait_left = data.cooldown
	hit.emit(data.damage + bonus)`, explainSolution: "Zonder kopie blijft de regel simpel: het bestand staat vast, het wapen onthoudt wat er anders aan is. In een savebestand schrijf je dan maar één getal: `bonus`." },
    { t: "links", items: [["Resources", "https://docs.godotengine.org/en/4.8/tutorials/scripting/resources.html", "meer over je eigen resources"], ["Exported properties", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/gdscript_exports.html", "schuiven, lijsten en groepen in de Inspector"]] },
  ],
});

/* ================================================================ 14. scenes */
Course.lessons.push({
  id: "scenes",
  part: "whole",
  title: "Van één level naar een hele game",
  summary: "Wissel tussen titel, levels en einde, en bewaar de score die anders verdwijnt.",
  intro: "Je hebt een level. Een game heeft ook een begin, een einde, en iets wat onthoudt waar je bent. Met één klein script dat altijd blijft, komen alle stukken bij elkaar.",
  goals: ["op een veilig moment van scene wisselen", "zeggen wat verdwijnt en wat blijft", "een autoload maken voor wat bij de hele game hoort", "die autoload klein houden"],
  ideas: ["Laat het beeld tussen twee levels zwart worden: een `ColorRect` in een autoload-scene, en een tween.", "Bewaar de tijd per level, en toon die op het laatste scherm.", "Maak een levelkeuzescherm met een knop per level."],
  blocks: [
    { t: "h", id: "change", text: "Naar een andere scene" },
    { t: "p", text: "`get_tree().change_scene_to_file(\"res://level_2.tscn\")` gooit de hele huidige scene weg en zet de nieuwe ervoor in de plaats. `reload_current_scene()` start dezelfde opnieuw [@gdscenetree]." },
    { t: "p", text: "De oude scene verlaat de boom **meteen**; de nieuwe verschijnt aan het eind van het frame. In de regels erna geeft `get_tree()` niets. Maak het dus het laatste wat je in een functie doet." },
    { t: "note", kind: "warn", title: "Niet vanuit een botsing", text: "Een finish is een `Area2D`, dus je roept het aan vanuit `body_entered`. Midden in de physics kan Godot de speler niet weggooien: *Removing a CollisionObject node during a physics callback is not allowed*. Zet er `call_deferred` bij, net als in les 8: `get_tree().change_scene_to_file.call_deferred(path)`." },
    { t: "h", id: "autoload", text: "Iets wat blijft" },
    { t: "p", text: "Alles in de oude scene is weg, ook de score. Wat bij de hele game hoort, gaat in een **autoload**: een script of scene die Godot bij het begin laadt en nooit verwijdert [@gdautoload]. Voeg `game.gd` toe in *Project Settings → Globals → Autoload*, met de naam `Game`. Vanaf dan kan elk script `Game` gebruiken." },
    { t: "figure", fig: "autoload", caption: "De autoload staat naast de huidige scene, niet erin. Als je wisselt, wordt alleen de rechterkant vervangen." },
    { t: "code", id: "ex-game", file: "game.gd", run: false, title: "`game.gd`, de autoload", code: `extends Node

const LEVELS: Array[String] = ["res://level_1.tscn", "res://level_2.tscn"]
const ENDING := "res://the_end.tscn"

var level := 0
var score := 0

func start() -> void:
	level = 0
	score = 0
	go_to(LEVELS[level])

func next_level() -> void:
	level += 1
	if level < LEVELS.size():
		go_to(LEVELS[level])
	else:
		go_to(ENDING)

func restart_level() -> void:
	get_tree().reload_current_scene.call_deferred()

func go_to(path: String) -> void:
	get_tree().change_scene_to_file.call_deferred(path)`, after: "De startknop van je titelscherm roept `Game.start()` aan. Er is één lijst met alle levels, dus level 3 voeg je op één plek toe." },
    { t: "p", text: "Het level wordt kleiner. Het houdt geen score meer bij: het geeft alleen door wat er gebeurt. Maak van de finish een `Area2D`:" },
    { t: "code", id: "ex-level", file: "level.gd", run: false, title: "`level.gd`", code: `extends Node2D

func _ready() -> void:
	for coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)
	$Player.died.connect(Game.restart_level)
	$Goal.body_entered.connect(_on_goal_entered)
	$HUD.show_score(Game.score)

func _on_coin_collected(value: int) -> void:
	Game.score += value
	$HUD.show_score(Game.score)

func _on_goal_entered(body: Node2D) -> void:
	if body is Player:
		Game.next_level()` },
    { t: "h", id: "small", text: "Niet alles globaal" },
    { t: "p", text: "Een autoload is verleidelijk: iedereen kan overal bij. Dat is ook het gevaar. Als twintig scripts `Game.player_health` kunnen veranderen, kom je er nooit achter welk het deed. Een goede test: moet het nog bestaan als er **helemaal geen level** is? De score, de instellingen, de muziek: ja. De speler, de vijanden, een deur: nee." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-scenes", questions: [
      { q: "Welke waarde staat na `reload_current_scene` weer op zijn beginwaarde?", options: ["`Game.score`", "De positie van de speler", "Allebei"], answer: 1, tag: "survives", explain: "De speler wordt samen met de scene opnieuw gemaakt. De autoload zit er niet in, dus daar gebeurt niets mee." },
      { q: "Welke van deze hoort in een autoload?", options: ["De achtergrondmuziek die tussen levels doorspeelt", "De levens van een vijand", "De camera van het level"], answer: 0, tag: "survives", explain: "In het level zou de muziek bij elke wisseling opnieuw beginnen." },
      { q: "`change_scene_to_file(...)` en daarna `get_tree().paused = false`. Wat gaat er mis?", options: ["Niets", "Deze node staat niet meer in de boom, dus `get_tree()` geeft `null`", "De nieuwe scene is gepauzeerd"], answer: 1, tag: "scene-order", explain: "Draai de regels om: eerst de pauze beëindigen, dan van scene wisselen. Vergeet het niet: de pauze hoort bij de boom en blijft in de nieuwe scene aan staan." },
      { q: "Hoe merkt het level dat de speler dood is?", options: ["Het level controleert elk frame `health`", "De speler zendt `died` uit en het level is daarmee verbonden", "De speler roept `get_parent().restart()` aan"], answer: 1, tag: "coupling", explain: "Naar boven een signaal, zoals in les 3. De scene van de speler werkt dan ook in een level dat iets anders doet." },
    ] },
    { t: "exercise", id: "ex-fair", file: "game.gd", title: "Geen gratis munten", task: ["Er zit een lek in onze game: pak munten op, ga expres dood, en pak ze nog een keer. Het level begint opnieuw, maar de score blijft.", "Pas `game.gd` aan, zodat je na doodgaan de score hebt waarmee je het level **binnenkwam**."], hints: ["Wat moet je onthouden, en wanneer?", "Er zijn twee momenten waarop je een level voor het eerst binnenkomt: in `start` en in `next_level`.", "`restart_level` zet de onthouden score terug, voordat de scene opnieuw laadt."], solution: `extends Node

const LEVELS: Array[String] = ["res://level_1.tscn", "res://level_2.tscn"]
const ENDING := "res://the_end.tscn"

var level := 0
var score := 0
var score_at_entry := 0

func start() -> void:
	level = 0
	score = 0
	enter_level()

func next_level() -> void:
	level += 1
	if level < LEVELS.size():
		enter_level()
	else:
		go_to(ENDING)

func enter_level() -> void:
	score_at_entry = score
	go_to(LEVELS[level])

func restart_level() -> void:
	score = score_at_entry
	get_tree().reload_current_scene.call_deferred()

func go_to(path: String) -> void:
	get_tree().change_scene_to_file.call_deferred(path)`, explainSolution: "Omdat elke levelwissel door één functie gaat, is er één plek om de score te onthouden. Dat is ook een goed moment om op te slaan, zoals je in de volgende les ziet." },
    { t: "links", items: [["Singletons (Autoload)", "https://docs.godotengine.org/en/4.8/tutorials/scripting/singletons_autoload.html", "met een voorbeeld van scenes wisselen"], ["Autoloads versus regular nodes", "https://docs.godotengine.org/en/4.8/tutorials/best_practices/autoloads_versus_regular_nodes.html", "wanneer je beter af bent zonder"]] },
  ],
});

/* ================================================================ 15. saving */
Course.lessons.push({
  id: "saving",
  part: "whole",
  title: "Opslaan dat nooit stukgaat",
  summary: "Voortgang en instellingen in een bestand, en wat je doet als dat bestand ontbreekt, oud is of beschadigd.",
  intro: "Een savebestand kwijtraken is zo'n beetje het ergste wat je een speler kunt aandoen. Het schrijven kost vier regels. De rest van deze les gaat over de dag dat er iets mis mee is.",
  goals: ["een bestand schrijven en lezen in `user://`", "weten wat JSON met je getallen doet", "controleren wat je leest voordat je het gebruikt", "instellingen en voortgang apart houden"],
  ideas: ["Maak drie saveplekken, met de datum en het level op de knop.", "Schrijf een kleine back-up: kopieer het oude bestand voordat je een nieuw schrijft.", "Beschadig je eigen savebestand op vijf manieren met een teksteditor. Start de game altijd?"],
  blocks: [
    { t: "h", id: "where", text: "Waarheen?" },
    { t: "p", text: "`res://` is je project. In een geëxporteerde game kun je daar niet schrijven. `user://` is een map voor jouw game op de computer van de speler, en Godot zorgt dat die bestaat [@gdpaths]. In de editor brengt *Project → Open User Data Folder* je erheen. In een browser wordt `user://` door de browser zelf bewaard, dus het is weg als de speler zijn gegevens wist." },
    { t: "h", id: "json", text: "JSON" },
    { t: "p", text: "JSON is tekst die je zelf kunt lezen. Het kent tekst, getallen, waar, onwaar, null, lijsten en dictionaries, en verder niets [@gdsaving]." },
    { t: "predict", id: "pre-json", title: "Heen en weer terug", code: `extends Node

func _ready() -> void:
	var data := {"level": 3, "place": Vector2(10, 20)}
	var text := JSON.stringify(data)
	var back: Dictionary = JSON.parse_string(text)
	print(back["level"])
	print(back["level"] is int)
	print(back["place"] is Vector2)`, options: ["3\ntrue\ntrue", "3.0\nfalse\ntrue", "3.0\nfalse\nfalse", "3\ntrue\nfalse"], tag: "json", explain: "JSON heeft maar één soort getal, dus 3 komt terug als de `float` 3.0. En vectoren kent het niet: `place` is tekst geworden. Reken om met `int(...)`, en sla x en y apart op." },
    { t: "h", id: "write", text: "Schrijven en lezen" },
    { t: "p", text: "Voeg dit toe aan `game.gd`. Het versienummer lijkt nu nutteloos, maar bij je eerste update ben je er blij mee:" },
    { t: "code", id: "ex-game", file: "game.gd", run: false, title: "`game.gd`, met opslaan", code: `extends Node

const LEVELS: Array[String] = ["res://level_1.tscn", "res://level_2.tscn"]
const ENDING := "res://the_end.tscn"
const SAVE_PATH := "user://save.json"

var level := 0
var score := 0
var score_at_entry := 0

func start() -> void:
	level = 0
	score = 0
	enter_level()

func next_level() -> void:
	level += 1
	if level < LEVELS.size():
		enter_level()
	else:
		go_to(ENDING)

func enter_level() -> void:
	score_at_entry = score
	save_game()
	go_to(LEVELS[level])

func restart_level() -> void:
	score = score_at_entry
	get_tree().reload_current_scene.call_deferred()

func go_to(path: String) -> void:
	get_tree().change_scene_to_file.call_deferred(path)

func save_game() -> void:
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		push_warning("Saving failed: ", error_string(FileAccess.get_open_error()))
		return
	file.store_string(JSON.stringify({"version": 1, "level": level, "score": score}))

func load_game() -> bool:
	if not FileAccess.file_exists(SAVE_PATH):
		return false
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(SAVE_PATH)) != OK:
		return false
	if json.data is not Dictionary:
		return false
	var data: Dictionary = json.data
	if data.get("level") is not float or data.get("score") is not float:
		return false
	level = clampi(int(data["level"]), 0, LEVELS.size() - 1)
	score = maxi(int(data["score"]), 0)
	return true`, after: "Het titelscherm roept `load_game()` aan. Is het antwoord `false`? Verberg dan de knop *Continue*. Is het laden gelukt, dan roept *Continue* `Game.enter_level()` aan. Het bestand sluit vanzelf als de functie eindigt." },
    { t: "h", id: "distrust", text: "Vertrouw niets wat je leest" },
    { t: "p", text: "Waarom zo voorzichtig? Een savebestand kan ontbreken (een nieuwe speler), half geschreven zijn (de stroom viel uit), van een oudere versie zijn, of door een nieuwsgierige speler zijn veranderd. In al die gevallen moet de game gewoon starten. Let op de volgorde: eerst **alles** controleren, en dan pas `level` en `score` veranderen. Zo blijf je nooit zitten met een half geladen game." },
    { t: "note", kind: "warn", title: "Laad nooit de .tres van een vreemde", text: "Het lijkt handig om voortgang als resource op te slaan met `ResourceSaver`. Maar een `.tres`-bestand kan een script bevatten, en dat draait zodra je het laadt. Wie een \"uitgespeelde game\" van internet haalt, zou dan het programma van een vreemde draaien. JSON kan alleen gegevens bevatten." },
    { t: "h", id: "settings", text: "Instellingen" },
    { t: "p", text: "Volume en toetsen horen niet bij de voortgang: een speler die opnieuw begint, wil ze houden. `ConfigFile` is ervoor gemaakt [@gdconfig]:" },
    { t: "code", id: "ex-config", title: "Instellingen met standaardwaarden", code: `extends Node

func _ready() -> void:
	var config := ConfigFile.new()
	config.set_value("sound", "music", 0.8)
	config.save("user://settings.cfg")

	var again := ConfigFile.new()
	again.load("user://settings.cfg")
	print(again.get_value("sound", "music", 1.0))
	print(again.get_value("sound", "effects", 1.0))
	print(FileAccess.get_file_as_string("user://settings.cfg"))`, after: "Het laatste argument van `get_value` is de standaardwaarde. Daardoor zijn een ontbrekend bestand en een nieuwe instelling in versie 2 allebei onschuldig." },
    { t: "h", id: "when", text: "Wanneer?" },
    { t: "p", text: "Op rustige momenten: bij het binnenkomen van een level, een checkpoint, het sluiten van de opties. Niet in elk frame. En laat de speler zien dat het gebeurt: mensen durven een game die niets zegt niet af te sluiten." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-saving", questions: [
      { q: "Het werkt in de editor, maar in de geëxporteerde game mislukt het opslaan. Wat heb je waarschijnlijk geschreven?", options: ["`user://save.json`", "`res://save.json`", "`save.json` in JSON"], answer: 1, tag: "user-path", explain: "In de editor is `res://` een gewone map. In de geëxporteerde game is hij ingepakt, en kun je er niet in schrijven." },
      { q: "`match data[\"level\"]` met de tak `3:` ... Na het laden is `data[\"level\"]` 3.0. Wat is de netste oplossing?", options: ["Bij het laden omzetten naar `int`", "Overal met 3.0 vergelijken", "Het level als tekst opslaan"], answer: 0, tag: "json", explain: "Herstel het bij de grens, één keer. In de rest van de game is `level` dan een `int`, zoals het hoort." },
      { q: "In versie 2 van je game is er een nieuw veld `lives`. Wat gebeurt er met oude savebestanden?", options: ["Die zijn onbruikbaar geworden", "`data.get(\"lives\", 3)` geeft ze een verstandige beginwaarde", "Godot voegt het veld toe"], answer: 1, tag: "trust", explain: "Met een standaardwaarde en een versienummer laat je oude bestanden meegroeien." },
      { q: "Waar hoort de instelling \"screen shake uit\"?", options: ["In het savebestand van het level", "In een apart bestand voor instellingen", "In een constante"], answer: 1, explain: "Ze hoort bij de speler, niet bij één keer spelen." },
    ] },
    { t: "exercise", id: "ex-scores", title: "Topscores", task: ["Schrijf een script met `add_score(player_name: String, points: int)` en `load_scores()`. In `scores` staat altijd de top 5, met de hoogste eerst, en die wordt opgeslagen in `user://scores.json`.", "Een ontbrekend of beschadigd bestand geeft een lege lijst. Is er maar één regel beschadigd? Sla die dan over en houd de rest. En `points` is altijd een `int`."], hints: ["`sort_custom` krijgt een functie die zegt of `a` vóór `b` komt.", "`slice(0, 5)` houdt de eerste vijf, ook als het er minder zijn.", "Controleer elk item: is het een `Dictionary`, is de naam een `String`, zijn de punten een `float`?"], solution: `extends Node

const PATH := "user://scores.json"
const MAXIMUM := 5

var scores: Array[Dictionary] = []

func add_score(player_name: String, points: int) -> void:
	scores.append({"name": player_name, "points": points})
	scores.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a["points"] > b["points"])
	scores = scores.slice(0, MAXIMUM)
	var file := FileAccess.open(PATH, FileAccess.WRITE)
	if file:
		file.store_string(JSON.stringify(scores))

func load_scores() -> void:
	scores.clear()
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(PATH)) != OK:
		return
	if json.data is not Array:
		return
	for entry: Variant in json.data:
		if entry is Dictionary and entry.get("name") is String and entry.get("points") is float:
			scores.append({"name": entry["name"], "points": int(entry["points"])})`, explainSolution: "`get` geeft `null` voor een ontbrekend veld, en `null` is geen `String` en geen `float`. Eén controle vangt dus zowel \"ontbreekt\" als \"van de verkeerde soort\"." },
    { t: "links", items: [["Saving games", "https://docs.godotengine.org/en/4.8/tutorials/io/saving_games.html", "hoe je een heel level vol objecten opslaat"], ["File paths in Godot projects", "https://docs.godotengine.org/en/4.8/tutorials/io/data_paths.html", "waar user:// op elk systeem staat"]] },
  ],
});
