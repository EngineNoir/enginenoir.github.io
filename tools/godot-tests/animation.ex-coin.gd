# breaks: 	set_deferred("monitoring", false) => 	pass
# breaks: tween.chain().tween_callback => tween.tween_callback
# breaks: position.y - 40.0 => position.y
# breaks: 	if not body is Player: => 	if false:
extends "res://kit.gd"

func test() -> void:
	var player: CharacterBody2D = body(CharacterBody2D.new(), Vector2(32, 32), Vector2(500, 0))
	scripted(player, "player.gd")
	add_child(player)
	player.set_physics_process(false) # after add_child: entering the tree switches it on
	var other: CharacterBody2D = body(CharacterBody2D.new(), Vector2(8, 8), Vector2(5, 0))
	add_child(other)
	var coin: Area2D = body(Area2D.new(), Vector2(20, 20))
	scripted(coin, "coin.gd")
	var total := [0]
	coin.connect("collected", func(v: int) -> void: total[0] += v)
	add_child(coin)
	await ticks(5)
	check(total[0] == 0, "only the player")
	player.position = Vector2.ZERO
	await ticks(4)
	check(total[0] == 1, "counts at once")
	player.position = Vector2(500, 0)
	await ticks(4)
	player.position = coin.position
	await ticks(4)
	check(total[0] == 1, "counts once: %d" % total[0])
	check(is_instance_valid(coin) and coin.position.y < -10.0 and coin.modulate.a < 0.9, "rises and fades")
	if is_instance_valid(coin):
		await ticks(12)
		check(not is_instance_valid(coin), "gone after 0.3 seconds")
