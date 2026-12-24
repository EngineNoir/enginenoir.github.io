/*
 * part1.js: lessons 1 to 3 of "Godot in depth": nodes and scripts, movement, signals.
 *
 * The format of a lesson and of its blocks is explained at the top of js/pydeep/content/part1.js.
 * What this course adds or does differently:
 *   { t: "figure", fig, caption } and { t: "lab", id, lab, title, text, tryThis? }   see js/godot/labs.js
 *   { t: "code" | "predict", ..., frames?, fps?, tree? }   tools/godot-record.js runs the script in the
 *        real engine for `frames` frames (default 2) at `fps` frames per second (default 60).
 *        tree: the nodes that all get this script, as paths ("Level/Player"); default one node "Main".
 *        run: false: only check that Godot accepts it. fails: true: a runtime error is expected, and shown.
 *        with: extra children of the node, as "Name:Type" ("%Name:Type": with a unique name).
 *   { t: "bug", ..., kind? }   "error": Godot must refuse the code. fixed: the line that replaces the
 *        wrong one; the tool checks that the repaired script is accepted.
 *        run: true: run both; the repaired script must print something else.
 *   file: the name of the script in the project. Later lessons and tests can use it (as class, scene or
 *        autoload), and a later block with the same file replaces it.
 *   lang: "gdshader": a shader. The tool lets the engine compile it.
 *   Every exercise has a test: tools/godot-tests/<lesson>.<block>.gd, see kit.gd there.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 1. nodes and the first script */
