/* part3.js: lessons 7 to 11 of "Godot in depth": tiles and layers, time and chance, enemies, animation, sound. The format is explained at the top of part1.js. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 7. tiles, camera, layers */
Course.lessons.push({
  id: "levels",
  part: "world",
  title: "Building a world from tiles",
  summary: "Paint levels instead of placing blocks, let the camera follow, and decide what collides with what.",
  intro: "So far your floor is one invisible block. Now you paint a whole level in minutes, with a camera that stays inside it. And you sort out who bumps into whom, before that becomes a mess.",
  goals: ["make a tile set with collisions and paint with it", "let a camera follow the player within the level", "use collision layers and masks on purpose", "ask the level which tile is somewhere"],
  ideas: ["Add a background with mountains in a `Parallax2D` with a *Scroll Scale* of 0.3.", "Make a platform you can jump through from below: turn on *One Way* for the shape of that tile.", "Paint a secret room behind a wall on a second layer, and make that layer half transparent when the player enters."],
  blocks: [
    { t: "h", id: "tiles", text: "Paint your level" },
    { t: "p", text: "A **tile set** is a box of building blocks cut from one picture. A `TileMapLayer` is a grid on which you paint with them [@gdtilemaps]. Free tile pictures for practice: [Kenney](https://kenney.nl/assets) has many you may use for anything." },
    { t: "olist", items: ["Add a `TileMapLayer` to your level. In the Inspector, make a new *TileSet* for its *Tile Set* property, and set the *Tile Size* **first**, for example 16 × 16 [@gdtilesets].", "Open the *TileSet* panel at the bottom and drag your picture into it. Let Godot make the tiles.", "Click on the tile set in the Inspector again and add an element under *Physics Layers*.", "Back in the *TileSet* panel you can now paint collision shapes on the tiles that should be solid. In the *TileMap* panel you paint the level itself."] },
    { t: "note", kind: "tip", title: "Pixels look blurry?", text: "For pixel art, set *Project Settings → Rendering → Textures → Canvas Textures → Default Texture Filter* to *Nearest*." },
    { t: "p", text: "Use more than one `TileMapLayer`: one for the background, one for what is solid, one for plants in front of the player. They can share one tile set: save it as a file of its own. And do you spend a lot of time picking the right corner? *Terrains* choose the matching edge for you [@gdtilesets]." },
    { t: "h", id: "coords", text: "Pixels and cells" },
    { t: "p", text: "The grid counts in cells. `local_to_map` turns a position into a cell, and `map_to_local` gives the **middle** of a cell. That lets you ask: what is the player standing on?" },
    { t: "predict", id: "pre-cell", title: "Left of zero", code: `extends TileMapLayer

func _ready() -> void:
	tile_set = TileSet.new()
	tile_set.tile_size = Vector2i(16, 16)
	print(local_to_map(Vector2(20, 5)))
	print(local_to_map(Vector2(-5, 5)))
	print(map_to_local(Vector2i(1, 0)))`, options: ["(1, 0)\n(0, 0)\n(16.0, 0.0)", "(1, 0)\n(-1, 0)\n(16.0, 0.0)", "(1, 0)\n(-1, 0)\n(24.0, 8.0)", "(1, 0)\n(0, 0)\n(24.0, 8.0)"], tag: "cells", explain: "Just left of zero is cell -1. If you divide by 16 yourself, with whole numbers, you get 0 for both sides of zero: a well-known bug. And `map_to_local` gives the middle: 16 + 8 = 24." },
    { t: "h", id: "camera", text: "A camera that stays inside" },
    { t: "p", text: "Add a `Camera2D` as a child of the player and it follows. Turn on *Position Smoothing* for a calmer picture. At the edge of the level you don't want to see the emptiness behind it: the *Limit* values stop the camera there [@gdcamera]. Let the level fill them in:" },
    { t: "code", id: "ex-camera", file: "camera.gd", run: false, title: "`camera.gd`", code: `extends Camera2D

func fit_to(tiles: TileMapLayer) -> void:
	var cells := tiles.get_used_rect()
	var cell_size := tiles.tile_set.tile_size
	limit_left = cells.position.x * cell_size.x
	limit_top = cells.position.y * cell_size.y
	limit_right = cells.end.x * cell_size.x
	limit_bottom = cells.end.y * cell_size.y`, after: "The level calls this in its `_ready`: `$Player/Camera2D.fit_to($Solid)`. `get_used_rect` is the smallest rectangle around all painted cells. This assumes that the layer is at (0, 0) and isn't scaled." },
    { t: "h", id: "layers", text: "Who bumps into whom?" },
    { t: "p", text: "Without any settings, everything collides with everything: enemies pick up coins and bullets hit the one who shoots. Every body and area has two lists of 32 numbers [@gdphysics]:" },
    { t: "list", items: ["**Layer**: where I *am*.", "**Mask**: what I *look for*."] },
    { t: "p", text: "A notices B when a **mask** of A contains a **layer** of B. It isn't automatically mutual. First give the numbers a name, in *Project Settings → Layer Names → 2D Physics*." },
    { t: "table", head: ["Thing", "Layer (I am)", "Mask (I look for)"], rows: [
      ["Level (tiles)", "world", "nothing: it doesn't move"],
      ["Player", "player", "world"],
      ["Enemy", "enemy", "world"],
      ["Coin (`Area2D`)", "pickup", "player"],
      ["The hit area of an enemy (`Area2D`)", "nothing", "player"],
    ] },
    { t: "lab", id: "lab-masks", lab: "masks", title: "Who notices whom?", text: "Two moving bodies. Choose their layers and masks.", tryThis: ["Let the player and the enemy walk through each other, and both stop at walls.", "Make a ghost: it goes through walls but still stops at the player.", "Make a combination where A stops at B, while B walks straight through A."] },
    { t: "p", text: "The coin of lesson 3 checked `if body is Player`. With the right mask, only the player can trigger it at all. Keep the check: it costs nothing, and it tells the editor what `body` is." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-levels", questions: [
      { q: "A coin has layer *pickup* and mask *player*. The player has layer *player* and mask *world*. Does the coin notice the player?", options: ["Yes: its mask contains the layer of the player", "No: the player must also look for *pickup*", "Only when the player moves"], answer: 0, tag: "masks", explain: "The coin is the one that looks, so only the coin's mask counts. The player doesn't need to know about coins." },
      { q: "Your player falls through a freshly painted floor. What is the most likely cause?", options: ["The tiles have no collision shape", "The camera has no limits", "The layer is named wrong"], answer: 0, tag: "masks", explain: "A physics layer in the tile set isn't enough: you also have to paint a shape on each solid tile. Check it with *Visible Collision Shapes*." },
      { q: "What does `map_to_local(Vector2i(0, 0))` give for tiles of 32 × 32?", options: ["(0, 0)", "(16, 16)", "(32, 32)"], answer: 1, tag: "cells", explain: "The middle of the first cell. Handy: an enemy that you put there stands in the middle of the tile." },
      { q: "You see grey emptiness left of the level when the player stands at the start. What do you set?", options: ["*Limit Left* of the camera", "A larger tile size", "*Position Smoothing*"], answer: 0, explain: "The camera then stops at the edge, while the player can walk on to it." },
    ] },
    { t: "exercise", id: "ex-surface", title: "Slippery ice", task: ["In a tile set you can add *Custom Data Layers*: information of your own for each tile. Add one with the name `surface` and type *String*, and paint `ice` on the ice tiles.", "Write a script for the `TileMapLayer` with a function `surface_at(point: Vector2) -> String`. It gets a point in the game world and gives the surface, or `\"\"` when there is no tile."], hints: ["The point is global, and `local_to_map` wants a local one: `to_local(point)`.", "`get_cell_tile_data(cell)` gives `null` for an empty cell.", "Then you ask for `data.get_custom_data(\"surface\")`."], solution: `extends TileMapLayer

func surface_at(point: Vector2) -> String:
	var cell := local_to_map(to_local(point))
	var data := get_cell_tile_data(cell)
	if data == null:
		return ""
	return data.get_custom_data("surface")`, explainSolution: "The player asks `surface_at(global_position + Vector2(0, 20))`: a point just below their feet. On ice they then change speed slowly, with `move_toward(velocity.x, direction * speed, 200.0 * delta)`." },
    { t: "links", items: [["Using TileMaps", "https://docs.godotengine.org/en/4.8/tutorials/2d/using_tilemaps.html", "all painting tools, with pictures"], ["Physics introduction", "https://docs.godotengine.org/en/4.8/tutorials/physics/physics_introduction.html", "layers, masks and the kinds of bodies"]] },
  ],
});

