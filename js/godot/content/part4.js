/* part4.js: lessons 12 to 15 of "Godot in depth": interface, data, several scenes, saving. The format is explained at the top of part1.js. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 12. interface */
Course.lessons.push({
  id: "ui",
  part: "whole",
  title: "Menus and interface",
  summary: "Buttons, bars and text that stay in the right place on every screen, and a pause that really pauses.",
  intro: "Your interface looks perfect, until somebody opens the game on another screen. In this lesson you let Godot do the placing, and you make a pause menu that also works with a controller.",
  goals: ["place controls with anchors and containers", "make a menu that works without a mouse", "pause the game, but not the menu", "choose how the game grows along with the window"],
  ideas: ["Make a title screen: name, start, options, quit. First on paper.", "Make one `Theme` with your own font and colors, and set it on the root of your interface.", "Play your menu with only the keyboard. And after that with only the mouse."],
  blocks: [
    { t: "h", id: "controls", text: "Two worlds of nodes" },
    { t: "p", text: "Things in the game are `Node2D`s and have a position. Things in the interface are `Control`s and have a **rectangle**, which depends on their parent. Put the interface in a `CanvasLayer`, so that the camera doesn't drag it along." },
    { t: "h", id: "anchors", text: "Anchors: where do you hold on?" },
    { t: "p", text: "Every side of a control is attached to a point of its parent. That point is the **anchor**: 0 is left (or top), 1 is right (or bottom). The **offset** is the distance from that point in pixels [@gdanchors]. Position = anchor × width of the parent + offset." },
    { t: "lab", id: "lab-anchors", lab: "anchors", title: "Change the window", text: "The box is a control with an offset of 20 pixels on the sides where it is attached. Drag the window wider.", tryThis: ["Attach it to the right, and change the width. What stays the same?", "Now choose *Full width*. Which numbers change now?", "Which choice do you take for a score at the top right? And for a bar along the bottom?"] },
    { t: "p", text: "You rarely type those numbers. Choose a preset in the toolbar above the 2D view, such as *Top Right* or *Full Rect*." },
    { t: "h", id: "containers", text: "Containers: don't place, arrange" },
    { t: "p", text: "A **container** arranges its children by itself. You can't move them by hand anymore, and that is exactly the point [@gdcontainers]." },
    { t: "table", head: ["Container", "Does"], rows: [
      ["`VBoxContainer`, `HBoxContainer`", "below each other, next to each other"],
      ["`MarginContainer`", "keeps space at the edges"],
      ["`CenterContainer`", "puts its child in the middle"],
      ["`GridContainer`", "a grid, for an inventory"],
      ["`PanelContainer`", "a background that grows along with its contents"],
    ] },
    { t: "p", text: "You combine them. A menu is often: `PanelContainer` → `MarginContainer` → `VBoxContainer` → buttons. Should a child take all the space that is left? Turn on *Expand* for it. Is it too small? Set *Custom Minimum Size*." },
    { t: "h", id: "scaling", text: "One game, many screens" },
    { t: "p", text: "In *Project Settings → Display → Window* you choose the size you design for. At *Stretch → Mode*, choose `canvas_items`: everything grows along with the window and text stays sharp. For pixel art there is `viewport`, which enlarges the small picture as a whole [@gdscreens]. With the default, `disabled`, nothing grows: on a large screen you then simply see more of the level." },
    { t: "h", id: "pause", text: "A real pause" },
    { t: "p", text: "`get_tree().paused = true` stops physics, `_process` and input for all nodes, *including your pause menu*. So how do you get out again? With the *Process Mode* of the menu: set it to **Always**. Its children follow [@gdpausing]." },
    { t: "p", text: "Add an action `pause` to the Input Map. Make a scene with a `CanvasLayer` as root (Process Mode: Always), and somewhere in it a button with the unique name `%Continue`:" },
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
		%Continue.grab_focus()`, after: "`_unhandled_input` only gets what no button has used already. That is why it fits better here than `Input` in `_process`. `grab_focus` selects the button, so that arrow keys and a controller work right away [@gdfocus]." },
    { t: "note", kind: "warn", title: "No focus, no controller", text: "Without `grab_focus`, a player with a controller presses all buttons and nothing happens. Do it every time you open a menu." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "predict", id: "pre-anchor", title: "From 800 to 1200 wide", code: `extends Control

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
	print(box.position.x, " ", box.size.x)`, options: ["680.0 100.0\n680.0 100.0", "680.0 100.0\n1080.0 100.0", "680.0 100.0\n1020.0 150.0", "-120.0 100.0\n-120.0 100.0"], tag: "anchors", explain: "Both sides hang on to the right edge: 120 and 20 pixels away from it. So the box moves along with that edge and keeps its width of 100." },
    { t: "quiz", id: "q-ui", questions: [
      { q: "You drag a button in a `VBoxContainer` to another place, and it jumps back. Why?", options: ["The button is locked", "The container decides on the place", "The anchors are wrong"], answer: 1, tag: "container", explain: "Change the order in the tree, the *Separation*, or the size flags instead. Or put the button outside the container." },
      { q: "You pause the game, and the button *Continue* doesn't react. What have you forgotten?", options: ["`grab_focus`", "*Process Mode: Always* for the menu", "To connect the signal"], answer: 1, tag: "pause", explain: "The menu is paused too. Without focus, you could still click it with the mouse." },
      { q: "A health bar must stay at the top left, whatever the size of the window. Which preset?", options: ["*Top Left*", "*Full Rect*", "*Center*"], answer: 0, tag: "anchors", explain: "All anchors at 0: always the same distance from that corner." },
      { q: "Your score scrolls away when the player walks. What is missing?", options: ["A `CanvasLayer` around the interface", "A higher *Z Index*", "A container"], answer: 0, explain: "Outside a `CanvasLayer`, the label is simply a thing in the level that the camera leaves behind." },
    ] },
    { t: "exercise", id: "ex-hearts", title: "A row of hearts", task: ["Write a script for an `HBoxContainer` with `show_health(health: int, maximum: int)`. There are `maximum` hearts next to each other, and the lost ones are nearly transparent.", "It must also work when the maximum changes during the game, up or down. The picture of the heart comes from the Inspector."], hints: ["A picture in the interface is a `TextureRect`.", "Make hearts only when there are too few: `while get_child_count() < maximum`.", "`modulate.a` is the opacity. For heart `i`: is `i` smaller than `health`?"], solution: `extends HBoxContainer

@export var heart: Texture2D

func show_health(health: int, maximum: int) -> void:
	while get_child_count() < maximum:
		var icon := TextureRect.new()
		icon.texture = heart
		add_child(icon)
	for i in get_child_count():
		var icon: TextureRect = get_child(i)
		icon.visible = i < maximum
		icon.modulate.a = 1.0 if i < health else 0.25`, explainSolution: "The function always describes the **complete** picture for a given health, whatever was there before. So it can't get out of step. A container skips invisible children, so hiding is enough when the maximum goes down." },
    { t: "links", items: [["Size and anchors", "https://docs.godotengine.org/en/4.8/tutorials/ui/size_and_anchors.html", "with drawings"], ["Using containers", "https://docs.godotengine.org/en/4.8/tutorials/ui/gui_containers.html", "all containers in one overview"], ["Introduction to GUI skinning", "https://docs.godotengine.org/en/4.8/tutorials/ui/gui_skinning.html", "your own look, with themes"]] },
  ],
});

/* ================================================================ 13. resources */
Course.lessons.push({
  id: "resources",
  part: "whole",
  title: "Data apart from code",
  summary: "Twenty weapons without twenty scripts, and the trap in which all enemies share one health.",
  intro: "As soon as you have more than three enemies or items, you want the numbers out of your scripts. In Godot you make your own kind of file for that, which you fill in with the Inspector.",
  goals: ["make your own `Resource` and fill it in", "say when several objects share the same data", "make a copy at the right moment", "add content without touching code"],
  ideas: ["Make a resource `Dialogue` with a name, a portrait and an array of sentences.", "Put your levels in a list of resources, with a title, a scene and a par time.", "Let a friend who can't program make a new enemy, using only the Inspector."],
  blocks: [
    { t: "h", id: "own", text: "Your own kind of file" },
    { t: "p", text: "Pictures, sounds and scenes are **resources**: data that Godot can load and save. You can add a kind of your own [@gdresources]:" },
    { t: "code", id: "ex-weapon-data", file: "weapon_data.gd", run: false, title: "`weapon_data.gd`", code: `class_name WeaponData
extends Resource

@export var title := "Sword"
@export var damage := 5
@export_range(0.05, 5.0) var cooldown := 0.4
@export var picture: Texture2D` },
    { t: "p", text: "Right-click in the *FileSystem* dock, choose *Create New → Resource* and search for `WeaponData`. Save it as `axe.tres` and fill in the fields in the Inspector. One scene `weapon.tscn` can then be any weapon:" },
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
	hit.emit(data.damage)`, after: "A new weapon is now a new file, not new code. In the Inspector you drag `axe.tres` to the field *Data*." },
    { t: "h", id: "shared", text: "Everybody has the same one" },
    { t: "p", text: "Godot loads a resource only once. Whoever asks for it later gets **the same object** [@gdresources]. That saves memory, and it is the cause of a very confusing bug." },
    { t: "predict", id: "pre-shared", title: "Sharpening one sword", code: `extends Node

class Sword extends Resource:
	@export var damage := 5

func _ready() -> void:
	var from_shop := Sword.new()
	var ann := from_shop
	var bob: Sword = from_shop.duplicate()
	ann.damage += 3
	print("shop ", from_shop.damage)
	print("ann ", ann.damage)
	print("bob ", bob.damage)`, options: ["shop 5\nann 8\nbob 5", "shop 8\nann 8\nbob 5", "shop 8\nann 8\nbob 8"], tag: "sharing", explain: "Ann has no sword of her own: she changed the one in the shop. Everyone who gets it later has 8 damage as well. Bob has a copy." },
    { t: "p", text: "The simplest rule: **what is in the file never changes during the game**. What does change, such as current health, belongs in a variable of the node:" },
    { t: "table", head: ["In the resource (fixed)", "In the node (changes)"], rows: [
      ["maximum health", "health now"],
      ["cooldown of a weapon", "how long you still have to wait"],
      ["price in the shop", "how many you have"],
    ] },
    { t: "p", text: "Do you really want to change it for one object? Make a copy with `duplicate()`, or turn on *Local to Scene* in the resource: then each copy of the scene gets its own." },
    { t: "note", kind: "deeper", title: "A copy with shared insides", text: "`duplicate()` copies numbers and text, but arrays and other resources inside it stay shared. `duplicate(true)` copies arrays and dictionaries as well [@gdresource]." },
    { t: "h", id: "loading", text: "Loading" },
    { t: "table", head: ["How", "When it is loaded", "Use it for"], rows: [
      ["a field with `@export`", "together with the scene", "nearly everything: you see it in the Inspector"],
      ["`preload(\"res://…\")`", "together with the script", "small things that you always need"],
      ["`load(path)`", "at that line", "a path that you only know while playing"],
    ] },
    { t: "p", text: "A large level with `load` can make the game stop for a moment. `ResourceLoader.load_threaded_request` loads in the background, while you show a loading screen." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-shared", run: true, title: "All slimes die together", task: "You hit one slime, and all of them lose health. Which line gives them something shared?", code: `extends Node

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
	print(slimes[0].stats.health, " ", slimes[1].stats.health)`, line: 13, tag: "sharing", explain: "Both slimes get the same object. A copy solves it. Even better: keep `health` in the slime itself, and only the maximum in the resource.", fixed: `		slime.stats = file.duplicate()` },
    { t: "quiz", id: "q-resources", questions: [
      { q: "You want 30 kinds of enemies that only differ in numbers and pictures. What do you make?", options: ["30 scripts", "30 scenes with a copy of the script", "One scene and 30 resource files"], answer: 2, explain: "One place for the behavior, 30 small files for the differences. You repair a bug once." },
      { q: "Which value does **not** belong in `EnemyData`?", options: ["Walking speed", "Current health", "The picture"], answer: 1, tag: "sharing", explain: "It changes while playing, and it is different for each enemy." },
      { q: "Changes to a resource last until you quit, even after you restart the level. Why?", options: ["The file was overwritten", "The resource stays in memory as long as something uses it, and isn't loaded again", "`reload_current_scene` doesn't work"], answer: 1, tag: "sharing", explain: "The new level gets the same, changed object. Another reason never to change the data from a file." },
    ] },
    { t: "exercise", id: "ex-upgrade", title: "An upgrade for one weapon", file: "weapon.gd", task: ["Extend `weapon.gd` with `upgrade()`: this weapon gets 2 more damage. Other weapons with the same `data` must not notice, and the resource from the file must stay as it was.", "Upgrading twice gives 4 more. The cooldown keeps working as before."], hints: ["There are two ways: a copy of `data`, or a variable `bonus` in the weapon.", "With a copy: when do you make it? Every `upgrade` is also fine, but once is enough.", "Which of the two is easier to save in a file later?"], solution: `extends Node2D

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
	hit.emit(data.damage + bonus)`, explainSolution: "Without a copy, the rule stays simple: the file is fixed, the weapon remembers what is different about it. In a save file you then only write one number: `bonus`." },
    { t: "links", items: [["Resources", "https://docs.godotengine.org/en/4.8/tutorials/scripting/resources.html", "more about your own resources"], ["Exported properties", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/gdscript_exports.html", "sliders, lists and groups in the Inspector"]] },
  ],
});

/* ================================================================ 14. scenes */
Course.lessons.push({
  id: "scenes",
  part: "whole",
  title: "From one level to a whole game",
  summary: "Switch between title, levels and ending, and keep the score that would otherwise disappear.",
  intro: "You have a level. A game also has a beginning, an end, and something that remembers where you are. With one small script that always stays, all the pieces come together.",
  goals: ["switch scenes at a safe moment", "say what disappears and what stays", "make an autoload for what belongs to the whole game", "keep that autoload small"],
  ideas: ["Fade to black between two levels: a `ColorRect` in an autoload scene, and a tween.", "Keep the time per level, and show it on the last screen.", "Make a level select screen with a button for each level."],
  blocks: [
    { t: "h", id: "change", text: "To another scene" },
    { t: "p", text: "`get_tree().change_scene_to_file(\"res://level_2.tscn\")` throws away the whole current scene and puts the new one in its place. `reload_current_scene()` starts the same one again [@gdscenetree]." },
    { t: "p", text: "The old scene leaves the tree **immediately**; the new one appears at the end of the frame. In the lines after it, `get_tree()` gives nothing. So make it the last thing you do in a function." },
    { t: "note", kind: "warn", title: "Not from inside a collision", text: "A goal is an `Area2D`, so you call it from `body_entered`. In the middle of the physics, Godot can't throw the player away: *Removing a CollisionObject node during a physics callback is not allowed*. Add `call_deferred`, like in lesson 8: `get_tree().change_scene_to_file.call_deferred(path)`." },
    { t: "h", id: "autoload", text: "Something that stays" },
    { t: "p", text: "Everything in the old scene is gone, including the score. What belongs to the whole game goes into an **autoload**: a script or scene that Godot loads at the start and never removes [@gdautoload]. Add `game.gd` in *Project Settings → Globals → Autoload*, with the name `Game`. From then on, every script can use `Game`." },
    { t: "figure", fig: "autoload", caption: "The autoload is next to the current scene, not in it. When you switch, only the right side is replaced." },
    { t: "code", id: "ex-game", file: "game.gd", run: false, title: "`game.gd`, the autoload", code: `extends Node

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
	get_tree().change_scene_to_file.call_deferred(path)`, after: "The start button of your title screen calls `Game.start()`. There is one list with all levels, so you add level 3 in one place." },
    { t: "p", text: "The level becomes smaller. It keeps no score anymore: it only passes on what happens. Make the goal an `Area2D`:" },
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
    { t: "h", id: "small", text: "Not everything global" },
    { t: "p", text: "An autoload is tempting: everybody can reach everything. That is also the danger. When twenty scripts can change `Game.player_health`, you never find out which one did it. A good test: does it still have to exist when there is **no level** at all? The score, the settings, the music: yes. The player, the enemies, a door: no." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-scenes", questions: [
      { q: "After `reload_current_scene`, which value is back at its start value?", options: ["`Game.score`", "The position of the player", "Both"], answer: 1, tag: "survives", explain: "The player is made again together with the scene. The autoload isn't in it, so nothing happens to that." },
      { q: "Which of these belongs in an autoload?", options: ["The background music that plays on between levels", "The health of an enemy", "The camera of the level"], answer: 0, tag: "survives", explain: "In the level, the music would start again with every change of scene." },
      { q: "`change_scene_to_file(...)` and then `get_tree().paused = false`. What goes wrong?", options: ["Nothing", "This node isn't in the tree anymore, so `get_tree()` gives `null`", "The new scene is paused"], answer: 1, tag: "scene-order", explain: "Turn the lines around: first end the pause, then change the scene. Don't forget it: the pause belongs to the tree and stays on in the new scene." },
      { q: "How does the level find out that the player died?", options: ["The level checks `health` every frame", "The player emits `died` and the level is connected to it", "The player calls `get_parent().restart()`"], answer: 1, tag: "coupling", explain: "Signal up, as in lesson 3. The player scene also works in a level that does something else." },
    ] },
    { t: "exercise", id: "ex-fair", file: "game.gd", title: "No free coins", task: ["There is a leak in our game: collect coins, die on purpose, and collect them again. The level starts over, but the score stays.", "Change `game.gd`, so that after dying you have the score with which you **entered** the level."], hints: ["What do you have to remember, and when?", "There are two moments at which you enter a level for the first time: in `start` and in `next_level`.", "`restart_level` puts the remembered score back, before the scene loads again."], solution: `extends Node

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
	get_tree().change_scene_to_file.call_deferred(path)`, explainSolution: "Because all level changes go through one function, there is one place to remember the score. That is also a good moment to save, as you see in the next lesson." },
    { t: "links", items: [["Singletons (Autoload)", "https://docs.godotengine.org/en/4.8/tutorials/scripting/singletons_autoload.html", "with an example of changing scenes"], ["Autoloads versus regular nodes", "https://docs.godotengine.org/en/4.8/tutorials/best_practices/autoloads_versus_regular_nodes.html", "when you are better off without one"]] },
  ],
});