Course.lessons.push({
  id: "nodes",
  part: "first",
  title: "Nodes, scenes and your first script",
  summary: "What a Godot game is made of, when your code runs, and how to move something at the same speed on every computer.",
  intro: "A Godot game is a tree of small parts called nodes. In this lesson you build your first tree, give it a script, and meet the most common mistake in game programming.",
  goals: ["explain what a node, a scene and the scene tree are", "attach a script and say when `_ready` and `_process` run", "move a node at the same speed at any frame rate", "choose between `_process` and `_physics_process`"],
  ideas: ["Make a clock hand: a node that turns exactly once per minute. The property is `rotation_degrees`.", "Write down the scene tree of a game you know. Which parts appear more than once, and deserve a scene of their own?", "Limit your game to 10 frames per second with `Engine.max_fps = 10` in a `_ready`. What still works well, and what doesn't?"],
  blocks: [
    { t: "h", id: "tree", text: "Everything is a node" },
    { t: "p", text: "A **node** is the smallest building block. Each kind does one thing: show a picture, play a sound, detect a collision. You combine them into a tree, where every node has one parent and any number of children [@gdnodes]." },
    { t: "table", head: ["Node", "What it does"], rows: [
      ["`Node2D`", "has a position, rotation and scale in 2D; a good root for many scenes"],
      ["`Sprite2D`", "shows a picture"],
      ["`CharacterBody2D`", "a body that you move with code, and that collides"],
      ["`StaticBody2D`", "a body that stays in place, such as a floor"],
      ["`CollisionShape2D`", "gives a body or area its shape"],
      ["`Area2D`", "notices when something enters it"],
      ["`Label`", "shows text"],
    ] },
    { t: "figure", fig: "tree", caption: "The level you build in the first three lessons. When a parent moves, its children move with it." },
    { t: "p", text: "A **scene** is such a tree, saved in a file (`.tscn`). You can place a scene inside another one, as often as you like. The player is a scene, a coin is a scene, and the level that holds them is a scene too." },
    { t: "h", id: "start", text: "Your first scene" },
    { t: "olist", items: ["Create a new project in the Project Manager.", "In the *Scene* dock, choose *2D Scene* as the root. You get a `Node2D`; rename it to `Main`.", "Drag `icon.svg` from the *FileSystem* dock into the 2D view. That makes a `Sprite2D`.", "Save the scene as `main.tscn` and press **F6** to run it (**Cmd+R** on macOS)."] },
    { t: "p", text: "Now right-click the sprite in the Scene dock and choose *Attach Script* [@gdfirst]. Replace the template with this:" },
    { t: "code", id: "ex-first", title: "A first script", code: `extends Sprite2D

var lives := 3

func _ready() -> void:
	print("Hello from ", name)
	print("Lives: ", lives)`, tree: ["Icon"], after: "`extends` says which kind of node this script belongs to, so you can use everything that node has, such as `name` and `position`. `:=` makes a variable and lets Godot work out the type." },
    { t: "h", id: "ready", text: "When your code runs" },
    { t: "p", text: "You don't call `_ready` yourself: Godot does. Functions that start with an underscore are called by the engine at fixed moments [@gdvirtual]. `_ready` runs once, when the node **and all its children** are in the tree." },
    { t: "predict", id: "pre-ready", title: "Who is ready first?", tree: ["Level", "Level/Player", "Level/Player/Sprite", "Level/Coin"], code: `# This script is on four nodes:
#   Level
#     Player
#       Sprite
#     Coin
extends Node

func _ready() -> void:
	print(name)`, options: ["Level\nPlayer\nSprite\nCoin", "Sprite\nPlayer\nCoin\nLevel", "Coin\nSprite\nPlayer\nLevel", "Sprite\nCoin\nPlayer\nLevel"], tag: "ready-order", explain: "Children come before their parent, and siblings go from top to bottom [@gdnode]. Player has to wait for Sprite, and Level waits for everybody. So in the `_ready` of a parent, all children can be used." },
    { t: "h", id: "delta", text: "Movement and delta" },
    { t: "p", text: "`_process` runs once for every frame that is drawn. How often that is depends on the computer and the screen: 30, 60 or 144 times per second [@gdidle]. Its parameter `delta` is the time since the previous frame, in seconds." },
    { t: "code", id: "ex-move", title: "300 pixels per second", code: `extends Sprite2D

var speed := 300.0 # pixels per second

func _process(delta: float) -> void:
	position.x += speed * delta
	print(snappedf(position.x, 0.1))`, tree: ["Icon"], frames: 4, fps: 60, after: "At 60 frames per second, each frame moves 300 / 60 = 5 pixels. (`snappedf` rounds. Without it you see numbers like 4.99999, because a computer can't store 1/60 exactly.)" },
    { t: "p", text: "Forget `delta` and you move a fixed distance *per frame*. On your own computer that looks fine." },
    { t: "lab", id: "lab-frames", lab: "frames", title: "The same second on different computers", text: "Every stripe is one frame. Both versions were made to look right at 60 frames per second.", tryThis: ["Set 144 frames per second, a common gaming screen.", "Set 20, an old laptop.", "At 144, both lines have 144 stripes. Why do they lie closer together on the lower line?"] },
    { t: "note", kind: "deeper", text: "If a game gets very slow, Godot limits `delta`: with the default settings to 8/60 of a second, about 0.13 [@gdnode]. Below 7.5 frames per second the game slows down, instead of making huge jumps through walls." },
    { t: "h", id: "two", text: "Two process functions" },
    { t: "table", head: ["", "`_process`", "`_physics_process`"], rows: [
      ["Runs", "once per drawn frame", "at a fixed rate, 60 times per second by default"],
      ["`delta`", "changes all the time", "always the same (1/60)"],
      ["Use it for", "animation, timers, the interface", "everything that moves and collides"],
    ] },
    { t: "p", text: "Physics needs steps of equal size to be reliable, so moving a body that collides belongs in `_physics_process` [@gdidle]. You use it in the next lesson." },
    { t: "h", id: "language", text: "If you know Python" },
    { t: "p", text: "GDScript feels familiar: indentation makes blocks, and `if`, `for` and `while` look the same. A few differences matter [@gdscript]:" },
    { t: "list", items: ["You declare a variable with `var`, and a constant with `const`.", "You can fix a type: `var speed: float = 300.0`. Godot then finds mistakes before the game runs.", "`@export var speed := 300.0` puts the variable in the Inspector, so you can change it without touching the code.", "Dividing two whole numbers gives a whole number, unlike in Python."] },
    { t: "predict", id: "pre-int", title: "Half of the health", code: `extends Node

func _ready() -> void:
	var health := 7
	print(health / 2)
	print(health / 2.0)`, tag: "int-division", explain: "Both 7 and 2 are an `int`, so the remainder is dropped: 3. With 2.0 the calculation is done with `float`s: 3.5. Godot warns you about the first one in the editor." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-delta", title: "Too fast on a new screen", task: "This enemy moves nicely on the maker's laptop. A player with a 144 Hz screen says it is impossible to dodge. Which line is the cause?", code: `extends Sprite2D

var speed := 4.0

func _process(delta: float) -> void:
	position.x -= speed
	if position.x < 0:
		position.x = 1150`, line: 6, tag: "delta", explain: "The enemy moves 4 pixels per frame: 240 per second on a 60 Hz screen, 576 on a 144 Hz one. Make the speed 240 pixels per second and multiply by `delta`. The editor gives a hint here: it warns that `delta` is never used.", fixed: `	position.x -= 240.0 * delta` },
    { t: "quiz", id: "q-nodes", questions: [
      { q: "You need twenty of the same enemies in a level. What do you make?", options: ["Twenty copies of the enemy's nodes", "One enemy scene, placed twenty times", "One script with a loop that draws twenty pictures"], answer: 1, explain: "Change the scene once and all twenty change with it. That is what scenes are for." },
      { q: "Where do you move a body that has to stop at walls?", options: ["In `_ready`", "In `_process`", "In `_physics_process`"], answer: 2, tag: "process", explain: "Collisions are calculated in physics steps of equal size. `_physics_process` runs along with them." },
      { q: "A game runs at 120 frames per second. What is `delta` in `_process`, roughly?", options: ["120", "0.0083", "0.0167", "1"], answer: 1, tag: "delta", explain: "1 second / 120 frames ≈ 0.0083 seconds. 0.0167 belongs to 60 frames per second." },
      { q: "A `Level` wants to read the position of its child `Player` in its own `_ready`. Is that safe?", options: ["Yes, children are ready before their parent", "No, the player doesn't exist yet", "Only if the player is the first child"], answer: 0, tag: "ready-order", explain: "The other way around is the risky one: a child that uses its parent in `_ready` finds a parent that isn't ready yet." },
    ] },
    { t: "exercise", id: "ex-patrol", title: "A platform that patrols", task: ["Write a script for a `Node2D` that moves right from where it starts, turns around after `distance` pixels, comes back, and repeats that forever.", "Put `distance` and `speed` in the Inspector. It must take the same time at every frame rate, and never drift away from its start."], hints: ["Remember the start position in `_ready`.", "Keep a variable `direction` that is 1 or -1.", "Turn around when you are *past* an end, and put the platform exactly on that end. Otherwise it can get stuck, turning around every frame."], solution: `extends Node2D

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
		direction = 1.0`, explainSolution: "Setting the position exactly on the end is what keeps it from drifting. To carry a player, a platform needs a body: use an `AnimatableBody2D` and `_physics_process` for that." },
    { t: "links", items: [["Step by step", "https://docs.godotengine.org/en/4.8/getting_started/step_by_step/index.html", "the official introduction, with pictures of the editor"], ["GDScript reference", "https://docs.godotengine.org/en/4.8/tutorials/scripting/gdscript/gdscript_basics.html", "the whole language on one page"]] },
  ],
});

/* ================================================================ 2. movement */
Course.lessons.push({
  id: "movement",
  part: "first",
  title: "A character that runs and jumps",
  summary: "Keys, velocity, gravity and collisions, and how to design a jump instead of guessing it.",
  intro: "How a character moves decides whether a game feels good. You write the movement in a few lines, and then work out the jump you want, instead of trying numbers until it feels right.",
  goals: ["set up input actions", "move a `CharacterBody2D` with `velocity` and `move_and_slide`", "say where `delta` belongs and where it doesn't", "calculate gravity and jump speed from a height and a time"],
  ideas: ["Add running: hold a key to go 1.5 times as fast.", "Make the player fall faster than they rise, by using more gravity when `velocity.y > 0`. Many platformers do this.", "Measure the highest platform your player can reach. Does it match the lab?"],
  blocks: [
    { t: "h", id: "scene", text: "The player scene" },
    { t: "olist", items: ["Make a new scene with a `CharacterBody2D` as root. Rename it to `Player`.", "Add a `Sprite2D` with a picture. You can use `icon.svg`, but it is 128 pixels wide: set the *Scale* of the **sprite** to 0.25, which makes it 32 pixels.", "Add a `CollisionShape2D` and give it a `RectangleShape2D` of 32 by 32 in the Inspector. Change the size of the shape itself, not the scale of the node.", "Save it as `player.tscn`.", "Make a level scene: a `Node2D` called `Level`, with a `StaticBody2D` as floor that has a `CollisionShape2D` of its own. Make its shape wide, and drag `player.tscn` into the level, above the floor."] },
    { t: "note", kind: "tip", text: "Your floor has no picture yet, so you won't see it in the game. Turn on *Debug → Visible Collision Shapes* to see all shapes while you play [@gdkinematic]. It is also the quickest way to find a body without a shape, which can't collide with anything." },
    { t: "figure", fig: "axes", caption: "The origin is the top left corner, and the y axis points **down** [@gdvector]. Falling is positive, jumping is negative." },
    { t: "h", id: "input", text: "Actions, not keys" },
    { t: "p", text: "Don't ask for keys in your code, ask for **actions**. Open *Project → Project Settings → Input Map* [@gdfirst2d] and add `move_left`, `move_right` and `jump`. Give each one a key, and perhaps a controller button too. Later you can change keys without touching a script." },
    { t: "h", id: "velocity", text: "Velocity and gravity" },
    { t: "p", text: "A `CharacterBody2D` has a `velocity` in pixels per second. `move_and_slide()` moves the body by that speed and slides along whatever is in the way. It uses `delta` **by itself** [@gdcharbody]. So:" },
    { t: "list", items: ["**speed → `velocity`:** no `delta`. `velocity.x = direction * speed`", "**acceleration → change of speed:** with `delta`. `velocity.y += gravity * delta`"] },
    { t: "p", text: "Gravity is an acceleration: every second it adds speed. Godot's default is 980 pixels per second, per second [@gdsettings]." },
    { t: "h", id: "player", text: "The whole script" },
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

	move_and_slide()`, after: "`get_axis` gives -1, 0 or 1 with keys, and values in between with a controller stick. `is_on_floor` tells whether the last `move_and_slide` touched a floor. `class_name Player` gives this script a name that others can use, which you need in the next lesson." },
    { t: "p", text: "`is_action_just_pressed` is true only at the moment the key goes down. With `is_action_pressed` the player would jump again and again while you hold the key." },
    { t: "h", id: "jump", text: "Design your jump" },
    { t: "p", text: "Most people try numbers for gravity and jump speed until it feels right. It is easier to choose what you can *see*: how high, and how long until the top. For something thrown straight up, school physics gives:" },
    { t: "list", items: ["**jump speed = 2 × height / time**", "**gravity = 2 × height / time²**"] },
    { t: "lab", id: "lab-jump", lab: "jump", title: "From a feeling to numbers", text: "Choose a height and a time. Copy `jump_velocity` and `gravity` to the Inspector of your player.", tryThis: ["The script uses 120 pixels in 0.4 seconds. Check its numbers.", "Keep the height and halve the time. What happens to gravity?", "Make a jump that crosses a gap of 200 pixels, but is not higher than 80."] },
    { t: "note", kind: "deeper", text: "The height really reached is a little more than the formula says. The formula describes a smooth movement, and the game takes 60 steps per second. The lab calculates those steps the way the script does, and matches the real engine to within a pixel." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "predict", id: "pre-toward", title: "Slowing down", code: `extends Node

func _ready() -> void:
	var speed_x := 250.0
	for step in 4:
		speed_x = move_toward(speed_x, 0.0, 100.0)
		print(speed_x)`, explain: "`move_toward` goes to the target in steps of at most 100, and never past it. The last step is only 50, and then it stays at 0. It is a good way to let a character slide to a stop." },
    { t: "bug", id: "bug-velocity", title: "The player crawls", task: "The player hardly moves: about 5 pixels per second. Which line is the cause?", code: `extends CharacterBody2D

var speed := 300.0

func _physics_process(delta: float) -> void:
	var direction := Input.get_axis("move_left", "move_right")
	velocity.x = direction * speed * delta
	move_and_slide()`, line: 7, tag: "velocity-delta", explain: "`velocity` is in pixels per second, and `move_and_slide` multiplies by `delta` itself. Here it happens twice: 300 / 60 = 5 pixels per second.", fixed: `	velocity.x = direction * speed` },
    { t: "quiz", id: "q-movement", questions: [
      { q: "Which line belongs in a jump?", options: ["`velocity.y = 600`", "`velocity.y = -600`", "`position.y = -600`"], answer: 1, tag: "y-down", explain: "Up is negative y. And you set the speed, not the position: that would send the player straight to one spot." },
      { q: "You keep the time to the top and make the jump twice as high. What happens to gravity?", options: ["It stays the same", "It doubles", "It becomes four times as strong"], answer: 1, explain: "gravity = 2 × height / time². Twice the height gives twice the gravity. Halving the *time* makes it four times as strong." },
      { q: "The player jumps again and again while you hold the key. What is in the script?", options: ["`is_action_pressed`", "`is_action_just_pressed`", "`get_axis`"], answer: 0, tag: "just-pressed", explain: "`is_action_pressed` is true as long as the key is down, so there is a new jump at every landing." },
      { q: "Your player falls straight through the floor. What do you check first?", options: ["Whether gravity is too strong", "Whether both the player and the floor have a collision shape", "Whether the picture is big enough"], answer: 1, explain: "The picture has nothing to do with collisions. Turn on *Visible Collision Shapes* and you see at once what is missing." },
    ] },
    { t: "exercise", id: "ex-coyote", title: "Forgive the player", task: ["Players press jump a moment too late: they have just run off the edge. Good platformers allow it for a very short time. That is called **coyote time**.", "Change `player.gd`: until 0.1 seconds after leaving the floor, jumping still works. Make sure this never gives a second jump in the air."], hints: ["Keep a variable `coyote_left`: the time in which a jump is still allowed.", "On the floor you set it to 0.1. In the air you subtract `delta`.", "What should `coyote_left` be right after a jump?"], solution: `class_name Player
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

	move_and_slide()`, explainSolution: "Without `coyote_left = 0.0` you could jump twice within a tenth of a second. The counterpart is called *jump buffering*: remember a press that came just *before* landing. It works the same way, with a second timer." },
    { t: "links", items: [["Using CharacterBody2D", "https://docs.godotengine.org/en/4.8/tutorials/physics/using_character_body_2d.html", "more ways to move and collide"], ["2D movement overview", "https://docs.godotengine.org/en/4.8/tutorials/2d/2d_movement.html", "for games seen from above"]] },
  ],
});

