/*
 * nl/part5.js: the Dutch version of ../part5.js (lessons 16 to 19). Only the texts people read are translated;
 * code, ids, answers and citations are the same. Check with: node tools/nl-check.js
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 16. 3D */
Course.lessons.push({
  id: "threed",
  part: "further",
  title: "De stap naar 3D",
  summary: "Bijna alles wat je kent werkt nog. Wat anders is: omhoog is omhoog, afstanden zijn in meters, en licht doet ertoe.",
  intro: "Nodes, scenes, signalen en toestanden zijn in 3D hetzelfde. In deze les leer je de paar dingen die anders zijn, en bouw je een personage dat loopt en rondkijkt.",
  goals: ["de drie assen noemen, en zeggen welke kant vooruit is", "een kleine 3D-scene maken met licht en een camera", "bewegen in de richting waarin iemand kijkt", "zeggen wanneer 2D de betere keuze is"],
  ideas: ["Bouw je eigen straat van blokken, met de juiste maten in meters.", "Maak de munt van les 3 na in 3D. Hoeveel regels moet je veranderen?", "Zet de camera op een `SpringArm3D`, zodat hij niet door muren gaat."],
  blocks: [
    { t: "h", id: "axes", text: "Drie assen" },
    { t: "figure", fig: "axes3d", caption: "In 3D wijst y **omhoog**. Vooruit is **negatieve z**. Eén eenheid is één meter [@gd3d]." },
    { t: "table", head: ["2D", "3D", "Let op het verschil"], rows: [
      ["`Node2D`", "`Node3D`", "`position` is een `Vector3`"],
      ["`Sprite2D`", "`MeshInstance3D`", "een vorm met een materiaal"],
      ["`CharacterBody2D`", "`CharacterBody3D`", "de zwaartekracht is 9,8, en springen is nu **positieve** y"],
      ["`Camera2D`", "`Camera3D`", "zonder camera zie je niets"],
      ["", "`DirectionalLight3D`", "de zon: zonder licht is alles donker"],
      ["", "`WorldEnvironment`", "de lucht en het licht dat overal vandaan komt"],
    ] },
    { t: "h", id: "scene", text: "Een eerste scene" },
    { t: "olist", items: ["Maak een scene met een `Node3D` als wortel.", "Klik op de knop met de drie puntjes boven de 3D-weergave (*Edit Sun and Environment settings*), en kies *Add Sun to Scene* en *Add Environment to Scene*.", "Vloer: een `StaticBody3D` met een `CollisionShape3D` (een `BoxShape3D` van 20 × 1 × 20) en een `MeshInstance3D` met een `BoxMesh` van dezelfde grootte.", "Speler: een `CharacterBody3D` met een `CollisionShape3D` (een `CapsuleShape3D`), en een `Camera3D` op ooghoogte."] },
    { t: "p", text: "Echte modellen komen uit Blender of een gratis verzameling. Godot importeert glTF-bestanden (`.glb`) rechtstreeks." },
    { t: "h", id: "forward", text: "Vooruit hangt af van wie je het vraagt" },
    { t: "p", text: "In 2D was rechts altijd rechts. In 3D draait het personage, en *vooruit* moet **zijn** vooruit zijn. Elke node heeft een `basis`: drie pijlen die zeggen waar zijn eigen rechts, omhoog en achteruit heen wijzen [@gdtransforms]. `basis * vector` maakt van een richting \"zoals ik het zie\" een richting in de wereld." },
    { t: "predict", id: "pre-basis", title: "Een kwartslag naar links", code: `extends Node3D

func _ready() -> void:
	print(-basis.z.round())
	rotate_y(deg_to_rad(90))
	print(-basis.z.round())
	print((basis * Vector3(1, 0, 0)).round())`, options: ["(0.0, 0.0, -1.0)\n(-1.0, 0.0, 0.0)\n(0.0, 0.0, -1.0)", "(0.0, 0.0, 1.0)\n(1.0, 0.0, 0.0)\n(1.0, 0.0, 0.0)", "(0.0, 0.0, -1.0)\n(1.0, 0.0, 0.0)\n(0.0, 0.0, 1.0)"], tag: "forward", explain: "Van bovenaf gezien draait een positieve hoek om y naar links. Vooruit was dus -z en wordt -x. En zijn eigen rechts is nu waar eerst vooruit was: -z." },
    { t: "h", id: "player", text: "Lopen en kijken" },
    { t: "p", text: "Voeg de acties `move_forward` en `move_back` toe. Links en rechts draaien doet het hele lichaam; omhoog en omlaag kijken alleen de camera:" },
    { t: "code", id: "ex-player3d", file: "player_3d.gd", with: ["Camera3D:Camera3D"], run: false, title: "`player_3d.gd`", code: `extends CharacterBody3D

const LOOK_LIMIT := deg_to_rad(80)

@export var speed := 5.0
@export var jump_speed := 5.0
@export var look_speed := 0.003

var gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")

func _ready() -> void:
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		rotate_y(-event.screen_relative.x * look_speed)
		var tilt: float = $Camera3D.rotation.x - event.screen_relative.y * look_speed
		$Camera3D.rotation.x = clampf(tilt, -LOOK_LIMIT, LOOK_LIMIT)

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= gravity * delta
	elif Input.is_action_just_pressed("jump"):
		velocity.y = jump_speed

	var input := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var direction := basis * Vector3(input.x, 0, input.y)
	velocity.x = direction.x * speed
	velocity.z = direction.z * speed
	move_and_slide()`, after: "Vergelijk het met `player.gd` uit les 2: dezelfde stappen in dezelfde volgorde. Nieuw zijn de gevangen muis (die verdwijnt en kan het venster niet uit), en `clampf`, zodat je niet achterover kunt kantelen. Zet `mouse_mode` in je pauzemenu terug op `MOUSE_MODE_VISIBLE`, anders kan niemand ergens op klikken." },
    { t: "note", kind: "tip", title: "Geen delta voor de muis", text: "`screen_relative` is de afstand die de muis **al** heeft bewogen. Dat is geen snelheid, dus vermenigvuldig het niet met `delta`. Bij een stick van een controller moet dat wel." },
    { t: "h", id: "rotation", text: "Draaien zonder hoofdpijn" },
    { t: "p", text: "Draaiingen om meerdere assen beïnvloeden elkaar: eerst kantelen en dan draaien is niet hetzelfde als andersom. Voorkom gedoe door elke as een eigen node te geven, zoals hierboven: het lichaam voor links en rechts, de camera voor omhoog en omlaag. Voor al het andere zijn er `look_at` en `Basis.slerp`. Tel liever niet zelf bij alle drie de hoeken van `rotation` iets op [@gdtransforms]." },
    { t: "h", id: "choice", text: "2D of 3D?" },
    { t: "p", text: "3D is niet \"het echte werk\", en 2D is niet \"voor beginners\". Een 3D-game vraagt meer: modellen, licht, een camera die nooit vastloopt. Wil je je eerste game afmaken? Maak hem klein, en kies 2D, tenzij je idee de diepte echt nodig heeft." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-forward", run: true, title: "Altijd naar het noorden", task: "Het personage draait, maar `W` loopt altijd in dezelfde richting van de wereld. Welke regel vergeet waar hij naar kijkt?", code: `extends Node3D

func walk(input: Vector2) -> Vector3:
	return Vector3(input.x, 0, input.y)

func _ready() -> void:
	rotate_y(deg_to_rad(90))
	print(walk(Vector2(0, -1)).round())`, line: 4, tag: "forward", explain: "Dit is een richting in de wereld. Vermenigvuldig met je eigen `basis` en het wordt een richting zoals het personage die ziet.", fixed: `	return basis * Vector3(input.x, 0, input.y)` },
    { t: "quiz", id: "q-threed", questions: [
      { q: "Je eerste 3D-scene blijft grijs en leeg als je op F6 drukt. Wat controleer je eerst?", options: ["Of er een `Camera3D` is die ergens naar kijkt", "Of de mesh een botsvorm heeft", "De zwaartekracht"], answer: 0, explain: "In de editor kijk je door de camera van de editor. De game heeft een eigen camera nodig." },
      { q: "Je speler springt met `velocity.y = -5` en blijft aan de vloer plakken. Hoe komt dat?", options: ["In 3D is omhoog positief", "5 is te weinig", "Er is geen zwaartekracht"], answer: 0, tag: "y-down", explain: "Precies andersom dan in 2D." },
      { q: "Je maakt een deur van 200 × 300 eenheden. Wat zie je?", options: ["Een gewone deur", "Een reusachtige muur", "Niets"], answer: 1, explain: "Eén eenheid is een meter. Een deur is ongeveer 0,9 × 2,1. Met de verkeerde schaal voelen ook zwaartekracht en licht verkeerd." },
    ] },
    { t: "exercise", id: "ex-third", title: "Loop waar de camera kijkt", task: ["In een game waarin je je personage van achteren ziet, betekent *vooruit*: weg van de camera. Schrijf een script voor een `CharacterBody3D` met een veld `camera: Camera3D`.", "Vooruit loopt van de camera weg, met 5 meter per seconde, ook als de camera steil omlaag kijkt. Het personage draait naar waar het loopt, en houdt die richting als het stopt. Zwaartekracht en springen zijn niet nodig."], hints: ["Met `camera.global_basis * …` krijg je ook de kanteling: vooruit gaat dan deels de grond in, en je loopt langzamer.", "Je hebt alleen de draaiing om y nodig: `camera.global_rotation.y`.", "`Vector3(…).rotated(Vector3.UP, angle)`, en `look_at(global_position + direction)` om te draaien."], solution: `extends CharacterBody3D

@export var speed := 5.0
@export var camera: Camera3D

func _physics_process(_delta: float) -> void:
	var input := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var direction := Vector3(input.x, 0, input.y).rotated(Vector3.UP, camera.global_rotation.y)
	velocity.x = direction.x * speed
	velocity.z = direction.z * speed
	move_and_slide()
	if direction.length() > 0.01:
		look_at(global_position + direction)`, explainSolution: "`look_at` kan niets met een punt precies op zijn eigen positie. De `if` voorkomt dat, en zorgt er ook voor dat het personage zijn richting houdt als het stopt. Vloeiender draaien? Gebruik `rotate_toward` voor `rotation.y`, zoals bij de geschutstoren van les 5." },
    { t: "links", items: [["Introduction to 3D", "https://docs.godotengine.org/en/4.8/tutorials/3d/introduction_to_3d.html", "de 3D-editor, met plaatjes"], ["Your first 3D game", "https://docs.godotengine.org/en/4.8/getting_started/first_3d_game/index.html", "een complete kleine game, stap voor stap"]] },
  ],
});

/* ================================================================ 17. shaders */
Course.lessons.push({
  id: "shaders",
  part: "further",
  title: "Shaders: een programma voor elke pixel",
  summary: "Witte flitsen, wapperende vlaggen en grijze schermen, met een paar regels die op de grafische kaart draaien.",
  intro: "Een shader is een klein programma dat de kleur van elke pixel bepaalt. Het lijkt magie, maar het komt altijd neer op één vraag: *welke kleur ben ik, hier?*",
  goals: ["een eenvoudige 2D-shader lezen", "met `UV` weten waar je bent", "vanuit GDScript een waarde instellen, voor één object", "de meest gemaakte fouten vinden"],
  ideas: ["Maak een levensbalk in de vorm van een ring, met `atan` en `step`.", "Laat water bewegen: verschuif de `UV` met een sinus van `TIME`.", "Neem een shader van [Godot Shaders](https://godotshaders.com/) en leg jezelf elke regel ervan uit."],
  blocks: [
    { t: "h", id: "idea", text: "Iedereen tegelijk" },
    { t: "p", text: "In GDScript loop *jij* de pixels één voor één langs. In een shader schrijf je wat **één** pixel doet, en de grafische kaart voert dat voor allemaal tegelijk uit. Een pixel weet dus niet wat zijn buurman doet, en onthoudt niets van het vorige frame." },
    { t: "p", text: "Kies *New ShaderMaterial* bij *Material* van een sprite, en daarin een nieuwe shader. De eenvoudigste [@gdshader2d]:" },
    { t: "code", id: "ex-first", lang: "gdshader", run: false, title: "Alles oranje", code: `shader_type canvas_item;

void fragment() {
	COLOR = vec4(1.0, 0.5, 0.0, 1.0);
}`, after: "`canvas_item` betekent: voor 2D. `fragment` draait voor elke pixel. Een `vec4` is vier getallen: rood, groen, blauw en dekking, van 0 tot 1. Anders dan in GDScript zijn er puntkomma's en accolades, en schrijf je altijd `1.0` voor een `float`." },
    { t: "h", id: "uv", text: "UV: waar ben ik?" },
    { t: "p", text: "`UV` is de plek binnen het plaatje: `(0, 0)` linksboven, `(1, 1)` rechtsonder. Bereken er een kleur uit, en je tekent met wiskunde." },
    { t: "lab", id: "lab-pixels", lab: "pixels", title: "Welke kleur ben ik?", text: "Elk vierkantje is één pixel. Ze voeren allemaal dezelfde regel uit.", tryThis: ["Begin met *UV als kleur*. Waarom is rechtsboven rood en linksonder groen?", "Vergelijk *step* en *smoothstep*, en verschuif de waarde.", "Maak de cirkel groter. Welk deel van de regel doet dat?"] },
    { t: "table", head: ["Functie", "Doet"], rows: [
      ["`step(a, x)`", "0 als x kleiner is dan a, anders 1: een harde rand"],
      ["`smoothstep(a, b, x)`", "van 0 naar 1 tussen a en b: een zachte rand"],
      ["`mix(a, b, t)`", "een mengsel; in GDScript heet dat `lerp`"],
      ["`distance(p, q)`", "de afstand tussen twee punten: cirkels"],
      ["`texture(TEXTURE, UV)`", "de kleur van het plaatje op die plek"],
    ] },
    { t: "h", id: "uniform", text: "Een knop aan de buitenkant" },
    { t: "p", text: "Een `uniform` is een waarde die je van buitenaf instelt, in de Inspector of in code. Met deze flitst een vijand wit als hij geraakt wordt:" },
    { t: "code", id: "ex-flash", lang: "gdshader", file: "flash.gdshader", run: false, title: "`flash.gdshader`", code: `shader_type canvas_item;

instance uniform float flash : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	COLOR.rgb = mix(COLOR.rgb, vec3(1.0), flash);
}`, after: "In `COLOR` zit al de kleur van het plaatje. We veranderen alleen `rgb`, dus de doorzichtige rand blijft doorzichtig. `vec3(1.0)` is wit." },
    { t: "code", id: "ex-flash-gd", run: false, title: "Flitsen vanuit GDScript", code: `extends Sprite2D

func flash() -> void:
	var tween := create_tween()
	tween.tween_method(set_flash, 1.0, 0.0, 0.2)

func set_flash(amount: float) -> void:
	set_instance_shader_parameter("flash", amount)`, after: "`tween_method` roept een functie aan met een waarde die in 0,2 seconde van 1 naar 0 gaat." },
    { t: "note", kind: "warn", title: "Alle vijanden flitsen", text: "Een materiaal is een resource, en wordt dus gedeeld (les 13). Een gewone `uniform` verandert voor iedereen die het materiaal gebruikt. Met `instance uniform` heeft elke node een eigen waarde, en kunnen ze nog steeds met één materiaal worden getekend [@gdshaderlang]." },
    { t: "h", id: "time", text: "Beweging met TIME" },
    { t: "code", id: "ex-wave", lang: "gdshader", run: false, title: "Een wapperende vlag", code: `shader_type canvas_item;

uniform float strength = 0.03;

void fragment() {
	vec2 place = UV;
	place.y += sin(UV.x * 10.0 + TIME * 4.0) * strength * UV.x;
	COLOR = texture(TEXTURE, place);
}`, after: "We verplaatsen de pixel niet, we zoeken de kleur **ergens anders** op. `* UV.x` maakt de golf links klein, waar de vlag aan de mast hangt. `TIME` is in seconden." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-int", kind: "error", lang: "gdshader", title: "Godot weigert deze shader", task: "Het plaatje moet naar rechts toe doorzichtiger worden. Welke regel is fout?", code: `shader_type canvas_item;

void fragment() {
	float visible_part = 1 - UV.x;
	COLOR.a *= visible_part;
}`, line: 4, tag: "shader-float", explain: "`1` is een heel getal en `UV.x` is een `float`, en een shader mengt die nooit vanzelf. Schrijf `1.0`. Dit is het eerste wat je controleert als een shader een fout geeft.", fixed: `	float visible_part = 1.0 - UV.x;` },
    { t: "quiz", id: "q-shaders", questions: [
      { q: "Wat tekent `COLOR = vec4(UV.x, UV.x, UV.x, 1.0);`?", options: ["Van zwart links naar wit rechts", "Van zwart boven naar wit onder", "Rode strepen"], answer: 0, tag: "uv", explain: "Links is `UV.x` 0: geen rood, groen of blauw. Rechts zijn ze alle drie 1: wit." },
      { q: "Je wilt de linkerhelft van een plaatje zwart maken. Welke regel heb je nodig?", options: ["`COLOR.rgb *= step(0.5, UV.x);`", "`COLOR.rgb *= UV.x;`", "`COLOR.rgb *= step(UV.x, 0.5);`"], answer: 0, tag: "uv", explain: "`step(0.5, UV.x)` is links 0 en rechts 1. De laatste is andersom, dus daar wordt de rechterhelft zwart." },
      { q: "Kan een pixel in een shader onthouden welke kleur hij in het vorige frame had?", options: ["Ja, in een variabele bovenaan", "Nee, elk frame begint bij niets", "Ja, met `TIME`"], answer: 1, explain: "Je berekent alles uit de plek, de tijd en de uniforms. Heb je een geheugen nodig, houd het dan bij in GDScript en geef het door als uniform." },
      { q: "Eén slijmpje wordt geraakt en alle slijmpjes worden wit. Wat verander je?", options: ["`uniform` in `instance uniform`", "De naam van de uniform", "De snelheid van de tween"], answer: 0, tag: "sharing", explain: "Het materiaal wordt gedeeld. Met een instance uniform stel je de waarde voor één node in." },
    ] },
    { t: "exercise", id: "ex-grey", lang: "gdshader", title: "De wereld wordt grijs", task: ["Schrijf een 2D-shader met een uniform `amount` van 0 tot 1. Bij 0 is het plaatje normaal, bij 1 helemaal grijs, en daartussen een mengsel. Doorzichtige delen blijven doorzichtig.", "Gewoon het gemiddelde van rood, groen en blauw nemen ziet er verkeerd uit: onze ogen vinden groen veel helderder dan blauw. Gebruik de gewichten 0.299, 0.587 en 0.114."], hints: ["Bereken één getal: `grey`.", "`dot(COLOR.rgb, vec3(0.299, 0.587, 0.114))` vermenigvuldigt en telt op in één keer.", "`vec3(grey)` is grijs als kleur. Daarna `mix`."], solution: `shader_type canvas_item;

uniform float amount : hint_range(0.0, 1.0) = 1.0;

void fragment() {
	float grey = dot(COLOR.rgb, vec3(0.299, 0.587, 0.114));
	COLOR.rgb = mix(COLOR.rgb, vec3(grey), amount);
}`, explainSolution: "Handig voor een knop die uitstaat, of een level dat zijn kleur verliest als je nog één leven hebt. Voor het hele scherm tegelijk lees je het scherm in plaats van het plaatje: zoek op *screen-reading shaders*." },
    { t: "links", items: [["Your first 2D shader", "https://docs.godotengine.org/en/4.8/tutorials/shaders/your_first_shader/your_first_2d_shader.html", "de officiële introductie"], ["The Book of Shaders", "https://thebookofshaders.com/", "een prachtige cursus over tekenen met wiskunde"]] },
  ],
});

/* ================================================================ 18. performance */
Course.lessons.push({
  id: "performance",
  part: "further",
  title: "Snel genoeg",
  summary: "Meet waar de tijd blijft, los het juiste probleem op, en voorkom dat kogels door muren vliegen.",
  intro: "Je game hapert. De verleiding is groot om code te gaan herschrijven. Niet doen: de oorzaak zit bijna nooit waar je denkt. Eerst meten, dan één ding veranderen.",
  goals: ["berekenen hoeveel tijd je per frame hebt", "het trage deel vinden met de profiler", "werk herkennen dat te snel groeit", "uitleggen waarom snelle dingen door muren gaan, en het voorkomen"],
  ideas: ["Voeg vijanden toe tot je game onder de 60 frames per seconde zakt. Hoeveel zijn dat er? Wat zegt de profiler?", "Test je game op de oudste computer die je kunt vinden.", "Zet *Physics Ticks per Second* op 10, een keer met en een keer zonder physics interpolation."],
  blocks: [
    { t: "h", id: "budget", text: "Je budget: 16,7 milliseconden" },
    { t: "p", text: "Bij 60 frames per seconde moet alles in 1000 / 60 = 16,7 milliseconden passen: scripts, physics en tekenen. Bij 144 is het maar 6,9. Reken dus in **milliseconden**, niet in frames per seconde: van 60 naar 50 kost 3,3 ms, van 200 naar 190 maar 0,3 ms." },
    { t: "h", id: "measure", text: "Eerst meten" },
    { t: "list", items: ["Het tabblad *Profiler* in de Debugger: welke functies hoeveel tijd kosten. Bekijk een frame waarin het hapert [@gdprofiler].", "Het tabblad *Monitors*: grafieken van het aantal nodes, het geheugen, het tekenen. Blijft het aantal nodes stijgen? Dan vergeet je iets op te ruimen.", "Het tabblad *Visual Profiler*: hoeveel tijd het tekenen kost, op de processor en de grafische kaart."] },
    { t: "p", text: "Wil je de tijd van één stuk eigen code meten? Gebruik de klok in microseconden:" },
    { t: "code", id: "ex-time", title: "Hoelang duurt dit?", output: "4950\nthat took 21 microseconds", varies: "Uitvoer (bij jou is de tijd anders)", code: `extends Node

func _ready() -> void:
	var start := Time.get_ticks_usec()
	var total := 0
	for i in 100:
		total += i
	var used := Time.get_ticks_usec() - start
	print(total)
	print("that took ", used, " microseconds")` },
    { t: "p", text: "Een snelle test om te zien waar het probleem zit: maak het venster heel klein. Is de game nu sneller? Dan is het **tekenen** het trage deel, en helpt het herschrijven van je scripts helemaal niet." },
    { t: "h", id: "growth", text: "Werk dat explodeert" },
    { t: "predict", id: "pre-pairs", title: "Iedereen kijkt naar iedereen", code: `extends Node

func checks(enemies: int) -> int:
	var count := 0
	for a in enemies:
		for b in enemies:
			if a != b:
				count += 1
	return count

func _ready() -> void:
	print(checks(10))
	print(checks(100))`, options: ["10\n100", "90\n900", "90\n9900", "100\n1000"], tag: "growth", explain: "Tien keer zoveel vijanden, maar 110 keer zoveel werk. Met 1000 vijanden zouden het bijna een miljoen controles zijn, in elk frame. Daarom werkt iets prima in een testlevel en hapert het in het echte." },
    { t: "p", text: "Uitwegen, van makkelijk naar moeilijk:" },
    { t: "olist", items: ["**Doe het minder vaak.** Een vijand hoeft niet 60 keer per seconde naar je te zoeken. Een `Timer` van 0,2 seconde scheelt ruim 90%, en niemand merkt het.", "**Doe het niet als niemand het ziet.** Een `VisibleOnScreenEnabler2D` pauzeert zijn node als die buiten het scherm is.", "**Laat de engine zoeken.** Een `Area2D` met het juiste mask weet al wie er in de buurt is.", "**Reageer in plaats van te vragen.** Een signaal kost niets zolang er niets gebeurt. Elk frame controleren of er iets is veranderd wel."] },
    { t: "note", kind: "tip", title: "Veel van hetzelfde", text: "Duizenden grassprieten of kogels als losse nodes is zwaar: elke node heeft een prijs [@gdcpu]. Teken ze met één `MultiMeshInstance2D` of met deeltjes." },
    { t: "h", id: "tunnel", text: "Kogels door muren" },
    { t: "p", text: "Physics springt in stappen. Een kogel van 3000 pixels per seconde beweegt 50 pixels per tick. Is de muur 16 dik, dan is de kogel in de ene tick vóór de muur en in de volgende erachter. Hij heeft hem nooit geraakt. Dat heet **tunneling** [@gdtunnel]." },
    { t: "lab", id: "lab-tunnel", lab: "tunnel", title: "Raak of mis?", text: "De punten zijn de plekken van de kogel, één per tick. De kogel is 8 pixels breed, en het is een `Area2D` die je zelf verplaatst.", tryThis: ["Zoek de hoogste snelheid die bij 60 ticks nooit mist.", "Verdubbel de ticks per seconde. Hoeveel sneller kun je nu?", "Kies een snelheid die soms raak is, en verschuif het beginpunt."] },
    { t: "p", text: "Dit gebeurt met alles wat je zelf verplaatst door `position` te veranderen. Een `CharacterBody2D` heeft het probleem niet: `move_and_slide` controleert de hele weg. Bij een `RigidBody2D` zet je *Continuous CD* aan. Voor kogels is een straal de beste oplossing: die maak je in de opgave." },
    { t: "h", id: "smooth", text: "Schokkerig op een snel scherm" },
    { t: "p", text: "Physics draait 60 keer per seconde, en een modern scherm tekent 144 keer. Je speler staat dan in de meeste frames stil, en dat ziet er schokkerig uit. Zet *Project Settings → Physics → Common → Physics Interpolation* aan: Godot tekent dan de plekken ertussen [@gdphysinterp]. Twee voorwaarden: beweeg alles in `_physics_process`, en roep `reset_physics_interpolation()` aan nadat je iets hebt geteleporteerd." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-performance", questions: [
      { q: "De profiler toont: scripts 2 ms, physics 1 ms, en toch duurt een frame 30 ms. Waar kijk je?", options: ["In je langste script", "Bij het tekenen: de *Visual Profiler*", "Bij de physics"], answer: 1, tag: "measure", explain: "Al werden je scripts oneindig snel, dan nog won je maar 2 van de 30 ms." },
      { q: "De game begint soepel en wordt steeds trager. Waar kijk je het eerst naar?", options: ["De grafiek met het aantal nodes, in *Monitors*", "De resolutie", "De grootte van je scripts"], answer: 0, tag: "measure", explain: "Er stapelt zich iets op. Vaak zijn het kogels of effecten die niemand verwijdert." },
      { q: "Twee keer zoveel vijanden, vier keer zoveel werk. Wat staat er waarschijnlijk in de code?", options: ["Een lus over alle vijanden, in het script van elke vijand", "Te veel signalen", "Een groot plaatje"], answer: 0, tag: "growth", explain: "Iedereen vergelijkt zich met iedereen. Twee keer zoveel geeft vier keer zoveel paren." },
      { q: "Een kogel beweegt 40 pixels per tick. De muur is 16 dik, de kogel 8. Is het altijd raak?", options: ["Ja", "Nee, soms springt hij eroverheen", "Nooit"], answer: 1, tag: "tunnel", explain: "Raak is alleen zeker tot 16 + 8 = 24 pixels per tick. Daarboven hangt het af van waar de kogel begon." },
    ] },
    { t: "exercise", id: "ex-bullet", title: "Een kogel die nooit mist", task: ["Schrijf een script voor een `Node2D` die vliegt naar waar hij heen wijst (zijn eigen rechterkant), met 6000 pixels per seconde. Hij moet elke muur raken, hoe dun ook.", "Bij een treffer zendt hij `struck(body)` uit, precies één keer, en verdwijnt. Zet de snelheid en het collision mask in de Inspector."], hints: ["Bereken waar de kogel na deze tick zal zijn, en kijk naar alles daartussen.", "`PhysicsRayQueryParameters2D.create(from, to, mask)` beschrijft de lijn, en `get_world_2d().direct_space_state.intersect_ray(query)` test hem.", "Het antwoord is een lege dictionary als er niets was. Anders heeft het een `position` en een `collider`."], solution: `extends Node2D

signal struck(body: Node2D)

@export var speed := 6000.0
@export_flags_2d_physics var mask := 1

func _physics_process(delta: float) -> void:
	var from := global_position
	var to := from + Vector2.from_angle(global_rotation) * speed * delta
	var query := PhysicsRayQueryParameters2D.create(from, to, mask)
	var hit := get_world_2d().direct_space_state.intersect_ray(query)
	if hit.is_empty():
		global_position = to
		return
	global_position = hit["position"]
	struck.emit(hit["collider"])
	set_physics_process(false)
	queue_free()`, explainSolution: "Elke tick begint waar de vorige eindigde, dus er zijn geen gaten. De vraag moet je in `_physics_process` stellen: op andere momenten kan de physics bezig zijn. Zo werken ook veel shooters, met kogels die meteen aankomen." },
    { t: "links", items: [["General optimization tips", "https://docs.godotengine.org/en/4.8/tutorials/performance/general_optimization.html", "een goed verhaal over meten"], ["Troubleshooting physics issues", "https://docs.godotengine.org/en/4.8/tutorials/physics/troubleshooting_physics_issues.html", "tunneling, stapels die wiebelen, en meer"]] },
  ],
});

/* ================================================================ 19. publishing */
Course.lessons.push({
  id: "publish",
  part: "further",
  title: "Maak het af en deel het",
  summary: "Van project naar game: versiebeheer, exporteren, het web, licenties, en de moed om te zeggen dat het af is.",
  intro: "Van één afgemaakte kleine game leer je meer dan van tien halve. Het laatste deel is ander werk: geen nieuwe ideeën, maar zorgen dat het ook bij iemand anders draait.",
  goals: ["je project veilig bewaren met Git", "exporteren voor de computer en het web", "voorkomen wat pas na het exporteren misgaat", "iedereen de eer geven die hem toekomt"],
  ideas: ["Doe mee aan een game jam: één weekend, één thema, één afgemaakte game.", "Schrijf een pagina voor je game: één zin, drie plaatjes, de besturing.", "Maak een lijst van alles wat je wilt toevoegen. Streep daarna de helft door."],
  blocks: [
    { t: "h", id: "git", text: "Veilig met Git" },
    { t: "p", text: "Begin op de eerste dag, niet op de laatste. Kies *Git* als je een project maakt, of later *Project → Version Control → Create/Override Version Control Metadata* [@gdvcs]." },
    { t: "table", head: ["Bestand", "In Git?", "Waarom"], rows: [
      ["`.godot/`", "nee", "een cache: Godot maakt hem opnieuw"],
      ["`*.import`", "**ja**", "je importinstellingen [@gdimport]"],
      ["`*.uid`", "**ja**", "de vaste identiteit van elk script en elke shader [@gduid]"],
      ["`*.tscn`, `*.tres`, `*.gd`", "ja", "tekst, dus je kunt versies vergelijken"],
    ] },
    { t: "p", text: "Verplaats je bestanden? Doe het in het paneel *FileSystem* van Godot. Doe je het buiten Godot, neem dan de bestanden `.uid` en `.import` mee." },
    { t: "h", id: "export", text: "Exporteren" },
    { t: "olist", items: ["*Editor → Manage Export Templates*: installeer de templates, één keer per versie van Godot [@gdexport].", "*Project → Export → Add*: kies een platform.", "Vul bij *Project Settings → Application* een naam en icoon in, en een versienummer.", "*Export Project*, met *Export With Debug* **uit** voor je spelers."] },
    { t: "p", text: "Test daarna de geëxporteerde game, niet de editor. Liefst op een computer die Godot nog nooit heeft gezien." },
    { t: "h", id: "surprises", text: "Wat pas nu misgaat" },
    { t: "list", items: ["**Hoofdletters.** `load(\"res://Coin.png\")` voor het bestand `coin.png` werkt in de editor op Windows, maar niet in de geëxporteerde game: daar tellen hoofdletters [@gdfiles]. Gebruik overal namen met kleine letters.", "**Schrijven naar `res://`.** Mag niet meer na het exporteren (les 15).", "**Vergeten bestanden.** Alleen wat Godot kent, gaat mee. Je eigen `.json`- of `.txt`-bestanden voeg je toe op het tabblad *Resources* van de export, als filter.", "**Asserts.** Die zijn weg in de release-versie (les 6).", "**Waarschuwingen van het systeem.** Windows en macOS waarschuwen spelers voor programma's die niet ondertekend zijn. Zet dat op je pagina."] },
    { t: "h", id: "web", text: "In de browser" },
    { t: "p", text: "Een webversie deel je het makkelijkst: één link, niets te installeren. Een paar regels [@gdweb]:" },
    { t: "list", items: ["Laat *Thread Support* uit. Dan draait de game op elke gewone webhost, zoals itch.io of GitHub Pages.", "Het web gebruikt altijd de *Compatibility*-renderer. Test je licht en shaders daar al vroeg mee.", "Browsers staan pas geluid toe na een klik of een toets. Een titelscherm met een startknop lost dat op.", "Alleen GDScript: projecten in C# kun je in Godot 4 niet naar het web exporteren.", "`index.html` openen met een dubbelklik werkt niet. Gebruik de knop *Remote Deploy* rechtsboven in de editor."] },
    { t: "h", id: "licenses", text: "Van wie is het?" },
    { t: "p", text: "Je game is van jou: je bent Godot niets schuldig. De enige voorwaarde is dat je de licentietekst van Godot erbij zet, bijvoorbeeld in je credits [@gdlicense]. Kijk bij plaatjes, muziek en lettertypes van anderen naar **elke** licentie: mag je het verkopen, moet je de maker noemen? Houd die lijst vanaf de eerste dag bij. Het achteraf uitzoeken kost een hele avond." },
    { t: "h", id: "players", text: "Echte spelers" },
    { t: "p", text: "Laat iemand spelen en zeg **niets**. Elke keer dat je wilt zeggen \"o, je moet even…\", heb je iets gevonden dat in de game duidelijker moet. Drie mensen vinden al de meeste grote problemen." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-publish", questions: [
      { q: "Welke map laat je buiten Git?", options: ["`.godot/`", "de map met je `.import`-bestanden", "`scenes/`"], answer: 0, tag: "vcs", explain: "Het is een cache, groot en voor iedereen anders. In de `.import`-bestanden staan je instellingen, dus die horen wel in Git." },
      { q: "Eén plaatje ontbreekt, alleen in de geëxporteerde game. Wat is de beste gok?", options: ["Het plaatje is te groot", "Hoofdletters: de naam in je code is niet precies de naam van het bestand", "De licentie"], answer: 1, tag: "case", explain: "Op Windows zijn `Coin.png` en `coin.png` hetzelfde bestand. In het geëxporteerde pakket niet." },
      { q: "Je webgame heeft geen muziek tot je ergens klikt. Is dat een bug?", options: ["Ja, in Godot", "Nee, browsers blokkeren geluid tot de speler iets doet", "Ja, in je script"], answer: 1, explain: "Zorg dat de eerste klik vanzelf komt, met een startknop." },
      { q: "Wat moet je doen om een game te verkopen die met Godot is gemaakt?", options: ["Een percentage betalen", "De licentietekst erbij zetten", "Je broncode openbaar maken"], answer: 1, explain: "Godot heeft de MIT-licentie: doe wat je wilt, maar zet de tekst erbij." },
    ] },
    { t: "exercise", id: "ex-title", title: "Het titelscherm", task: ["Breng alles samen. Schrijf een script voor een `Control` met de knoppen `%Start`, `%Continue` en `%Quit`, en een label `%Version`.", "*Start* begint een nieuwe game en *Continue* gaat verder waar je was, maar is alleen zichtbaar als er een goed savebestand is. *Quit* is op het web niet zichtbaar: een browsertabblad kun je niet sluiten. Het label toont de versie uit de Project Settings. En het werkt allemaal meteen met een controller."], hints: ["`Game` uit les 15 kan alles al: `start`, `load_game` en `enter_level`.", "`OS.has_feature(\"web\")` zegt of je in een browser draait.", "De versie is `ProjectSettings.get_setting(\"application/config/version\")`."], solution: `extends Control

func _ready() -> void:
	%Start.pressed.connect(Game.start)
	%Continue.pressed.connect(Game.enter_level)
	%Quit.pressed.connect(get_tree().quit)

	%Continue.visible = Game.load_game()
	%Quit.visible = not OS.has_feature("web")
	%Version.text = "version %s" % ProjectSettings.get_setting("application/config/version")

	if %Continue.visible:
		%Continue.grab_focus()
	else:
		%Start.grab_focus()`, explainSolution: "Twintig regels, en bijna elke les zit erin: signalen, unieke namen, een autoload, een savebestand, focus. Gefeliciteerd: je hebt alle stukken van een game." },
    { t: "links", items: [["Exporting projects", "https://docs.godotengine.org/en/4.8/tutorials/export/exporting_projects.html", "alles over exporteren"], ["itch.io", "https://itch.io/", "een plek voor kleine games, ook in de browser"], ["Complying with licenses", "https://docs.godotengine.org/en/4.8/about/complying_with_licenses.html", "de tekst die je erbij moet zetten"]] },
  ],
});
