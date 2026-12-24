# breaks: safe_left > 0.0 or health <= 0 => health <= 0
# breaks: safe_left > 0.0 or health <= 0 => safe_left > 0.0
# breaks: 	if not stunned: => 	if true:
# breaks: global_position.x - from.x => from.x - global_position.x
# breaks: coyote_left -= delta => coyote_left -= 0.0
extends "res://kit.gd"

func test() -> void:
	add_child(body(StaticBody2D.new(), Vector2(2000, 20), Vector2(0, 110)))
	var player: CharacterBody2D = body(CharacterBody2D.new(), Vector2(32, 32), Vector2(0, 60))
	scripted(player, "player.gd")
	add_child(player)
	var seen: Array = []
	player.connect("health_changed", func(h: int) -> void: seen.append(h))
	player.connect("died", func() -> void: seen.append("died"))
	await ticks(30)
	check(player.is_on_floor(), "stands")
	Input.action_press("move_right")
	player.call("take_hit", Vector2(50, 84))
	await ticks(5)
	check(player.velocity.x < -200.0, "pushed back, while the key is held: %f" % player.velocity.x)
	await ticks(20)
	check(near(player.velocity.x, 300.0), "in control again")
	Input.action_release("move_right")
	player.call("take_hit", Vector2(50, 84))
	check(seen == [2], "safe after a hit: %s" % [seen])
	await ticks(62)
	player.call("take_hit", Vector2(50, 84))
	await ticks(62)
	player.call("take_hit", Vector2(50, 84))
	await ticks(62)
	player.call("take_hit", Vector2(50, 84))
	check(seen == [2, 1, 0, "died"], "dies once: %s" % [seen])
	await ticks(60)
	var floor_y := player.position.y
	Input.action_press("jump")
	await ticks(2)
	Input.action_release("jump")
	check(player.velocity.y < -400.0, "jumps")
	await ticks(20)
	Input.action_press("jump")
	await ticks(2)
	Input.action_release("jump")
	check(player.velocity.y > -400.0, "no second jump in the air")
	await ticks(60)
	check(near(player.position.y, floor_y, 1.0), "lands")
	player.position.y -= 1000.0
	await ticks(10)
	Input.action_press("jump")
	await ticks(2)
	Input.action_release("jump")
	check(player.velocity.y > 0.0, "no jump long after leaving the floor")
