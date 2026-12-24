/* part5.js: lessons 16 to 19 of "Godot in depth": 3D, shaders, speed, publishing. The format is explained at the top of part1.js. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 16. 3D */
Course.lessons.push({
  id: "threed",
  part: "further",
  title: "The step to 3D",
  summary: "Almost everything you know still works. What is different: up is up, distances are in meters, and light matters.",
  intro: "Nodes, scenes, signals and states are the same in 3D. In this lesson you learn the few things that are different, and build a character that walks and looks around.",
  goals: ["name the three axes, and which way is forward", "make a small 3D scene with light and a camera", "move relative to where somebody is looking", "say when 2D is the better choice"],
  ideas: ["Build your own street from boxes, with the right sizes in meters.", "Rebuild the coin of lesson 3 in 3D. How many lines do you have to change?", "Put the camera on a `SpringArm3D`, so that it doesn't go through walls."],
  blocks: [
    { t: "h", id: "axes", text: "Three axes" },
    { t: "figure", fig: "axes3d", caption: "In 3D, y points **up**. Forward is **negative z**. One unit is one meter [@gd3d]." },
    { t: "table", head: ["2D", "3D", "Mind the difference"], rows: [
      ["`Node2D`", "`Node3D`", "`position` is a `Vector3`"],
      ["`Sprite2D`", "`MeshInstance3D`", "a shape with a material"],
      ["`CharacterBody2D`", "`CharacterBody3D`", "gravity is 9.8, and jumping is now **positive** y"],
      ["`Camera2D`", "`Camera3D`", "without a camera you see nothing"],
      ["", "`DirectionalLight3D`", "the sun: without light everything is dark"],
      ["", "`WorldEnvironment`", "the sky and the light that comes from everywhere"],
    ] },
    { t: "h", id: "scene", text: "A first scene" },
    { t: "olist", items: ["Make a scene with a `Node3D` as root.", "Click the button with the three dots above the 3D view (*Edit Sun and Environment settings*), and choose *Add Sun to Scene* and *Add Environment to Scene*.", "Floor: a `StaticBody3D` with a `CollisionShape3D` (a `BoxShape3D` of 20 × 1 × 20) and a `MeshInstance3D` with a `BoxMesh` of the same size.", "Player: a `CharacterBody3D` with a `CollisionShape3D` (a `CapsuleShape3D`), and a `Camera3D` at eye height."] },
    { t: "p", text: "Real models come from Blender or a free collection. Godot imports glTF files (`.glb`) directly." },
    { t: "h", id: "forward", text: "Forward depends on who you ask" },
    { t: "p", text: "In 2D, right was always right. In 3D the character turns, and *forward* must be **its** forward. Every node has a `basis`: three arrows that say where its own right, up and back point [@gdtransforms]. `basis * vector` turns a direction \"as I see it\" into a direction in the world." },
    { t: "predict", id: "pre-basis", title: "A quarter turn to the left", code: `extends Node3D

func _ready() -> void:
	print(-basis.z.round())
	rotate_y(deg_to_rad(90))
	print(-basis.z.round())
	print((basis * Vector3(1, 0, 0)).round())`, options: ["(0.0, 0.0, -1.0)\n(-1.0, 0.0, 0.0)\n(0.0, 0.0, -1.0)", "(0.0, 0.0, 1.0)\n(1.0, 0.0, 0.0)\n(1.0, 0.0, 0.0)", "(0.0, 0.0, -1.0)\n(1.0, 0.0, 0.0)\n(0.0, 0.0, 1.0)"], tag: "forward", explain: "Seen from above, a positive angle around y turns to the left. So forward was -z and becomes -x. And its own right is now where forward used to be: -z." },
    { t: "h", id: "player", text: "Walking and looking" },
    { t: "p", text: "Add the actions `move_forward` and `move_back`. Turning left and right is done by the whole body; looking up and down only by the camera:" },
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
	move_and_slide()`, after: "Compare it with `player.gd` from lesson 2: the same steps in the same order. New are the captured mouse (it disappears and can't leave the window), and `clampf`, so that you can't tip over backwards. Set `mouse_mode` back to `MOUSE_MODE_VISIBLE` in your pause menu, or nobody can click anything." },
    { t: "note", kind: "tip", title: "No delta for the mouse", text: "`screen_relative` is the distance the mouse has **already** moved. That is not a speed, so don't multiply it by `delta`. With a controller stick you do have to." },
    { t: "h", id: "rotation", text: "Turning without headaches" },
    { t: "p", text: "Rotations around several axes influence each other: first tilting and then turning isn't the same as the other way around. Prevent the trouble by giving each axis its own node, as above: the body for left and right, the camera for up and down. For everything else there are `look_at` and `Basis.slerp`. Avoid adding up all three angles of `rotation` yourself [@gdtransforms]." },
    { t: "h", id: "choice", text: "2D or 3D?" },
    { t: "p", text: "3D isn't \"the real thing\", and 2D isn't \"for beginners\". A 3D game asks for more: models, light, a camera that never gets stuck. Do you want to finish your first game? Make it small, and choose 2D unless your idea really needs the depth." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-forward", run: true, title: "Always to the north", task: "The character turns, but `W` always walks in the same direction of the world. Which line forgets where they are looking?", code: `extends Node3D

func walk(input: Vector2) -> Vector3:
	return Vector3(input.x, 0, input.y)

func _ready() -> void:
	rotate_y(deg_to_rad(90))
	print(walk(Vector2(0, -1)).round())`, line: 4, tag: "forward", explain: "This is a direction in the world. Multiply it by your own `basis` and it becomes a direction as the character sees it.", fixed: `	return basis * Vector3(input.x, 0, input.y)` },
    { t: "quiz", id: "q-threed", questions: [
      { q: "Your first 3D scene stays grey and empty when you press F6. What do you check first?", options: ["Whether there is a `Camera3D` that looks at something", "Whether the mesh has a collision shape", "The gravity"], answer: 0, explain: "In the editor you look through the camera of the editor. The game needs one of its own." },
      { q: "Your player jumps with `velocity.y = -5` and is stuck to the floor. Why?", options: ["In 3D, up is positive", "5 is too little", "Gravity is missing"], answer: 0, tag: "y-down", explain: "Exactly the other way around from 2D." },
      { q: "You make a door of 200 × 300 units. What do you see?", options: ["An ordinary door", "A gigantic wall", "Nothing"], answer: 1, explain: "One unit is a meter. A door is about 0.9 × 2.1. With the wrong scale, gravity and light also feel wrong." },
    ] },
    { t: "exercise", id: "ex-third", title: "Walk where the camera looks", task: ["In a game where you see your character from behind, *forward* means: away from the camera. Write a script for a `CharacterBody3D` with a field `camera: Camera3D`.", "Forward walks away from the camera, at 5 meters per second, also when the camera looks steeply down. The character turns to where it is walking, and keeps that direction when it stops. Gravity and jumping aren't needed."], hints: ["With `camera.global_basis * …` you also get the tilt: then forward partly goes into the ground, and you walk slower.", "You only need the turn around y: `camera.global_rotation.y`.", "`Vector3(…).rotated(Vector3.UP, angle)`, and `look_at(global_position + direction)` to turn."], solution: `extends CharacterBody3D

@export var speed := 5.0
@export var camera: Camera3D

func _physics_process(_delta: float) -> void:
	var input := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var direction := Vector3(input.x, 0, input.y).rotated(Vector3.UP, camera.global_rotation.y)
	velocity.x = direction.x * speed
	velocity.z = direction.z * speed
	move_and_slide()
	if direction.length() > 0.01:
		look_at(global_position + direction)`, explainSolution: "`look_at` can't do anything with a point at exactly its own position. The `if` prevents that, and it also makes the character keep its direction when it stops. Turning more smoothly? Use `rotate_toward` for `rotation.y`, as with the turret of lesson 5." },
    { t: "links", items: [["Introduction to 3D", "https://docs.godotengine.org/en/4.8/tutorials/3d/introduction_to_3d.html", "the 3D editor, with pictures"], ["Your first 3D game", "https://docs.godotengine.org/en/4.8/getting_started/first_3d_game/index.html", "a complete small game, step by step"]] },
  ],
});

/* ================================================================ 17. shaders */
Course.lessons.push({
  id: "shaders",
  part: "further",
  title: "Shaders: a program for every pixel",
  summary: "White flashes, waving flags and grey screens, with a few lines that run on the graphics card.",
  intro: "A shader is a small program that decides the color of each pixel. It looks like magic, but it always comes down to one question: *what color am I, here?*",
  goals: ["read a simple 2D shader", "use `UV` to know where you are", "set a value from GDScript, for one object", "find the most common mistakes"],
  ideas: ["Make a health bar in the shape of a ring, with `atan` and `step`.", "Let water move: shift the `UV` with a sine of `TIME`.", "Take a shader from [Godot Shaders](https://godotshaders.com/) and explain every line of it to yourself."],
  blocks: [
    { t: "h", id: "idea", text: "Everybody at the same time" },
    { t: "p", text: "In GDScript, *you* walk past the pixels one by one. In a shader you write what **one** pixel does, and the graphics card runs that for all of them at once. So a pixel doesn't know what its neighbor is doing, and it remembers nothing of the previous frame." },
    { t: "p", text: "Choose *New ShaderMaterial* at *Material* of a sprite, and in it a new shader. The simplest one [@gdshader2d]:" },
    { t: "code", id: "ex-first", lang: "gdshader", run: false, title: "Everything orange", code: `shader_type canvas_item;

void fragment() {
	COLOR = vec4(1.0, 0.5, 0.0, 1.0);
}`, after: "`canvas_item` means: for 2D. `fragment` runs for every pixel. A `vec4` is four numbers: red, green, blue and opacity, from 0 to 1. Unlike in GDScript, there are semicolons and braces, and you always write `1.0` for a `float`." },
    { t: "h", id: "uv", text: "UV: where am I?" },
    { t: "p", text: "`UV` is the place within the picture: `(0, 0)` at the top left, `(1, 1)` at the bottom right. Calculate a color from it, and you are drawing with math." },
    { t: "lab", id: "lab-pixels", lab: "pixels", title: "What color am I?", text: "Every square is one pixel. All of them run the same line.", tryThis: ["Start with *UV as a color*. Why is the top right red and the bottom left green?", "Compare *step* and *smoothstep*, and move the value.", "Make the circle bigger. Which part of the line does that?"] },
    { t: "table", head: ["Function", "Does"], rows: [
      ["`step(a, x)`", "0 if x is less than a, otherwise 1: a hard edge"],
      ["`smoothstep(a, b, x)`", "from 0 to 1 between a and b: a soft edge"],
      ["`mix(a, b, t)`", "a mixture; what is called `lerp` in GDScript"],
      ["`distance(p, q)`", "the distance between two points: circles"],
      ["`texture(TEXTURE, UV)`", "the color of the picture at that place"],
    ] },
    { t: "h", id: "uniform", text: "A knob on the outside" },
    { t: "p", text: "A `uniform` is a value that you set from outside, in the Inspector or in code. With this one, an enemy flashes white when it is hit:" },
    { t: "code", id: "ex-flash", lang: "gdshader", file: "flash.gdshader", run: false, title: "`flash.gdshader`", code: `shader_type canvas_item;

instance uniform float flash : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	COLOR.rgb = mix(COLOR.rgb, vec3(1.0), flash);
}`, after: "`COLOR` already contains the color of the picture. We only change `rgb`, so the transparent edge stays transparent. `vec3(1.0)` is white." },
    { t: "code", id: "ex-flash-gd", run: false, title: "Flashing from GDScript", code: `extends Sprite2D

func flash() -> void:
	var tween := create_tween()
	tween.tween_method(set_flash, 1.0, 0.0, 0.2)

func set_flash(amount: float) -> void:
	set_instance_shader_parameter("flash", amount)`, after: "`tween_method` calls a function with a value that goes from 1 to 0 in 0.2 seconds." },
    { t: "note", kind: "warn", title: "All enemies flash", text: "A material is a resource, and so it is shared (lesson 13). An ordinary `uniform` changes for everybody who uses the material. With `instance uniform`, each node has its own value, and they can still be drawn with one material [@gdshaderlang]." },
    { t: "h", id: "time", text: "Movement with TIME" },
    { t: "code", id: "ex-wave", lang: "gdshader", run: false, title: "A waving flag", code: `shader_type canvas_item;

uniform float strength = 0.03;

void fragment() {
	vec2 place = UV;
	place.y += sin(UV.x * 10.0 + TIME * 4.0) * strength * UV.x;
	COLOR = texture(TEXTURE, place);
}`, after: "We don't move the pixel, we look up the color **somewhere else**. `* UV.x` makes the wave small on the left, where the flag hangs on its pole. `TIME` is in seconds." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-int", kind: "error", lang: "gdshader", title: "Godot refuses this shader", task: "The picture should become more transparent towards the right. Which line is wrong?", code: `shader_type canvas_item;

void fragment() {
	float visible_part = 1 - UV.x;
	COLOR.a *= visible_part;
}`, line: 4, tag: "shader-float", explain: "`1` is a whole number and `UV.x` is a `float`, and a shader never mixes them by itself. Write `1.0`. This is the first thing to check when a shader gives an error.", fixed: `	float visible_part = 1.0 - UV.x;` },
    { t: "quiz", id: "q-shaders", questions: [
      { q: "What does `COLOR = vec4(UV.x, UV.x, UV.x, 1.0);` draw?", options: ["From black on the left to white on the right", "From black at the top to white at the bottom", "Red stripes"], answer: 0, tag: "uv", explain: "On the left `UV.x` is 0: no red, green or blue. On the right all three are 1: white." },
      { q: "You want to turn the left half of a picture black. Which line do you need?", options: ["`COLOR.rgb *= step(0.5, UV.x);`", "`COLOR.rgb *= UV.x;`", "`COLOR.rgb *= step(UV.x, 0.5);`"], answer: 0, tag: "uv", explain: "`step(0.5, UV.x)` is 0 on the left and 1 on the right. The last one is the other way around, so there the right half becomes black." },
      { q: "Can a pixel in a shader remember what color it was in the previous frame?", options: ["Yes, in a variable at the top", "No, each frame starts from nothing", "Yes, with `TIME`"], answer: 1, explain: "You calculate everything from the place, the time and the uniforms. If you need a memory, keep it in GDScript and pass it on as a uniform." },
      { q: "One slime is hit and all slimes turn white. What do you change?", options: ["`uniform` to `instance uniform`", "The name of the uniform", "The speed of the tween"], answer: 0, tag: "sharing", explain: "The material is shared. With an instance uniform you set the value for one node." },
    ] },
    { t: "exercise", id: "ex-grey", lang: "gdshader", title: "The world turns grey", task: ["Write a 2D shader with a uniform `amount` from 0 to 1. At 0 the picture is normal, at 1 completely grey, and in between a mixture. Transparent parts stay transparent.", "Simply taking the average of red, green and blue looks wrong: our eyes find green much brighter than blue. Use the weights 0.299, 0.587 and 0.114."], hints: ["Calculate one number: `grey`.", "`dot(COLOR.rgb, vec3(0.299, 0.587, 0.114))` does the multiplying and adding in one go.", "`vec3(grey)` is grey as a color. Then `mix`."], solution: `shader_type canvas_item;

uniform float amount : hint_range(0.0, 1.0) = 1.0;

void fragment() {
	float grey = dot(COLOR.rgb, vec3(0.299, 0.587, 0.114));
	COLOR.rgb = mix(COLOR.rgb, vec3(grey), amount);
}`, explainSolution: "Useful for a button that is disabled, or a level that loses its color when you have one life left. For the whole screen at once, you read the screen instead of the picture: look up *screen-reading shaders*." },
    { t: "links", items: [["Your first 2D shader", "https://docs.godotengine.org/en/4.8/tutorials/shaders/your_first_shader/your_first_2d_shader.html", "the official introduction"], ["The Book of Shaders", "https://thebookofshaders.com/", "a lovely course about drawing with math"]] },
  ],
});

/* ================================================================ 18. performance */
Course.lessons.push({
  id: "performance",
  part: "further",
  title: "Fast enough",
  summary: "Measure where the time goes, solve the right problem, and stop bullets from flying through walls.",
  intro: "Your game stutters. The temptation is to start rewriting code. Don't: the cause is almost never where you think. First measure, then change one thing.",
  goals: ["calculate how much time you have per frame", "find the slow part with the profiler", "recognize work that grows too fast", "explain why fast things go through walls, and prevent it"],
  ideas: ["Add enemies until your game drops below 60 frames per second. How many is that? What does the profiler say?", "Test your game on the oldest computer you can find.", "Set *Physics Ticks per Second* to 10, once with and once without physics interpolation."],
  blocks: [
    { t: "h", id: "budget", text: "Your budget: 16.7 milliseconds" },
    { t: "p", text: "At 60 frames per second, everything has to fit in 1000 / 60 = 16.7 milliseconds: scripts, physics and drawing. At 144 it is only 6.9. So count in **milliseconds**, not in frames per second: from 60 to 50 costs 3.3 ms, from 200 to 190 only 0.3 ms." },
    { t: "h", id: "measure", text: "Measure first" },
    { t: "list", items: ["The *Profiler* tab in the Debugger: which functions take how much time. Look at a frame in which it stutters [@gdprofiler].", "The *Monitors* tab: graphs of the number of nodes, the memory, the drawing. Does the number of nodes keep going up? Then you forget to clean something up.", "The *Visual Profiler* tab: how much time the drawing takes, on the processor and the graphics card."] },
    { t: "p", text: "Do you want to time one piece of your own code? Use the clock in microseconds:" },
    { t: "code", id: "ex-time", title: "How long does this take?", output: "4950\nthat took 21 microseconds", varies: "Output (the time will be different for you)", code: `extends Node

func _ready() -> void:
	var start := Time.get_ticks_usec()
	var total := 0
	for i in 100:
		total += i
	var used := Time.get_ticks_usec() - start
	print(total)
	print("that took ", used, " microseconds")` },
    { t: "p", text: "A quick test for where the problem is: make the window very small. Is the game faster now? Then the **drawing** is the slow part, and rewriting your scripts won't help at all." },
    { t: "h", id: "growth", text: "Work that explodes" },
    { t: "predict", id: "pre-pairs", title: "Everybody looks at everybody", code: `extends Node

func checks(enemies: int) -> int:
	var count := 0
	for a in enemies:
		for b in enemies:
			if a != b:
				count += 1
	return count

func _ready() -> void:
	print(checks(10))
	print(checks(100))`, options: ["10\n100", "90\n900", "90\n9900", "100\n1000"], tag: "growth", explain: "Ten times as many enemies, but 110 times as much work. With 1000 enemies there would be almost a million checks, in every frame. That is why something works fine in a test level and stutters in the real one." },
    { t: "p", text: "Ways out, from easy to hard:" },
    { t: "olist", items: ["**Do it less often.** An enemy doesn't have to look for you 60 times per second. A `Timer` of 0.2 seconds saves 90%, and nobody notices.", "**Don't do it when nobody sees it.** A `VisibleOnScreenEnabler2D` pauses its node when it is off the screen.", "**Let the engine search.** An `Area2D` with the right mask already knows who is near.", "**React instead of asking.** A signal costs nothing as long as nothing happens. Checking every frame whether something has changed does."] },
    { t: "note", kind: "tip", title: "Many of the same", text: "Thousands of blades of grass or bullets as separate nodes is heavy: every node has a cost [@gdcpu]. Draw them with one `MultiMeshInstance2D` or with particles." },
    { t: "h", id: "tunnel", text: "Bullets through walls" },
    { t: "p", text: "Physics jumps in steps. A bullet of 3000 pixels per second moves 50 pixels per tick. If the wall is 16 thick, the bullet is before the wall in one tick and behind it in the next. It never touched it. That is called **tunneling** [@gdtunnel]." },
    { t: "lab", id: "lab-tunnel", lab: "tunnel", title: "Hit or miss?", text: "The dots are the places of the bullet, one per tick. The bullet is 8 pixels wide, and it is an `Area2D` that you move yourself.", tryThis: ["Find the highest speed that never misses at 60 ticks.", "Double the ticks per second. How much faster can you go now?", "Choose a speed that sometimes hits, and move the starting point."] },
    { t: "p", text: "This happens with everything that you move yourself by changing `position`. A `CharacterBody2D` doesn't have the problem: `move_and_slide` checks the whole path. For a `RigidBody2D` you turn on *Continuous CD*. For bullets, a ray is the best solution: you make one in the exercise." },
    { t: "h", id: "smooth", text: "Jerky on a fast screen" },
    { t: "p", text: "Physics runs 60 times per second, and a modern screen draws 144 times. Then your player stands still in most of the frames, and that looks jerky. Turn on *Project Settings → Physics → Common → Physics Interpolation*: Godot then draws the places in between [@gdphysinterp]. Two conditions: move everything in `_physics_process`, and call `reset_physics_interpolation()` after you teleport something." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-performance", questions: [
      { q: "The profiler shows: scripts 2 ms, physics 1 ms, and yet a frame takes 30 ms. Where do you look?", options: ["In your longest script", "At the drawing: the *Visual Profiler*", "At the physics"], answer: 1, tag: "measure", explain: "Your scripts could become infinitely fast, and you would gain 2 of the 30 ms." },
      { q: "The game starts smoothly and gets slower and slower. What do you look at first?", options: ["The graph with the number of nodes, in *Monitors*", "The resolution", "The size of your scripts"], answer: 0, tag: "measure", explain: "Something is piling up. Often it is bullets or effects that nobody removes." },
      { q: "Twice as many enemies, four times as much work. What is probably in the code?", options: ["A loop over all enemies, inside the script of each enemy", "Too many signals", "A large picture"], answer: 0, tag: "growth", explain: "Everybody compares themselves with everybody. Twice the number gives four times as many pairs." },
      { q: "A bullet moves 40 pixels per tick. The wall is 16 thick, the bullet 8. Does it always hit?", options: ["Yes", "No, sometimes it jumps over it", "Never"], answer: 1, tag: "tunnel", explain: "Hitting is certain only up to 16 + 8 = 24 pixels per tick. Above that, it depends on where the bullet started." },
    ] },
    { t: "exercise", id: "ex-bullet", title: "A bullet that never misses", task: ["Write a script for a `Node2D` that flies to where it points (its own right side), at 6000 pixels per second. It must hit every wall, however thin.", "At a hit it emits `struck(body)`, exactly once, and disappears. Put the speed and the collision mask in the Inspector."], hints: ["Calculate where the bullet will be after this tick, and look at everything in between.", "`PhysicsRayQueryParameters2D.create(from, to, mask)` describes the line, and `get_world_2d().direct_space_state.intersect_ray(query)` tests it.", "The answer is an empty dictionary if there was nothing. Otherwise it has a `position` and a `collider`."], solution: `extends Node2D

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
	queue_free()`, explainSolution: "Each tick starts where the previous one ended, so there are no gaps. The query must be made in `_physics_process`: at other moments the physics may be busy. This is also how many shooters work, with bullets that arrive instantly." },
    { t: "links", items: [["General optimization tips", "https://docs.godotengine.org/en/4.8/tutorials/performance/general_optimization.html", "a good story about measuring"], ["Troubleshooting physics issues", "https://docs.godotengine.org/en/4.8/tutorials/physics/troubleshooting_physics_issues.html", "tunneling, stacks that wobble, and more"]] },
  ],
});

/* ================================================================ 19. publishing */
Course.lessons.push({
  id: "publish",
  part: "further",
  title: "Finish it and share it",
  summary: "From project to game: version control, exporting, the web, licenses, and the courage to call it done.",
  intro: "A finished small game teaches you more than ten half ones. The last part is different work: no new ideas, but making sure that it also runs at someone else's place.",
  goals: ["keep your project safe with Git", "export for the computer and the web", "avoid what only goes wrong after exporting", "give everyone the credit they deserve"],
  ideas: ["Join a game jam: one weekend, one theme, one finished game.", "Write a page for your game: one sentence, three pictures, the controls.", "Make a list of everything you want to add. Then cross out half of it."],
  blocks: [
    { t: "h", id: "git", text: "Safe with Git" },
    { t: "p", text: "Start on the first day, not on the last. Choose *Git* when you create a project, or *Project → Version Control → Create/Override Version Control Metadata* later [@gdvcs]." },
    { t: "table", head: ["File", "In Git?", "Why"], rows: [
      ["`.godot/`", "no", "a cache: Godot makes it again"],
      ["`*.import`", "**yes**", "your import settings [@gdimport]"],
      ["`*.uid`", "**yes**", "the fixed identity of each script and shader [@gduid]"],
      ["`*.tscn`, `*.tres`, `*.gd`", "yes", "text, so you can compare versions"],
    ] },
    { t: "p", text: "Do you move files? Do it in the *FileSystem* dock of Godot. If you do it outside Godot, take the `.uid` and `.import` files along." },
    { t: "h", id: "export", text: "Exporting" },
    { t: "olist", items: ["*Editor → Manage Export Templates*: install the templates, once per Godot version [@gdexport].", "*Project → Export → Add*: choose a platform.", "Fill in a name and icon in *Project Settings → Application*, and a version number.", "*Export Project*, with *Export With Debug* **off** for your players."] },
    { t: "p", text: "Then test the exported game, not the editor. Preferably on a computer that has never seen Godot." },
    { t: "h", id: "surprises", text: "What only goes wrong now" },
    { t: "list", items: ["**Capital letters.** `load(\"res://Coin.png\")` for the file `coin.png` works in the editor on Windows, but not in the exported game: there, capitals matter [@gdfiles]. Use lowercase names everywhere.", "**Writing to `res://`.** Not allowed after exporting (lesson 15).", "**Forgotten files.** Only what Godot knows is taken along. You add your own `.json` or `.txt` files in the *Resources* tab of the export, as a filter.", "**Asserts.** They are gone in the release version (lesson 6).", "**Warnings from the system.** Windows and macOS warn players about programs that aren't signed. Mention that on your page."] },
    { t: "h", id: "web", text: "In the browser" },
    { t: "p", text: "A web version is the easiest to share: one link, nothing to install. A few rules [@gdweb]:" },
    { t: "list", items: ["Leave *Thread Support* off. Then the game runs on any ordinary web host, such as itch.io or GitHub Pages.", "The web always uses the *Compatibility* renderer. Test your light and shaders with it early.", "Browsers only allow sound after a click or a key. A title screen with a start button solves that.", "Only GDScript: C# projects can't be exported to the web in Godot 4.", "Opening `index.html` by double-clicking doesn't work. Use the button *Remote Deploy* at the top right of the editor."] },
    { t: "h", id: "licenses", text: "Whose is it?" },
    { t: "p", text: "Your game is yours: you owe Godot nothing. The only condition is that you include the license text of Godot, for example in your credits [@gdlicense]. For pictures, music and fonts of others, look at **each** license: may you sell it, do you have to name the maker? Keep that list from the first day. Finding out afterwards takes a whole evening." },
    { t: "h", id: "players", text: "Real players" },
    { t: "p", text: "Let somebody play and say **nothing**. Every time you want to say \"oh, you have to…\", you have found something that must be clearer in the game. Three people already find most of the big problems." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-publish", questions: [
      { q: "Which folder do you leave out of Git?", options: ["`.godot/`", "the folder with your `.import` files", "`scenes/`"], answer: 0, tag: "vcs", explain: "It is a cache, large and different for everybody. The `.import` files hold your settings, so they do belong in Git." },
      { q: "One picture is missing, only in the exported game. What is the best guess?", options: ["The picture is too large", "Capital letters: the name in your code isn't exactly the name of the file", "The license"], answer: 1, tag: "case", explain: "On Windows, `Coin.png` and `coin.png` are the same file. In the exported package they aren't." },
      { q: "Your web game has no music until you click somewhere. Is that a bug?", options: ["Yes, in Godot", "No, browsers block sound until the player does something", "Yes, in your script"], answer: 1, explain: "Make sure the first click comes naturally, with a start button." },
      { q: "What do you have to do to sell a game made with Godot?", options: ["Pay a percentage", "Include the license text", "Make your source code public"], answer: 1, explain: "Godot has the MIT license: do what you like, but include the text." },
    ] },
    { t: "exercise", id: "ex-title", title: "The title screen", task: ["Tie everything together. Write a script for a `Control` with the buttons `%Start`, `%Continue` and `%Quit`, and a label `%Version`.", "*Start* begins a new game and *Continue* goes on where you were, but is only visible when there is a good save file. *Quit* isn't visible on the web: you can't close a browser tab. The label shows the version from the Project Settings. And it all works with a controller right away."], hints: ["`Game` of lesson 15 can already do everything: `start`, `load_game` and `enter_level`.", "`OS.has_feature(\"web\")` says whether you are running in a browser.", "The version is `ProjectSettings.get_setting(\"application/config/version\")`."], solution: `extends Control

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
		%Start.grab_focus()`, explainSolution: "Twenty lines, and nearly every lesson is in it: signals, unique names, an autoload, a save file, focus. Congratulations: you have all the pieces of a game." },
    { t: "links", items: [["Exporting projects", "https://docs.godotengine.org/en/4.8/tutorials/export/exporting_projects.html", "everything about exporting"], ["itch.io", "https://itch.io/", "a place for small games, also in the browser"], ["Complying with licenses", "https://docs.godotengine.org/en/4.8/about/complying_with_licenses.html", "the text you have to include"]] },
  ],
});