/* ================================================================ 8. time, chance, spawning */
Course.lessons.push({
  id: "time",
  part: "world",
  title: "Time, chance and new things",
  summary: "Make bullets and enemies while the game runs, wait without freezing, and use luck that feels fair.",
  intro: "A level where everything is already there is quickly explored. In this lesson your code creates things: at the right place, after some time, and with a bit of luck.",
  goals: ["create scenes from code and give them a place", "wait with a `Timer` and with `await`", "choose at random, with better and worse odds", "clean up what is no longer needed"],
  ideas: ["Make rain: drops that appear above the screen and disappear at the bottom.", "Let a chest open slowly: wait, sound, wait, loot.", "Shuffle a list of level pieces and place them after each other, so that every run is different."],
  blocks: [
    { t: "h", id: "spawn", text: "Creating a scene" },
    { t: "p", text: "A saved scene is a mold. `instantiate()` makes a new copy, and `add_child()` puts it in the game [@gdinstancing]. In between is the moment to set it up." },
    { t: "predict", id: "pre-spawn", title: "First the place or first the tree?", code: `extends Node2D

class Bullet extends Node2D:
	func _ready() -> void:
		print("starts at ", position.x)

func _ready() -> void:
	var a := Bullet.new()
	add_child(a)
	a.position.x = 50

	var b := Bullet.new()
	b.position.x = 50
	add_child(b)`, options: ["starts at 50.0\nstarts at 50.0", "starts at 0.0\nstarts at 50.0", "starts at 0.0\nstarts at 0.0"], tag: "spawn-order", explain: "`add_child` runs `_ready` right away. Whatever you set after that comes too late for `_ready`. So: make it, set it up, and only then add it." },
    { t: "code", id: "ex-shoot", run: false, title: "Shooting", code: `extends Node2D

@export var bullet_scene: PackedScene

func shoot(direction: Vector2) -> void:
	var bullet: Node2D = bullet_scene.instantiate()
	bullet.rotation = direction.angle()
	bullet.position = global_position
	get_tree().current_scene.add_child(bullet)`, after: "Drag `bullet.tscn` to the field in the Inspector. The bullet becomes a child of the **level**, not of the player: otherwise it would move along when the player turns around. `position` is right here because the root of the level is at (0, 0)." },
    { t: "p", text: "Everything you create must go away again. Give the bullet a `VisibleOnScreenNotifier2D` and connect its signal `screen_exited` to `queue_free`. Without it, your game gets slower with every shot." },
    { t: "note", kind: "warn", title: "Can't change this state while flushing queries", text: "You get this error when you add or remove a collision *inside* a signal such as `body_entered`: the physics is still counting. Postpone it to the end of the frame: `add_child.call_deferred(bomb)`, or `shape.set_deferred(\"disabled\", true)` [@gdobject]." },
    { t: "h", id: "waiting", text: "Waiting" },
    { t: "p", text: "Two tools. A **`Timer` node** for something that repeats, or that you want to stop. And **`await`** for something that happens once, in order [@gdscript]." },
    { t: "predict", id: "pre-await", frames: 30, title: "Does everybody wait?", code: `extends Node

func _ready() -> void:
	countdown()
	print("the game goes on")

func countdown() -> void:
	print("ready")
	await get_tree().create_timer(0.2).timeout
	print("go!")`, options: ["ready\ngo!\nthe game goes on", "ready\nthe game goes on\ngo!", "the game goes on\nready\ngo!"], tag: "await", explain: "`await` pauses only this function. The one who called it goes on immediately. Do you want to wait for it as well? Then write `await countdown()`." },
    { t: "note", kind: "deeper", title: "And if the node is gone by then?", text: "Then the rest of the function simply never runs, without an error. For a door that opens slowly that is fine. But never let `await` guard something that *must* happen, such as switching the controls back on: put that in a node that stays." },
    { t: "code", id: "ex-spawner", file: "spawner.gd", with: ["Timer:Timer", "Things:Node2D"], run: false, title: "`spawner.gd`: a new enemy now and then", code: `extends Node2D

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
	$Things.add_child(thing)`, after: "The scene has two children: a `Timer` with *Autostart* on, and an empty `Node2D` called `Things`. Because all copies are in `Things`, counting them is easy." },
    { t: "h", id: "chance", text: "Chance" },
    { t: "table", head: ["You want", "Code"], rows: [
      ["a whole number from 1 up to and including 6", "`randi_range(1, 6)`"],
      ["a number with decimals between two limits", "`randf_range(0.8, 1.2)`"],
      ["true in 30% of the cases", "`randf() < 0.3`"],
      ["one from an array", "`words.pick_random()`"],
      ["everything once, in random order", "`cards.shuffle()`"],
    ] },
    { t: "p", text: "The random numbers are different every time you play. For the same row each time, such as a \"level of the day\", set `seed(20260101)` first [@gdrandom]." },
    { t: "lab", id: "lab-chance", lab: "chance", title: "Bad luck is normal", text: "A sword drops with some chance from each enemy. How many players still have nothing after a number of enemies?", tryThis: ["At 10%, how many players have no sword after 10 enemies? Did you guess that?", "How many enemies until 95% of the players have one?", "Turn on the safety net. What does it do to the unluckiest players?"] },
    { t: "p", text: "Players remember bad luck. Many games therefore bend chance a little: a guaranteed drop after so many tries, or a shuffled bag that is dealt out before it is filled again." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-random", run: true, title: "The dice that never throws six", task: "A player complains that they never throw a six. Which line is the cause?", code: `extends Node

func throw() -> int:
	return randi() % 6

func _ready() -> void:
	var seen_six := false
	for i in 1000:
		if throw() == 6:
			seen_six = true
	print("six in 1000 throws: ", seen_six)`, line: 4, tag: "random", explain: "`% 6` is the remainder of a division by 6: 0 up to and including 5. So there is also a zero, which no die has. `randi_range(1, 6)` says exactly what you mean, with both ends included.", fixed: `	return randi_range(1, 6)` },
    { t: "quiz", id: "q-time", questions: [
      { q: "Bullets turn along when the player turns around. Why?", options: ["They are children of the player", "They have no speed of their own", "Their mask is wrong"], answer: 0, tag: "spawn-order", explain: "Children move, turn and flip along with their parent. Add bullets to the level." },
      { q: "An enemy must shoot every 2 seconds, until it dies. What do you use?", options: ["`await` in a loop in `_process`", "A `Timer` node in the enemy scene", "A counter that goes up every frame"], answer: 1, tag: "await", explain: "The timer repeats by itself, and it disappears together with the enemy. An `await` in `_process` would start a new wait *every frame*." },
      { q: "In `body_entered` you want to remove the coin and add an explosion with an `Area2D`. What do you do?", options: ["`add_child(explosion)`", "`add_child.call_deferred(explosion)`", "`await add_child(explosion)`"], answer: 1, tag: "deferred", explain: "The physics is busy at that moment. `call_deferred` waits until it is safe." },
      { q: "The chance is 1 in 20. A player tries it 20 times. How sure is the prize?", options: ["100%", "About 64%", "5%"], answer: 1, tag: "random", explain: "1 - 0.95²⁰ is 0.64. More than a third of the players gets nothing. Check it in the lab." },
    ] },
    { t: "exercise", id: "ex-loot", title: "A loot table", task: ["Write `pick(table: Dictionary[String, float]) -> String`. The table has a weight for each item, such as `{\"coin\": 70, \"potion\": 25, \"sword\": 5}`. An item with weight 70 must come up 14 times as often as one with weight 5.", "The weights don't have to add up to 100. An empty table gives `\"\"`."], hints: ["Add up all weights, and choose a random point between 0 and that total.", "Imagine the items as pieces of a ruler, one after another. In which piece is your point?", "Go through the items and subtract each weight from your point. The first time you get below 0, you have it."], solution: `extends Node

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
	return last`, explainSolution: "Because the total is calculated, you can add an item without changing the others. Godot can do it too: `RandomNumberGenerator.rand_weighted` takes a list of weights and gives the number of the chosen one." },
    { t: "links", items: [["Random number generation", "https://docs.godotengine.org/en/4.8/tutorials/math/random_number_generation.html", "weights, shuffle bags and noise"], ["Creating instances", "https://docs.godotengine.org/en/4.8/getting_started/step_by_step/instancing.html", "more about scenes as molds"]] },
  ],
});

