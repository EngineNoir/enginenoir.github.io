/* part2.js: lessons 4 to 6 of "Godot in depth": the language, vectors, debugging. The format is explained at the top of part1.js. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 4. GDScript */
Course.lessons.push({
  id: "gdscript",
  part: "tools",
  title: "GDScript that catches your mistakes",
  summary: "Types, arrays, dictionaries and enums, and the three surprises that cost beginners an evening each.",
  intro: "You can write a whole game with `var` and `if`. But a few habits let Godot find your mistakes while you type, instead of your players while they play.",
  goals: ["give variables and functions a type, and say what you gain", "choose between an array and a dictionary", "predict when two variables share one array", "use `@onready` for child nodes"],
  ideas: ["Write a function `most_common(words: Array[String]) -> String` with a dictionary that counts.", "Replace every plain `var` in your player script by one with a type. Does Godot find something?", "Make an enum for the four seasons and a function that gives the next one, also after winter."],
  blocks: [
    { t: "h", id: "types", text: "Types: let the editor think along" },
    { t: "p", text: "A type says what a variable may hold. You write it yourself, or let Godot work it out with `:=` [@gdtyping]:" },
    { t: "code", id: "ex-types", title: "Three ways, and a function", code: `extends Node

var lives: int = 3          # you say the type
var speed := 300.0          # Godot sees a float
var anything = "no type"    # may become something else later

func heal(health: int, amount: int, maximum := 100) -> int:
	return mini(health + amount, maximum)

func _ready() -> void:
	print(heal(40, 25))
	print(heal(90, 25))
	print(heal(3, 4, 5))`, after: "`maximum := 100` is a parameter with a default value. `-> int` promises what comes back, and `-> void` that nothing does." },
    { t: "p", text: "What you get for it: mistakes are marked while you type, autocompletion knows what a variable can do, and typed code also runs faster [@gdtyping]. This course uses types everywhere." },
    { t: "bug", id: "bug-type", kind: "error", title: "Refused before it runs", task: "Godot marks an error in this script. Which line?", code: `extends Node

var coins := 0

func add_coins(amount: int) -> void:
	coins += amount

func _ready() -> void:
	add_coins("five")`, line: 9, tag: "types", explain: "`amount` must be an `int`, and `\"five\"` is text. Without the type in `add_coins`, Godot would find out only when somebody collects a coin.", fixed: `	add_coins(5)` },
    { t: "h", id: "arrays", text: "Arrays: things in order" },
    { t: "code", id: "ex-array", title: "A list of enemies", code: `extends Node

func _ready() -> void:
	var wave: Array[String] = ["slime", "bat", "slime"]
	wave.append("boss")
	print(wave[0], ", ", wave[-1], ", ", wave.size())
	print(wave.count("slime"))
	for i in wave.size():
		print(i, ": ", wave[i])`, after: "The first index is 0, and -1 is the last one. `Array[String]` refuses anything that isn't text." },
    { t: "predict", id: "pre-share", title: "Two names, how many arrays?", code: `extends Node

func _ready() -> void:
	var start_items: Array[String] = ["sword"]
	var backpack := start_items
	backpack.append("potion")
	print(start_items.size())

	var copy := start_items.duplicate()
	copy.append("map")
	print(start_items.size())`, options: ["1\n1", "1\n2", "2\n2", "2\n3"], tag: "sharing", explain: "`=` doesn't copy an array: both names mean the same one, so the potion shows up in both. `duplicate()` does make a copy. Dictionaries, nodes and resources are shared in the same way. Numbers, text and vectors are copied." },
    { t: "note", kind: "warn", title: "Don't erase from the array you loop over", text: "The items after it move up, so the loop skips one. Godot doesn't support it [@gdarray]. Make a new array instead: `alive = enemies.filter(func(e): return e.health > 0)`." },
    { t: "h", id: "dictionaries", text: "Dictionaries: things by name" },
    { t: "p", text: "Do you look something up by its place? Use an array. By a name or an id? Use a dictionary." },
    { t: "code", id: "ex-dict", title: "An inventory", code: `extends Node

var items: Dictionary[String, int] = {"coin": 12, "potion": 2}

func _ready() -> void:
	items["key"] = 1
	items["coin"] += 5
	print(items["coin"])
	print(items.get("bomb", 0))
	print("bomb" in items)
	for item in items:
		print(item, " x", items[item])`, after: "`get` gives a default when the key is missing. `items[\"bomb\"]` would be an error here. A dictionary remembers the order in which you added things." },
    { t: "h", id: "enums", text: "Names instead of numbers" },
    { t: "p", text: "Is a door open, closed or locked? With text (`\"locked\"`) one typing mistake breaks it silently. An **enum** is a list of allowed names, and `match` chooses between them [@gdscript]." },
    { t: "predict", id: "pre-enum", title: "Knocking on doors", code: `extends Node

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
	print(Door.LOCKED)`, options: ["true\ntrue\nLOCKED", "true\nfalse\n2", "false\nfalse\n2", "true\nfalse\nLOCKED"], tag: "enum", explain: "Without the key, the door stays locked. With it, the door becomes `CLOSED`, not yet `OPEN`: you have to use it once more. And an enum is only a name for a number: `OPEN` is 0, `CLOSED` 1, `LOCKED` 2. `_` catches everything else." },
    { t: "h", id: "onready", text: "Nodes: not before they are ready" },
    { t: "p", text: "Variables at the top of a script get their value when the node is made. Its children don't exist yet at that moment. `@onready` waits until just before `_ready` [@gdscript]:" },
    { t: "bug", id: "bug-onready", run: true, with: ["Score:Label"], title: "The label that isn't there", task: "There is a child called `Score`, and yet the game stops with an error in `_ready`: *Invalid assignment … on a base object of type 'null instance'*. Which line is the cause?", code: `extends Node

var label: Label = get_node_or_null("Score")

func _ready() -> void:
	label.text = "0"
	print("label says ", label.text)`, line: 3, tag: "onready", explain: "The error shows up on line 6, but the cause is on line 3: at that moment there are no children, so `label` became `null` (nothing). An error message tells you where things went wrong, not where the mistake is.", fixed: `@onready var label: Label = get_node_or_null("Score")` },
    { t: "p", text: "`$Score` is short for `get_node(\"Score\")`, so `@onready var label: Label = $Score` is what you usually write. Rename the node and the path is wrong. For nodes that you use a lot: right-click it, choose *Access as Unique Name*, and write `%Score`. Then it may also move to another place in its scene [@gdunique]." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "order", id: "ord-count", task: "Put the lines in order: a function that counts how often each word occurs.", code: `func count(words: Array[String]) -> Dictionary[String, int]:
	var result: Dictionary[String, int] = {}
	for word in words:
		result[word] = result.get(word, 0) + 1
	return result`, explain: "`get(word, 0)` makes the first time work: a word that isn't there yet counts as 0." },
    { t: "quiz", id: "q-gdscript", questions: [
      { q: "You keep the best time of each level, and levels have names. What do you use?", options: ["An array of times", "A dictionary from name to time", "One variable per level"], answer: 1, explain: "You look a time up by the name of the level. With an array you would have to remember which place belongs to which level." },
      { q: "`var speed := 300` and later `speed = 12.5`. What happens?", options: ["speed becomes 12.5", "speed becomes 12: it is an `int`", "Godot refuses the script"], answer: 1, tag: "types", explain: "`:=` saw 300, a whole number, so `speed` is an `int` and loses the .5. The editor warns about it. Write `300.0` for a speed." },
      { q: "Every enemy gets `var loot := default_loot`, an array. You add a sword to the loot of one enemy. Who drops a sword?", options: ["Only that enemy", "All of them", "Nobody"], answer: 1, tag: "sharing", explain: "They all share one array. Give each its own with `default_loot.duplicate()`." },
      { q: "When is an `@onready` variable filled in?", options: ["When the scene is saved", "Just before `_ready` runs", "The first time you use it"], answer: 1, tag: "onready", explain: "At that moment all children are in the tree, so the path can be found." },
    ] },
    { t: "exercise", id: "ex-inventory", title: "An inventory that can't go wrong", task: ["Write a script `Inventory` with `add(item: String, amount := 1)`, `take(item: String, amount := 1) -> bool`, and `count(item: String) -> int`.", "`take` returns `true` and removes the items, or returns `false` and changes **nothing** when there aren't enough. Items with a count of 0 disappear from the dictionary."], hints: ["Keep a `Dictionary[String, int]` called `items`.", "`count` is one line with `get`, and the other two can use it.", "In `take`: check first, change afterwards. That way you never have to repair anything."], solution: `class_name Inventory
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
	return items.get(item, 0)`, explainSolution: "Other scripts only use the three functions and never touch `items`. When you later add a maximum, or a signal `changed`, there is one place to do it." },
    { t: "links", items: [["GDScript reference", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/gdscript_basics.html", "every keyword, with examples"], ["Static typing in GDScript", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/static_typing.html", "more about types, casts and warnings"]] },
  ],
});

