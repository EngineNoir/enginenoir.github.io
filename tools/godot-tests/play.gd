# Plays the finished level of the lessons in the real engine. Args: the test to do, and the coordinates of coins.
# "OK" on the last line means that everything went well.
extends Node

var level: Node2D
var player: CharacterBody2D

func _ready() -> void:
	level = load("res://level.tscn").instantiate()
	add_child(level)
	player = level.get_node("Player")
	var which := OS.get_cmdline_user_args()[0]
	await ticks(30)
	if not player.is_on_floor():
		return print("FAIL the player doesn't stand on the floor")
	await call(which)

func ticks(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func tap(action: String) -> void:
	Input.action_press(action)
	await ticks(1)
	Input.action_release(action)

# the highest point of one jump, and the number of ticks in the air
func jump() -> void:
	var floor_y := player.position.y
	var top := 0.0
	var air := 0
	Input.action_press("jump")
	await ticks(2)
	while not player.is_on_floor() and air < 600:
		air += 1
		top = maxf(top, floor_y - player.position.y)
		await ticks(1)
	Input.action_release("jump")
	print("JUMP %.3f %d" % [top, air])
	print("OK" if absf(player.position.y - floor_y) < 1.0 else "FAIL landed elsewhere")

# runs for one second: `speed` pixels
func run() -> void:
	var from := player.position.x
	Input.action_press("move_right")
	await ticks(60)
	Input.action_release("move_right")
	await ticks(2)
	var moved := player.position.x - from
	print("OK" if absf(moved - 300.0) <= 10.1 else "FAIL ran %f pixels" % moved)

# runs through all coins, and checks the score after each
func coins() -> void:
	# only the solution of the exercise does something with the goal
	var goal: Node2D = level.get_node("Goal") if "coins_left" in level else null
	var label: Label = level.get_node("HUD/Score")
	if label.text != "Coins: 0" or (goal and goal.visible):
		return print("FAIL wrong start: ", label.text)
	var seen: Array[String] = []
	Input.action_press("move_right")
	for i in 240:
		await ticks(1)
		if seen.is_empty() or seen[-1] != label.text:
			seen.append(label.text)
			if goal and goal.visible != (label.text == "Coins: 7"):
				return print("FAIL goal visible: %s at %s" % [goal.visible, label.text])
	Input.action_release("move_right")
	print("OK" if seen == ["Coins: 0", "Coins: 1", "Coins: 6", "Coins: 7"] and level.get_node("Coins").get_child_count() == 0 else "FAIL %s" % [seen])

# leaves the edge on the left, waits, and jumps. Rising means the jump was allowed.
func jump_after(wait: int) -> bool:
	player.position = Vector2(-60, 60)
	player.velocity = Vector2.ZERO
	await ticks(30)
	Input.action_press("move_left")
	while player.is_on_floor():
		await ticks(1)
	await ticks(wait)
	await tap("jump")
	await ticks(1)
	Input.action_release("move_left")
	var rises := player.velocity.y < 0.0
	return rises

func coyote() -> void:
	var soon := await jump_after(2)
	# a second press directly after the jump must not start another one
	await tap("jump")
	await ticks(1)
	var once := player.velocity.y > -590.0
	var late := await jump_after(12)
	print("OK" if soon and once and not late else "FAIL soon %s, once %s, late %s" % [soon, once, late])

func no_coyote() -> void:
	print("OK" if not await jump_after(2) else "FAIL jumped in the air")