/* ================================================================ 9. enemies */
Course.lessons.push({
  id: "enemies",
  part: "world",
  title: "Enemies with a plan",
  summary: "An enemy that patrols, sees you, chases you and doesn't fall off the platform, and a player who can take a hit.",
  intro: "A good enemy isn't smart, it is *clear*. The player must see what it is doing and what it will do next. That is exactly what a state machine gives you.",
  goals: ["describe behavior as states and transitions", "look ahead with a `RayCast2D`", "find the player through a group", "give a player health, and a short time of safety after a hit"],
  ideas: ["Let the player defeat an enemy by jumping on it: is the player falling, and above the enemy?", "Make a flying enemy without gravity that moves up and down with `sin`.", "Make an enemy that runs away when it has 1 health left."],
  blocks: [
    { t: "h", id: "states", text: "States instead of a pile of ifs" },
    { t: "p", text: "Patrolling, chasing, stunned, dead: at any moment an enemy does **one** of these. Write that down in one variable. Otherwise you get `is_chasing`, `is_stunned` and `is_dead`, and sooner or later two of them are true at once." },
    { t: "figure", fig: "states", caption: "Each box is a state, each arrow a reason to change. Draw this before you write any code." },
    { t: "h", id: "senses", text: "Looking and feeling" },
    { t: "p", text: "A `RayCast2D` is an invisible line that says whether it touches something [@gdraycast]. Hold it just in front of the feet of the enemy, pointing down: no ground means turn around. Add three children to the enemy scene:" },
    { t: "table", head: ["Node", "Name", "Job"], rows: [
      ["`CollisionShape2D`", "`Shape`", "the body itself, 32 × 32"],
      ["`RayCast2D`", "`Edge`", "looks down; *Target Position* (0, 30), mask *world*"],
      ["`Area2D` with a shape", "`Hitbox`", "what hurts; a bit larger than the body, mask *player*"],
    ] },
    { t: "p", text: "How does the enemy find the player? Put the player in a **group** called `player` (in the editor, in the *Groups* dock). A group is a label you can search for [@gdgroups]. The enemy then doesn't need to know where the player is in the tree." },
    { t: "h", id: "enemy", text: "The enemy" },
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
	return global_position.distance_to(player.global_position) < view_distance`, after: "Each state is a function: it moves, and decides whether it is time for another state. The ray moves along to the side the enemy is walking to. It looks once per physics tick; if you ever need an answer right after moving it, call `force_raycast_update()`. And the `> 5.0` in `chase`: right above the enemy, `signf` would give 0, and an enemy with direction 0 never moves again." },
    { t: "note", kind: "tip", title: "Tuning in the Inspector", text: "All numbers are `@export`, so you can make a fast, short-sighted enemy and a slow one that sees everything from the same scene." },
    { t: "h", id: "hit", text: "A player that can take a hit" },
    { t: "p", text: "The enemy calls `take_hit` in **every** physics tick in which they touch. Without protection, three lives are gone in 0.05 seconds. So after a hit the player is safe for a second, and is pushed back:" },
    { t: "code", id: "ex-player", file: "player.gd", run: false, title: "`player.gd`, with health", code: `class_name Player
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
		died.emit()`, after: "During the first 0.2 seconds the player can't steer. Otherwise the next tick would overwrite the push. The player only reports `died`. What happens then is up to the level: see lesson 14." },
    { t: "p", text: "Show that the player is safe, for example by blinking: `visible = safe_left <= 0.0 or fmod(safe_left, 0.2) > 0.1`." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "predict", id: "pre-states", title: "One step per call", code: `extends Node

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
		print(State.keys()[state])`, options: ["ANGRY\nANGRY\nANGRY", "AWAKE\nANGRY\nANGRY", "AWAKE\nANGRY\nSLEEP"], tag: "states", explain: "`match` runs only the first branch that fits, so there is one step per call. For `ANGRY` there is no branch, so nothing changes anymore. `State.keys()` gives the names, which is useful while debugging." },
    { t: "quiz", id: "q-enemies", questions: [
      { q: "The enemy turns around in the air at every tick, while it is still falling to its platform. What prevents that in our script?", options: ["`match` only runs `if is_on_floor()`", "`match` itself", "The group `player`"], answer: 0, tag: "states", explain: "In the air there is no ground ahead, so it would turn around in every tick. The states only have a say on the ground." },
      { q: "You touch an enemy and die at once, although you have 3 lives. What is missing?", options: ["A larger hitbox", "A time in which you can't be hit again", "A signal"], answer: 1, tag: "every-tick", explain: "Touching isn't one event: it lasts, and the script checks 60 times per second." },
      { q: "Why does the enemy search for the player through a group, and not with `$\"../Player\"`?", options: ["Groups are faster", "Then the enemy also works when the player is somewhere else in the tree", "`..` isn't allowed"], answer: 1, tag: "coupling", explain: "The scene doesn't depend on its surroundings anymore. The same idea as signals: know as little as possible about each other." },
      { q: "An enemy sees the player through a wall. How do you solve it?", options: ["A smaller `view_distance`", "A ray to the player that must not touch the world first", "Another collision layer for the player"], answer: 1, explain: "Point a second `RayCast2D` with mask *world* at the player. Does it collide? Then there is a wall in between." },
    ] },
    { t: "exercise", id: "ex-alert", title: "Give the player a warning", task: ["Being chased out of nowhere feels unfair. Add a state `ALERT`: when the enemy sees the player, it first stands still for half a second. After that it starts to chase.", "Is the player out of sight before that time is over? Then it goes back to patrolling, and the next time the half second starts again from zero."], hints: ["Draw the new box in the diagram first. Which arrows go in, which go out?", "Keep a variable `alert_left`, and set it to 0.5 at the moment you *enter* the state.", "The function for this state needs `delta` to count down."], solution: `class_name Enemy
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
	return global_position.distance_to(player.global_position) < view_distance`, explainSolution: "Look at how little changed: one new function, one line in `match`, and one arrow that points somewhere else. Nothing about chasing had to change. This is where to show an exclamation mark and play a sound." },
    { t: "links", items: [["Ray-casting", "https://docs.godotengine.org/en/4.8/tutorials/physics/ray-casting.html", "rays from code, without a node"], ["Groups", "https://docs.godotengine.org/en/4.8/tutorials/scripting/groups.html", "also for calling a whole group at once"]] },
  ],
});