/* ================================================================ 3. signals */
Course.lessons.push({
  id: "signals",
  part: "first",
  title: "Signals: coins that report",
  summary: "Collect coins and show a score, without the parts of your game getting tangled up.",
  intro: "A coin is picked up, so the score has to go up. Who tells whom? The answer decides whether you can still change your game in a month.",
  goals: ["make a scene that you can use many times", "define, emit and connect a signal", "explain \"call down, signal up\"", "update text on the screen from the level"],
  ideas: ["Make a big coin worth 5. You only need the Inspector.", "Let the coin bob up and down with `sin(time * 4.0) * 5.0`.", "Make a button that opens a door in another part of the level. Which node connects the two?"],
  blocks: [
    { t: "h", id: "idea", text: "Who knows whom?" },
    { t: "p", text: "The quick way is to let the coin find the score label and change it. That works, until you use the coin in a level without a score, or rename the label. The coin then breaks because of something that is none of its business." },
    { t: "figure", fig: "messages", caption: "The coin only says *I was collected*. The level listens, counts, and tells the HUD what to show." },
    { t: "p", text: "A **signal** is a message that a node sends without knowing who listens [@gdsignals]. A good rule of thumb is **call down, signal up**: a node may call functions of its children, and reports to the outside with a signal. Scenes that need nothing from their surroundings can be used anywhere [@gdorg]." },
    { t: "predict", id: "pre-emit", title: "What comes first?", code: `extends Node

signal collected(value: int)

func _ready() -> void:
	collected.connect(_on_collected)
	print("before")
	collected.emit(5)
	print("after")

func _on_collected(value: int) -> void:
	print("got ", value)`, options: ["before\nafter\ngot 5", "before\ngot 5\nafter", "got 5\nbefore\nafter"], tag: "signal-now", explain: "Emitting a signal calls the connected functions right away, one after the other. Only then does the sender go on with its next line." },
    { t: "h", id: "coin", text: "The coin" },
    { t: "p", text: "Make a scene with an `Area2D` as root, called `Coin`, with a `Sprite2D` and a `CollisionShape2D`. An `Area2D` doesn't stop anything; it notices what enters [@gdarea]." },
    { t: "code", id: "ex-coin", file: "coin.gd", title: "`coin.gd`", run: false, code: `extends Area2D

signal collected(value: int)

@export var value := 1

func _ready() -> void:
	body_entered.connect(_on_body_entered)

func _on_body_entered(body: Node2D) -> void:
	if body is Player:
		collected.emit(value)
		queue_free()`, after: "`body_entered` is a signal that every `Area2D` already has. `collected` is your own. `is Player` works because of `class_name Player` in the previous lesson: an enemy that walks through the coin doesn't collect it." },
    { t: "note", kind: "warn", title: "No parentheses", text: "Write `connect(_on_body_entered)`, not `connect(_on_body_entered())`. You hand over the function itself, so that it can be called *later*. With parentheses you call it now." },
    { t: "p", text: "You can also connect in the editor, in the *Signals* dock next to the Inspector. Connections in code are easier to find back, and they are the only way for nodes that you create while the game runs." },
    { t: "p", text: "`queue_free()` removes the node at the **end** of the frame [@gdnode]. The rest of your function still runs safely." },
    { t: "h", id: "hud", text: "The score on the screen" },
    { t: "p", text: "Make a scene with a `CanvasLayer` as root, called `HUD`, and a `Label` in it called `Score`. A `CanvasLayer` stays in place when the camera moves." },
    { t: "code", id: "ex-hud", file: "hud.gd", title: "`hud.gd`", run: false, code: `extends CanvasLayer

func show_score(score: int) -> void:
	$Score.text = "Coins: %d" % score`, after: "`$Score` finds the child with that name. The rest of the game doesn't need to know that there is a label: it calls `show_score`." },
    { t: "h", id: "level", text: "The level connects everything" },
    { t: "p", text: "Add to your `Level` scene: `hud.tscn`, and a `Node2D` called `Coins` with as many copies of `coin.tscn` in it as you like. Attach this script to `Level`:" },
    { t: "code", id: "ex-level", file: "level.gd", title: "`level.gd`", run: false, code: `extends Node2D

var score := 0

func _ready() -> void:
	for coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)
	$HUD.show_score(score)

func _on_coin_collected(value: int) -> void:
	score += value
	$HUD.show_score(score)`, after: "Add a coin in the editor and it counts, without a new line of code. This works because children are ready before their parent: when this `_ready` runs, all coins are there." },
    { t: "p", text: "That's the whole level. Run it with **F5** and choose `level.tscn` as the main scene." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-connect", kind: "error", title: "Godot refuses this script", task: "This spike should hurt the player, but Godot marks an error. Which line is wrong?", code: `extends Area2D

signal touched

func _ready() -> void:
	body_entered.connect(_on_body_entered())

func _on_body_entered(_body: Node2D) -> void:
	touched.emit()`, line: 6, tag: "connect-call", explain: "The parentheses call the function immediately, without the body it needs, and there is no result to connect. Hand over the function itself.", fixed: `	body_entered.connect(_on_body_entered)` },
    { t: "quiz", id: "q-signals", questions: [
      { q: "An enemy dies, and a sound must play, the score must go up and a door must open. What does the enemy do?", options: ["It finds the sound player, the score and the door, and calls all three", "It emits one signal, such as `died`", "It checks every frame whether the door is open"], answer: 1, tag: "coupling", explain: "The enemy reports what happened. Who does something with it is decided one level up. You can add a fourth reaction without touching the enemy." },
      { q: "May the level call `$HUD.show_score(score)`?", options: ["Yes, the HUD is its child", "No, that must also be a signal", "Only from `_ready`"], answer: 0, tag: "coupling", explain: "Calling down is fine: the level put the HUD there itself, so it knows that it exists." },
      { q: "You add coins with code while the game runs, and they don't count. Why?", options: ["`_ready` of the level ran before they existed, so nobody connected them", "Signals only work for nodes made in the editor", "They have no `value`"], answer: 0, explain: "The loop in `_ready` only sees the coins of that moment. Connect a new coin right after you create it, before it can be collected." },
      { q: "What does `queue_free()` do?", options: ["It removes the node immediately, in the middle of the function", "It removes the node at the end of the frame", "It hides the node"], answer: 1, explain: "That makes it safe to remove yourself while your own function is still running." },
    ] },
    { t: "exercise", id: "ex-goal", file: "level.gd", title: "A goal that opens", task: ["Add a node called `Goal` to the level that is invisible at first. When the last coin has been collected, it appears.", "Change only `level.gd`. It must work with any number of coins, also when some are worth more than 1."], hints: ["The score doesn't tell you how many coins are left when a coin can be worth 5.", "Count the coins in `_ready`, and subtract one for each coin.", "Every 2D node has a property `visible`. What should happen in a level without coins?"], solution: `extends Node2D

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
	$Goal.visible = coins_left == 0`, explainSolution: "Asking `$Coins.get_child_count() == 0` here seems shorter, but it is wrong: the coin is only removed at the end of the frame, so the last coin is still counted." },
    { t: "links", items: [["Using signals", "https://docs.godotengine.org/en/4.8/getting_started/step_by_step/signals.html", "also shows how to connect in the editor"], ["Scene organization", "https://docs.godotengine.org/en/4.8/tutorials/best_practices/scene_organization.html", "more about scenes that stand on their own"]] },
  ],
});