/* ================================================================ 5. vectors */
Course.lessons.push({
  id: "vectors",
  part: "tools",
  title: "Directions and smooth movement",
  summary: "The little bit of math behind aiming, chasing, following and looking, without a formula sheet.",
  intro: "Where is the player? How far? Which way do I turn? Almost every question in a game is answered with a vector: an arrow. You need about six operations.",
  goals: ["get the direction and distance from one thing to another", "keep the same speed in every direction", "follow smoothly at any frame rate", "turn towards something, and test whether it is in view"],
  ideas: ["Let a sprite follow the mouse, but stop 40 pixels away from it.", "Draw a line from the player to the mouse with `_draw` and `queue_redraw()`.", "Make a moon that circles around a planet with `Vector2.from_angle(time)`."],
  blocks: [
    { t: "h", id: "arrows", text: "A vector is an arrow" },
    { t: "p", text: "`Vector2(3, 4)` can be a place, but also a step: 3 to the right and 4 down. The arrow from A to B is **B minus A**: target minus start [@gdvector]." },
    { t: "figure", fig: "vector", caption: "The arrow from the enemy to the player. Its length is the distance; the short arrow has the same direction, with length 1." },
    { t: "code", id: "ex-vector", title: "From enemy to player", code: `extends Node

func _ready() -> void:
	var enemy := Vector2(100, 100)
	var player := Vector2(400, 500)
	var arrow := player - enemy
	print(arrow)
	print(arrow.length())
	print(arrow.normalized())
	print(enemy.direction_to(player))
	print(enemy.distance_to(player))`, after: "`normalized()` keeps the direction and makes the length 1. `direction_to` and `distance_to` do it all in one go." },
    { t: "p", text: "A direction of length 1 times a speed gives a velocity. So chasing is one line: `velocity = position.direction_to(player.position) * speed`." },
    { t: "h", id: "diagonal", text: "The diagonal that is too fast" },
    { t: "p", text: "In a game seen from above you move in two directions at once. Right gives `(1, 0)` and down gives `(0, 1)`. Together that is `(1, 1)`, an arrow with length 1.41: diagonally you are 41% faster." },
    { t: "lab", id: "lab-diagonal", lab: "diagonal", title: "Eight directions or a stick", text: "The dashed circle is the speed you want. Move the input and compare.", tryThis: ["Set both to 1. How fast do you go without a limit?", "Set x to 0.5 and y to 0, like a stick pushed halfway. Which version ignores that?", "Find an input where all three are the same."] },
    { t: "code", id: "ex-topdown", title: "Movement seen from above", run: false, code: `extends CharacterBody2D

@export var speed := 200.0

func _physics_process(_delta: float) -> void:
	var direction := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	velocity = direction * speed
	move_and_slide()`, after: "`get_vector` limits the length to 1 by itself, and keeps the half speed of a controller stick [@gdinput]. For this one, choose *Floating* as the *Motion Mode* of the body: nothing is a floor when you look from above." },
    { t: "h", id: "smooth", text: "Following smoothly" },
    { t: "p", text: "A camera or a pet that follows you should start fast and slow down when it is near. `lerp(a, b, 0.1)` goes 10% of the way from a to b. Do that every frame and you get exactly this movement [@gdinterpolation]. But 10% *per frame* is a lot more on a fast computer." },
    { t: "lab", id: "lab-smooth", lab: "smooth", title: "The same follow at two frame rates", text: "Each dot is a frame. The target is the line at the top.", tryThis: ["Compare 30 and 144 frames per second with *a fixed part per frame*.", "Choose *speed × delta*. Better, but still not the same.", "Now set 12 frames per second and a speed of 15. What goes wrong?"] },
    { t: "p", text: "The version that is right at every frame rate uses `exp`. You don't have to derive it, just copy it:" },
    { t: "code", id: "ex-smooth", title: "One second of following, at 20 frames per second", fps: 20, frames: 21, code: `extends Node2D

const FOLLOW := 5.0
var target := Vector2(1000, 0)
var frames := 0

func _process(delta: float) -> void:
	position = position.lerp(target, 1.0 - exp(-FOLLOW * delta))
	frames += 1
	if frames == 20:
		print(roundi(position.x))`, after: "At 144 frames per second the same number comes out. `FOLLOW` says how quickly it follows: higher is faster." },
    { t: "h", id: "angles", text: "Angles" },
    { t: "p", text: "Godot calculates angles in **radians**: half a turn is `PI`, about 3.14. In the Inspector you see degrees. In code you convert with `deg_to_rad` and `rad_to_deg`. Angle 0 points to the right, and because y points down, a positive angle turns clockwise." },
    { t: "predict", id: "pre-angle", title: "Which way is that?", code: `extends Node

func _ready() -> void:
	print(roundi(rad_to_deg(Vector2.RIGHT.angle())))
	print(roundi(rad_to_deg(Vector2.DOWN.angle())))
	print(roundi(rad_to_deg(Vector2.UP.angle())))`, options: ["0\n90\n-90", "0\n-90\n90", "90\n180\n0"], tag: "angles", explain: "Down is a quarter turn clockwise from the right: +90 degrees. In math class it is the other way around, because there y points up." },
    { t: "p", text: "`look_at(point)` turns a node to a point at once: its **right** side points there. So draw your sprites facing right. `rotate_toward(from, to, step)` turns bit by bit, along the shortest side." },
    { t: "note", kind: "deeper", title: "Is it in front of me?", text: "`a.dot(b)` of two arrows with length 1 is 1 when they point the same way, 0 at a right angle, and -1 when they are opposite. So `facing.dot(direction_to_player) > 0` means: in front of me. No angles needed." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-arrow", run: true, title: "The coward", task: "This enemy should run to the player, but it runs away. Which line is wrong?", code: `extends Node

func _ready() -> void:
	var enemy := Vector2(100, 0)
	var player := Vector2(300, 0)
	var direction := (enemy - player).normalized()
	enemy += direction * 50.0
	print("distance is now ", enemy.distance_to(player))`, line: 6, tag: "arrow", explain: "Target minus start: `player - enemy`. This arrow points from the player to the enemy, so away. `enemy.direction_to(player)` reads better, and you can't mix it up as easily.", fixed: `	var direction := (player - enemy).normalized()` },
    { t: "quiz", id: "q-vectors", questions: [
      { q: "What is the length of `Vector2(1, 1)`?", options: ["1", "About 1.41", "2"], answer: 1, tag: "diagonal", explain: "The square root of 1² + 1². That is why diagonal movement is too fast without `get_vector` or `normalized`." },
      { q: "A turret must know whether the player is within 300 pixels. What is enough?", options: ["`position.distance_to(player.position) < 300`", "`position.direction_to(player.position) < 300`", "`position.angle_to_point(player.position) < 300`"], answer: 0, tag: "arrow", explain: "A distance is a number. A direction is an arrow of length 1, and comparing that with 300 makes no sense." },
      { q: "`position = position.lerp(target, 0.1)` is in `_process`. On which computer does it follow faster?", options: ["On a slow one", "On a fast one", "The same on both"], answer: 1, tag: "delta", explain: "More frames per second means more steps of 10%. Use `1.0 - exp(-FOLLOW * delta)` as the last argument." },
      { q: "Your arrow sprite is drawn pointing up. After `look_at(target)` it is a quarter turn off. Why?", options: ["`look_at` points the right side at the target", "`look_at` uses degrees", "The y axis points down"], answer: 0, tag: "angles", explain: "Angle 0 is to the right. Turn the picture, or the sprite node inside its scene, by 90 degrees." },
    ] },
    { t: "exercise", id: "ex-turret", title: "A turret that turns", task: ["Write a script for a `Node2D` with a function `aim(target: Vector2, delta: float)` that turns the turret towards a point, at most `turn_speed` degrees per second and along the shortest side.", "Add `can_see(target: Vector2) -> bool`: true when the target is at most `view_distance` pixels away, and at most 30 degrees left or right of where the turret points."], hints: ["The angle you want is `global_position.direction_to(target).angle()`.", "`rotate_toward` takes the step in radians: `deg_to_rad(turn_speed) * delta`.", "`angle_difference(a, b)` gives the difference along the shortest side. It can be negative."], solution: `extends Node2D

@export var turn_speed := 90.0
@export var view_distance := 300.0

func aim(target: Vector2, delta: float) -> void:
	var wanted := global_position.direction_to(target).angle()
	global_rotation = rotate_toward(global_rotation, wanted, deg_to_rad(turn_speed) * delta)

func can_see(target: Vector2) -> bool:
	if global_position.distance_to(target) > view_distance:
		return false
	var to_target := global_position.direction_to(target).angle()
	return absf(angle_difference(global_rotation, to_target)) <= deg_to_rad(30.0)`, explainSolution: "Subtracting two angles yourself goes wrong around half a turn: from 170 to -170 degrees is only 20, not 340. `rotate_toward` and `angle_difference` take care of that." },
    { t: "links", items: [["Vector math", "https://docs.godotengine.org/en/4.8/tutorials/math/vector_math.html", "with drawings, also about the dot product"], ["Interpolation", "https://docs.godotengine.org/en/4.8/tutorials/math/interpolation.html", "more about lerp and smoothing"]] },
  ],
});

/* ================================================================ 6. debugging */
Course.lessons.push({
  id: "debugging",
  part: "tools",
  title: "Finding bugs",
  summary: "Read an error message, stop the game at the right moment, and look inside while it runs.",
  intro: "You will spend a good part of your time finding out why something doesn't work. That is normal, and you can learn it. The trick is to look instead of guess.",
  goals: ["read an error message and find the cause", "pause the game with a breakpoint and walk through the code", "inspect the running scene tree", "avoid using nodes that no longer exist"],
  ideas: ["Put a breakpoint in the jump of your player. Which value does `velocity.y` have before and after the line?", "Break your own game on purpose in three ways. Which message does each one give?", "Show the state of your player in a `Label` above their head, and hide it with a key."],
  blocks: [
    { t: "h", id: "kinds", text: "Three kinds of bugs" },
    { t: "table", head: ["Kind", "When you notice", "Where to look"], rows: [
      ["Godot can't read the script", "while you type", "the red line in the script editor"],
      ["An error while the game runs", "the game stops in the editor", "the *Debugger* panel: message, line and variables"],
      ["No error, but it does the wrong thing", "while playing", "you have to look for it: breakpoint, `print`, remote tree"],
    ] },
    { t: "h", id: "errors", text: "Read the message" },
    { t: "code", id: "ex-nil", fails: true, title: "The most common one", code: `extends Node

func _ready() -> void:
	print("before")
	var player: Node = get_node_or_null("Player")
	print(player.name)
	print("after")`, after: "*Null instance* and *Nil* both mean: nothing. The message says: you ask for the `name` of something that isn't there. So the question is not \"what is wrong with `name`?\", but \"**why is `player` empty?**\" The path is wrong, or the node isn't there yet." },
    { t: "p", text: "Notice what is missing: *after*. The function stops at the error. In the editor the whole game pauses there, but in an exported game it goes on **without the rest of that function**. Players then see strange behaviour instead of an error." },
    { t: "table", head: ["The message contains", "Usually means"], rows: [
      ["*on a base object of type 'Nil'* or *'null instance'*", "a variable is empty: wrong path, missing `@onready`, or an Inspector field you forgot to fill in"],
      ["*previously freed*", "the node was removed with `queue_free`, and you still use it"],
      ["*Node not found*", "a typing mistake in a `$Path`, or the node was renamed or moved"],
      ["*Identifier … not declared*", "a typing mistake in a name, or a variable from another function"],
    ] },
    { t: "h", id: "freed", text: "Nodes that are gone" },
    { t: "p", text: "A missile follows an enemy, and somebody else destroys that enemy. The variable `target` still exists, but the node doesn't. Ask first with `is_instance_valid` [@gdglobal]:" },
    { t: "predict", id: "pre-freed", frames: 4, title: "After queue_free", code: `extends Node

func _ready() -> void:
	var enemy := Node.new()
	add_child(enemy)
	enemy.queue_free()
	print(is_instance_valid(enemy))
	await get_tree().process_frame
	await get_tree().process_frame
	print(is_instance_valid(enemy))`, options: ["true\nfalse", "false\nfalse", "true\ntrue"], tag: "freed", explain: "`queue_free` waits until the end of the frame, so right after it the node is still there. A little later it is gone. When you need to know whether it is *about to* go: `enemy.is_queued_for_deletion()`." },
    { t: "h", id: "breakpoints", text: "Stop at the right moment" },
    { t: "p", text: "Click to the left of a line number and you get a red dot: a **breakpoint**. The game stops there, *before* it runs that line, and the *Debugger* panel shows all variables [@gddebug]. Then:" },
    { t: "list", items: ["**Step Over**: do this line and go to the next one.", "**Step Into**: go into the function that this line calls.", "**Continue**: run on until the next breakpoint.", "The *Evaluator* tab calculates anything you type, with the values of this moment."] },
    { t: "p", text: "Does it go wrong only the hundredth time? Put the breakpoint inside an `if`, with the keyword `breakpoint`:" },
    { t: "code", id: "ex-break", run: false, title: "Stop only when it goes wrong", code: `extends CharacterBody2D

func _physics_process(_delta: float) -> void:
	if velocity.y > 5000.0:
		breakpoint # how did we get this fast?
	move_and_slide()` },
    { t: "h", id: "remote", text: "Look inside the running game" },
    { t: "p", text: "While the game runs, the *Scene* dock gets two tabs: *Local* and **Remote**. Remote shows the tree as it is now, including everything your code made. Click on a node and you see its real values change in the Inspector. Did the bullets get removed? Is the enemy there at all, or only far off the screen? You see it in seconds." },
    { t: "h", id: "assert", text: "Say what you expect" },
    { t: "code", id: "ex-assert", fails: true, title: "An assumption that checks itself", code: `extends Node

@export var bullet_scene: PackedScene

func _ready() -> void:
	assert(bullet_scene != null, "Fill in bullet_scene in the Inspector")
	print("ready to shoot")`, after: "`assert` stops the game at the place where the mistake is, with a message you wrote for yourself. Without it you would get a vague *Nil* at the first shot." },
    { t: "note", kind: "warn", title: "An assert is not part of your game", text: "In an exported release build, asserts are skipped completely [@gdscriptapi]. So never put something in it that has to happen, such as `assert(save_game())`. For problems that can happen to a player, use `if` and `push_warning`." },
    { t: "h", id: "method", text: "A method that always works" },
    { t: "olist", items: ["**Make it happen every time.** What do you do exactly? Write it down.", "**Say what you expect, and what you see.** \"It doesn't work\" can't be solved.", "**Halve it.** Is the value still right in the middle of the chain? Then the mistake is behind it. Otherwise before it.", "**Change one thing at a time**, and undo what didn't help.", "**Check the repair** with the steps of 1."] },
    { t: "p", text: "Take a coin that doesn't count. The chain is: overlap → signal → level → label. One `print` in `_on_body_entered` tells you which half to look at." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-freed", run: true, frames: 5, title: "The missile that crashes", task: "This works until the target is destroyed by someone else. Then the Debugger shows *previously freed*. Which line stops the script?", code: `extends Node2D

var target := Node2D.new()

func _ready() -> void:
	target.free() # somebody else destroys it

func _process(_delta: float) -> void:
	look_at(target.position)
	print("still flying")`, line: 9, tag: "freed", explain: "The variable still points to something that is gone, so everything after this line is skipped too. Ask first with `is_instance_valid`. Decide what the missile does without a target: fly on, or look for a new one.", fixed: `	if is_instance_valid(target): look_at(target.position)` },
    { t: "quiz", id: "q-debugging", questions: [
      { q: "*Invalid access to property or key 'health' on a base object of type 'Nil'*, in the line `enemy.health -= 1`. What is empty?", options: ["`health`", "`enemy`", "The script"], answer: 1, tag: "nil", explain: "The *base object* is what stands before the dot. Find out where `enemy` should have got its value." },
      { q: "Your enemies appear, but you can't see them. What do you do first?", options: ["Rewrite the spawn code", "Look in the Remote tree whether they exist, and at which position", "Make the sprites bigger"], answer: 1, explain: "It splits the problem in two: they aren't made, or they are in the wrong place. You know which half within ten seconds." },
      { q: "An error happens in the middle of `_ready` in an exported game. What happens to the rest of that `_ready`?", options: ["It is skipped, and the game goes on", "The game quits", "Godot tries again in the next frame"], answer: 0, explain: "Everything after the error is missing: connections, start values, a score. That is why a small error can have strange effects somewhere else." },
      { q: "Which of these is a good `assert`?", options: ["`assert(file_exists)`, for a save file of the player", "`assert(max_health > 0)`, for a value in the Inspector", "`assert(add_score(5))`"], answer: 1, tag: "assert", explain: "It guards a mistake by *you*. A missing save file is normal for a new player, and the third one stops counting the score in the release build." },
    ] },
    { t: "exercise", id: "ex-healthbar", title: "Three bugs in twelve lines", task: ["This health script has three bugs. Find them with the method above, and repair them.", "Expected: damage never goes below 0, healing never above the maximum, and `died` is emitted exactly **once**, at the moment health becomes 0."], starter: `extends Node

signal died

@export var max_health := 5
var health := max_health

func damage(amount: int) -> void:
	health -= amount
	if health == 0:
		died.emit()

func heal(amount: int) -> void:
	health = max(health + amount, max_health)`, hints: ["Try it: what happens with health 1 and damage 2?", "Heal 1 with health 3 of 5. What comes out, and what did you expect?", "You set `max_health` to 8 in the Inspector. When does `health` get its value?"], solution: `extends Node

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
	health = mini(health + amount, max_health)`, explainSolution: "One: `health == 0` is never true when damage jumps over 0. Two: `max` should be `min`, a classic. Three: `health` got its value before the value from the Inspector was filled in, so it was always 5. And `died` more than once? The first line of `damage` stops that." },
    { t: "links", items: [["Overview of debugging tools", "https://docs.godotengine.org/en/4.8/tutorials/scripting/debug/overview_of_debugging_tools.html", "all options of the Debug menu"], ["Debugger panel", "https://docs.godotengine.org/en/4.8/tutorials/scripting/debug/debugger_panel.html", "every tab explained"]] },
  ],
});