/* ================================================================ 10. animation */
Course.lessons.push({
  id: "animation",
  part: "world",
  title: "Movement that reads well",
  summary: "Frames, tweens and easing: make visible what happens, without your game rules depending on it.",
  intro: "The same game with and without animation feels like two different games. Godot has three tools for it. Choosing the right one saves you a lot of work.",
  goals: ["choose between `AnimatedSprite2D`, `AnimationPlayer` and a tween", "pick the right animation from what the character does", "make things move with easing", "prevent two animations from fighting over one property"],
  ideas: ["Let the player stretch in a jump and flatten at a landing: tween the `scale` of the sprite.", "Animate the text of the title screen, one letter at a time, with `visible_ratio` of a `Label`.", "Take one animation in your game and halve its duration. Better or worse?"],
  blocks: [
    { t: "h", id: "tools", text: "Three tools" },
    { t: "table", head: ["Tool", "Use it for", "Example"], rows: [
      ["`AnimatedSprite2D`", "a row of drawings after each other", "running, blinking, an explosion"],
      ["`AnimationPlayer`", "a fixed choreography of any properties, made by hand on a timeline [@gdanimation]", "a door that opens with sound and dust"],
      ["`Tween`, from code", "from here to there, where you only know the end while playing [@gdtween]", "a coin that flies to the score"],
    ] },
    { t: "h", id: "sprite", text: "What does the character do?" },
    { t: "p", text: "Replace the `Sprite2D` of the player by an `AnimatedSprite2D` with the animations `idle`, `run` and `jump` [@gdsprite]. Don't scatter `play` calls all over your movement code. Look at **what the character is doing**, in one place:" },
    { t: "code", id: "ex-visual", run: false, title: "`player_sprite.gd`, on the AnimatedSprite2D", code: `extends AnimatedSprite2D

@onready var player: Player = get_parent()

func _process(_delta: float) -> void:
	if player.velocity.x != 0.0:
		flip_h = player.velocity.x < 0.0
	if not player.is_on_floor():
		play("jump")
	elif player.velocity.x != 0.0:
		play("run")
	else:
		play("idle")`, after: "Calling `play` with the animation that is already running doesn't restart it, so you may do it every frame. Without the first `if`, the character would always turn to the right when it stops." },
    { t: "note", kind: "tip", title: "Rules first, pictures second", text: "The movement script knows nothing about animations. So the game keeps working when a picture is missing, and you can replace all the art without breaking the jump." },
    { t: "h", id: "tweens", text: "Tweens" },
    { t: "p", text: "A tween changes a property from its current value to a new one. The steps run one after another, unless you ask for them in parallel [@gdtween]." },
    { t: "predict", id: "pre-tween", frames: 40, title: "In which order?", code: `extends Node2D

func _ready() -> void:
	var tween := create_tween()
	tween.tween_callback(func() -> void: print("start"))
	tween.tween_property(self, "position:x", 100.0, 0.3)
	tween.tween_callback(func() -> void: print("x is ", position.x))
	print("tween made")`, options: ["start\ntween made\nx is 100.0", "tween made\nstart\nx is 100.0", "start\nx is 100.0\ntween made"], tag: "tween-order", explain: "`create_tween` only writes down the plan, and the tween starts in the next frame. After that the steps run in order: the last one waits until the movement is done." },
    { t: "h", id: "easing", text: "Easing: nothing starts at full speed" },
    { t: "p", text: "With a straight line everything moves like a robot. The *transition* (`TRANS_…`) is the shape of the curve, and the *ease* says where the slow part is: `EASE_OUT` starts fast and slows down." },
    { t: "lab", id: "lab-ease", lab: "ease", title: "Feel the curve", text: "Below the curve you see the movement itself, one dot per tick.", tryThis: ["Compare *Linear* with *Cubic, out*. Which one feels like something heavy that slows down?", "Try *Back, out*: it shoots past the end. Good for a menu that pops up.", "When would you choose *in* instead of *out*?"] },
    { t: "note", kind: "tip", title: "A rule of thumb", text: "Something **appears** or **arrives**: out. Something **leaves** or **falls**: in. Interface: 0.1 to 0.3 seconds, or your game feels slow." },
    { t: "h", id: "fighting", text: "Two tweens, one property" },
    { t: "bug", id: "bug-tweens", run: true, frames: 60, title: "The menu that doesn't close", task: "The player opens a menu and closes it immediately. Sometimes it stays open. `move_to` must break off what was still running. Which line forgets to remember that?", code: `extends Node2D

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
	print("ends at ", position.x)`, line: 8, tag: "tween-fight", explain: "`var` in front makes a **new** variable that only exists in this function. The one at the top stays empty, so nothing is ever stopped, and the slowest tween wins. Godot warns about it: *shadowing an already-declared variable*.", fixed: `	tween = create_tween()` },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-animation", questions: [
      { q: "A treasure chest opens with a lid, a flash and a sound, always the same. What do you use?", options: ["`AnimatedSprite2D`", "`AnimationPlayer`", "A tween"], answer: 1, tag: "anim-tool", explain: "Several properties with fixed timing. On a timeline you see and shift everything, and it can also play the sound or call a function." },
      { q: "A damage number flies up from wherever the enemy happens to be. What do you use?", options: ["`AnimatedSprite2D`", "`AnimationPlayer`", "A tween"], answer: 2, tag: "anim-tool", explain: "The start and end are only known while playing." },
      { q: "You use an animation of 0.4 seconds for the swing of a sword. When does the enemy get hurt?", options: ["When the picture shows it, so you count frames in the enemy", "The attack decides, and the animation shows it", "At the end, with `animation_finished`"], answer: 1, explain: "The attack has its own timing, or a method that the `AnimationPlayer` calls. The enemy should know nothing about pictures. And at the end is too late: that feels slow." },
      { q: "Which easing for a window that slides into the screen?", options: ["In: slow start, fast end", "Out: fast start, slow end", "Linear"], answer: 1, explain: "It reacts at once and lands softly." },
    ] },
    { t: "exercise", id: "ex-coin", file: "coin.gd", title: "A coin that says thank you", task: ["Change `coin.gd`: a collected coin rises 40 pixels in 0.3 seconds while it fades out, and only then disappears.", "Mind the catch: during those 0.3 seconds the coin still exists. It must count exactly once, also when the player leaves and comes back."], hints: ["Emit `collected` first: the score must not wait for the animation.", "`set_parallel()` lets the steps run at the same time, and `chain()` waits for them.", "Turn off `monitoring`. You are inside `body_entered`, so do it with `set_deferred`."], solution: `extends Area2D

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
	tween.chain().tween_callback(queue_free)`, explainSolution: "First the rule, then the show: that order works everywhere. `modulate:a` is the opacity, and it also works on the children, so the sprite fades along." },
    { t: "links", items: [["Tween", "https://docs.godotengine.org/en/4.8/classes/class_tween.html", "everything a tween can do"], ["Easings", "https://easings.net/", "all curves next to each other"]] },
  ],
});