/* ================================================================ 15. saving */
Course.lessons.push({
  id: "saving",
  part: "whole",
  title: "Saving that never breaks",
  summary: "Progress and settings in a file, and what you do when that file is missing, old or damaged.",
  intro: "Losing a save file is about the worst thing you can do to a player. Writing it takes four lines. The rest of this lesson is about the day something is wrong with it.",
  goals: ["write and read a file in `user://`", "know what JSON does to your numbers", "check what you read before you use it", "keep settings apart from progress"],
  ideas: ["Save three slots, with the date and the level on the button.", "Write a small backup: copy the old file before you write a new one.", "Damage your own save file with a text editor in five ways. Does the game always start?"],
  blocks: [
    { t: "h", id: "where", text: "Where to?" },
    { t: "p", text: "`res://` is your project. In an exported game you can't write there. `user://` is a folder for your game on the player's computer, and Godot makes sure it exists [@gdpaths]. In the editor, *Project → Open User Data Folder* takes you there. In a browser, `user://` is stored by the browser itself, so it is gone when the player clears their data." },
    { t: "h", id: "json", text: "JSON" },
    { t: "p", text: "JSON is text that you can read yourself. It knows text, numbers, true, false, null, lists and dictionaries, and nothing else [@gdsaving]." },
    { t: "predict", id: "pre-json", title: "There and back again", code: `extends Node

func _ready() -> void:
	var data := {"level": 3, "place": Vector2(10, 20)}
	var text := JSON.stringify(data)
	var back: Dictionary = JSON.parse_string(text)
	print(back["level"])
	print(back["level"] is int)
	print(back["place"] is Vector2)`, options: ["3\ntrue\ntrue", "3.0\nfalse\ntrue", "3.0\nfalse\nfalse", "3\ntrue\nfalse"], tag: "json", explain: "JSON has only one kind of number, so 3 comes back as the `float` 3.0. And it doesn't know vectors: `place` has become text. Convert with `int(...)`, and save x and y separately." },
    { t: "h", id: "write", text: "Write and read" },
    { t: "p", text: "Add this to `game.gd`. The version number seems useless now, but you will be glad with it at your first update:" },
    { t: "code", id: "ex-game", file: "game.gd", run: false, title: "`game.gd`, with saving", code: `extends Node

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
	return true`, after: "The title screen calls `load_game()`. Is the answer `false`? Then hide the button *Continue*. After a successful load, *Continue* calls `Game.enter_level()`. The file closes by itself when the function ends." },
    { t: "h", id: "distrust", text: "Trust nothing you read" },
    { t: "p", text: "Why so careful? A save file can be missing (a new player), half written (the power went out), from an older version, or changed by a curious player. In all those cases the game must simply start. Notice the order: first check **everything**, and only then change `level` and `score`. So you never end up with half a loaded game." },
    { t: "note", kind: "warn", title: "Never load a stranger's .tres", text: "It seems handy to save progress as a resource with `ResourceSaver`. But a `.tres` file can contain a script, and that runs as soon as you load it. Someone who downloads a \"finished game\" from the internet would be running a stranger's program. JSON can only contain data." },
    { t: "h", id: "settings", text: "Settings" },
    { t: "p", text: "Volume and keys don't belong in the progress: a player who starts over wants to keep them. `ConfigFile` is made for it [@gdconfig]:" },
    { t: "code", id: "ex-config", title: "Settings with default values", code: `extends Node

func _ready() -> void:
	var config := ConfigFile.new()
	config.set_value("sound", "music", 0.8)
	config.save("user://settings.cfg")

	var again := ConfigFile.new()
	again.load("user://settings.cfg")
	print(again.get_value("sound", "music", 1.0))
	print(again.get_value("sound", "effects", 1.0))
	print(FileAccess.get_file_as_string("user://settings.cfg"))`, after: "The last argument of `get_value` is the default. It makes a missing file and a new setting in version 2 both harmless." },
    { t: "h", id: "when", text: "When?" },
    { t: "p", text: "At quiet moments: entering a level, a checkpoint, closing the options. Not in every frame. And do show the player that it happens: people don't dare to quit a game that says nothing." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-saving", questions: [
      { q: "It works in the editor, but saving fails in the exported game. What did you probably write?", options: ["`user://save.json`", "`res://save.json`", "`save.json` in JSON"], answer: 1, tag: "user-path", explain: "In the editor `res://` is an ordinary folder. In the exported game it is packed, and you can't write to it." },
      { q: "`match data[\"level\"]` with the branch `3:` ... After loading, `data[\"level\"]` is 3.0. What is the cleanest solution?", options: ["Convert to `int` while loading", "Compare with 3.0 everywhere", "Save the level as text"], answer: 0, tag: "json", explain: "Repair it at the border, once. In the rest of the game, `level` is then an `int` like it should be." },
      { q: "In version 2 of your game there is a new field `lives`. What happens with old save files?", options: ["They have become useless", "`data.get(\"lives\", 3)` gives them a sensible start value", "Godot adds the field"], answer: 1, tag: "trust", explain: "With a default value and a version number, you can let old files grow along." },
      { q: "Where does the setting \"screen shake off\" go?", options: ["In the save file of the level", "In a separate settings file", "In a constant"], answer: 1, explain: "It belongs to the player, not to one playthrough." },
    ] },
    { t: "exercise", id: "ex-scores", title: "High scores", task: ["Write a script with `add_score(player_name: String, points: int)` and `load_scores()`. In `scores` is always the top 5, with the highest first, and it is saved in `user://scores.json`.", "A missing or damaged file gives an empty list. Is only one entry damaged? Then skip that one and keep the rest. And `points` is always an `int`."], hints: ["`sort_custom` takes a function that says whether `a` comes before `b`.", "`slice(0, 5)` keeps the first five, also when there are fewer.", "Check each entry: is it a `Dictionary`, is the name a `String`, are the points a `float`?"], solution: `extends Node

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
			scores.append({"name": entry["name"], "points": int(entry["points"])})`, explainSolution: "`get` gives `null` for a missing field, and `null` is neither a `String` nor a `float`. So one check catches both \"missing\" and \"of the wrong kind\"." },
    { t: "links", items: [["Saving games", "https://docs.godotengine.org/en/4.8/tutorials/io/saving_games.html", "how to save a whole level full of objects"], ["File paths in Godot projects", "https://docs.godotengine.org/en/4.8/tutorials/io/data_paths.html", "where user:// is on each system"]] },
  ],
});
