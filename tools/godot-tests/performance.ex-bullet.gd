# breaks: hit["collider"] => null
# breaks: 		global_position = to => 		global_position = to + Vector2(30, 0)
# breaks: (from, to, mask) => (from, to)
# breaks: 	queue_free() => 	global_position = to
extends "res://kit.gd"

func test() -> void:
	var ghost := body(StaticBody2D.new(), Vector2(50, 200), Vector2(200, 0))
	ghost.collision_layer = 2
	add_child(ghost)
	for i in 12:
		# walls of 2 pixels, at every place within a step
		var wall := body(StaticBody2D.new(), Vector2(2, 200), Vector2(700 + i * 9, 0))
		add_child(wall)
		var bullet := Node2D.new()
		scripted(bullet, "solution.gd")
		bullet.position.x = i
		var hits: Array = []
		bullet.connect("struck", func(b: Node2D) -> void: hits.append(b))
		add_child(bullet)
		await ticks(20)
		check(hits == [wall], "bullet %d: %s" % [i, hits])
		check(not is_instance_valid(bullet), "disappears")
		wall.free()