/* ================================================================ 11. sound and impact */
Course.lessons.push({
  id: "sound",
  part: "world",
  title: "Sound and impact",
  summary: "Sound buses and volume, a shake, a tiny pause: the last ten percent that makes a game feel good.",
  intro: "Turn off the sound of a game you love and it falls flat. Impact is mostly sound and timing, and it takes surprisingly little code. The art is knowing when to stop.",
  goals: ["play sounds that aren't cut off", "make a volume slider that feels right", "add a screen shake and a hit stop", "leave the player a choice"],
  ideas: ["Record five sounds with your phone: steps, a coin, a hit. Use them.", "Lower the music for a moment when something important happens.", "Let a friend play with and without screen shake, without saying what you changed."],
  blocks: [
    { t: "h", id: "players", text: "Playing a sound" },
    { t: "p", text: "`AudioStreamPlayer` is for music and the interface. `AudioStreamPlayer2D` has a place in the world: further away is quieter, and you hear left and right [@gdaudio]. Use WAV for short effects, and Ogg Vorbis for music." },
    { t: "note", kind: "warn", title: "The coin without a sound", text: "A coin that plays a sound and then calls `queue_free()` is silent: the player node disappears together with the coin. Let something that stays play it, such as the level that receives `collected`. Or call `queue_free` only at the signal `finished`." },
    { t: "p", text: "The same sound twenty times in a row is annoying. Change the pitch a little each time: `$Step.pitch_scale = randf_range(0.9, 1.1)`. And do quick coins cut each other off? Set *Max Polyphony* higher than 1." },
    { t: "h", id: "volume", text: "Buses and decibels" },
    { t: "p", text: "In the *Audio* panel at the bottom you make **buses**: `Music` and `Effects`, which both end up in `Master`. Choose a bus for each player, and you can turn down all effects at once [@gdbuses]." },
    { t: "p", text: "Volume is measured in **decibels**. 0 dB is unchanged, and every 6 dB less halves the amplitude. A slider goes from 0 to 1, so you have to convert, with `linear_to_db`:" },
    { t: "lab", id: "lab-volume", lab: "volume", title: "From slider to decibels", text: "The curve shows what `linear_to_db` makes of the slider.", tryThis: ["Set the slider to a half. How many decibels is that?", "What happens near 0?", "Read what goes wrong when you use the slider value itself as decibels."] },
    { t: "code", id: "ex-volume", title: "The volume of a bus", code: `extends Node

func set_volume(bus_name: String, value: float) -> void:
	var bus := AudioServer.get_bus_index(bus_name)
	AudioServer.set_bus_volume_linear(bus, value)

func _ready() -> void:
	set_volume("Master", 0.5)
	print(snappedf(AudioServer.get_bus_volume_db(0), 0.01), " dB")`, after: "`set_bus_volume_linear` does the conversion for you. Is there no bus with that name? Then `get_bus_index` gives -1, so watch your spelling." },
    { t: "h", id: "impact", text: "Impact" },
    { t: "p", text: "A hit feels strong when several senses agree: a sound, a flash, a push, and for an instant **nothing**. That last one is called *hit stop*: a few hundredths of a second in which the game almost stands still." },
    { t: "code", id: "ex-hitstop", title: "Hit stop", frames: 30, code: `extends Node

func hit_stop(seconds := 0.08) -> void:
	Engine.time_scale = 0.05
	await get_tree().create_timer(seconds, true, false, true).timeout
	Engine.time_scale = 1.0

func _ready() -> void:
	await hit_stop()
	print("back to ", Engine.time_scale)`, after: "The last `true` means: ignore the slowed-down time. Without it, the timer would also run 20 times as slow. Put this in a node that stays, not in the enemy that dies: otherwise nobody sets the time back to 1." },
    { t: "p", text: "Particles are the finishing touch: a `GPUParticles2D` with *One Shot* on, a few dots, half a second. Start with dust at a landing." },
    { t: "note", kind: "tip", title: "Leave the choice to the player", text: "Shaking and flashing make some people sick, and flashing can be dangerous for people with epilepsy. Make an option to turn it down. And never tell something important by sound or color alone." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-volume", run: true, title: "The slider that hardly does anything", task: "The volume slider goes from 0 to 1. At 0 the music is still as loud as ever. Which line is the cause?", code: `extends Node

func _on_volume_changed(value: float) -> void:
	AudioServer.set_bus_volume_db(0, value)

func _ready() -> void:
	_on_volume_changed(0.0)
	print("silent: ", AudioServer.get_bus_volume_db(0) < -60.0)`, line: 4, tag: "decibel", explain: "0 to 1 *decibel* is a difference you can hardly hear, and 0 dB is full volume. Use the function for a linear value.", fixed: `	AudioServer.set_bus_volume_linear(0, value)` },
    { t: "quiz", id: "q-sound", questions: [
      { q: "A slider is at 0.25. Roughly how many decibels is that?", options: ["-3 dB", "-12 dB", "-25 dB"], answer: 1, tag: "decibel", explain: "A quarter is halving twice: 2 × -6 dB." },
      { q: "An enemy dies, plays a scream and calls `queue_free()`. You hear nothing. What is a good solution?", options: ["Play the sound louder", "Let the level play it, at the signal `died`", "Wait for 5 seconds with `await`"], answer: 1, explain: "The level stays. This also keeps the enemy free of audio code." },
      { q: "After a hit stop the game stays slow forever. What happened?", options: ["The node with the `await` was removed before the time was over", "The timer was too short", "`time_scale` can only be set once"], answer: 0, tag: "await", explain: "The rest of the function never ran. Put `hit_stop` in a node that doesn't disappear." },
      { q: "Which sound needs an `AudioStreamPlayer2D`?", options: ["The click of a button", "The background music", "A waterfall that you hear coming closer"], answer: 2, explain: "Only the waterfall has a place in the world." },
    ] },
    { t: "exercise", id: "ex-shake", title: "A screen shake with manners", task: ["Write a script for a `Camera2D` with `shake(strength: float)`. The camera moves randomly, at most 12 pixels in each direction, and calms down in at most half a second.", "Two shakes add up, but never to more than the maximum. When it is over, `offset` is exactly zero. And with `amount` (0 to 1, for the options menu) at 0, nothing moves."], hints: ["Keep one number `trauma` from 0 to 1. `shake` adds to it, and `_process` lets it go down.", "`offset` is random between -1 and 1, times the maximum, times the trauma.", "Try the *square* of the trauma: small shakes then stay small, and big ones stand out."], solution: `extends Camera2D

const MAX_OFFSET := 12.0
const CALM_TIME := 0.5

@export_range(0.0, 1.0) var amount := 1.0

var trauma := 0.0

func shake(strength: float) -> void:
	trauma = minf(trauma + strength, 1.0)

func _process(delta: float) -> void:
	trauma = maxf(trauma - delta / CALM_TIME, 0.0)
	var reach := MAX_OFFSET * trauma * trauma * amount
	offset = Vector2(randf_range(-reach, reach), randf_range(-reach, reach))`, explainSolution: "Only `offset` moves, not the camera itself. So the camera keeps following the player, and there is nothing to put back afterwards." },
    { t: "links", items: [["Audio buses", "https://docs.godotengine.org/en/4.8/tutorials/audio/audio_buses.html", "buses, effects and decibels"], ["Freesound", "https://freesound.org/", "free sounds; check the license of each one"]] },
  ],
});
