# breaks: velocity.y -= gravity => velocity.y += gravity
# breaks: basis * Vector3(input.x, 0, input.y) => Vector3(input.x, 0, input.y)
# breaks: clampf(tilt, -LOOK_LIMIT, LOOK_LIMIT) => tilt
# breaks: rotate_y(-event.screen_relative.x => rotate_y(event.screen_relative.x
# breaks: velocity.y = jump_speed => velocity.y = -jump_speed
extends "res://kit.gd"

func box(node: CollisionObject3D, size: Vector3, at: Vector3) -> CollisionObject3D:
	var shape := CollisionShape3D.new()
	shape.shape = BoxShape3D.new()
	shape.shape.size = size
	node.add_child(shape)
	node.position = at
	return node

func look(by: Vector2) -> void:
	var event := InputEventMouseMotion.new()
	event.screen_relative = by
	event.relative = by
	Input.parse_input_event(event)
	await frames(2)

func test() -> void:
	add_child(box(StaticBody3D.new(), Vector3(100, 1, 100), Vector3(0, -0.5, 0)))
	var player: CharacterBody3D = box(CharacterBody3D.new(), Vector3(1, 2, 1), Vector3(0, 1.5, 0))
	var camera := Camera3D.new()
	camera.name = "Camera3D"
	player.add_child(camera)
	scripted(player, "player_3d.gd")
	add_child(player)
	await ticks(60)
	check(player.is_on_floor() and near(player.position.y, 1.0, 0.05), "stands on the floor: %s" % player.position)
	Input.action_press("move_forward")
	await ticks(60)
	check(near(player.position.z, -5.0, 0.2) and near(player.position.x, 0.0), "5 meters forward in a second: %s" % player.position)
	Input.action_release("move_forward")
	await look(Vector2(-PI / 2 / 0.003, 0))
	check(near(player.rotation_degrees.y, 90.0, 0.5), "mouse to the left turns left: %f" % player.rotation_degrees.y)
	await look(Vector2(0, -5000))
	check(near(camera.rotation_degrees.x, 80.0, 0.1), "looks up, but not over the top: %f" % camera.rotation_degrees.x)
	player.position = Vector3(0, 1, 0)
	Input.action_press("move_forward")
	await ticks(60)
	Input.action_release("move_forward")
	check(near(player.position.x, -5.0, 0.2) and near(player.position.z, 0.0, 0.1), "forward is where it looks: %s" % player.position)
	Input.action_press("jump")
	var top := 0.0
	for i in 70:
		await ticks(1)
		Input.action_release("jump")
		top = maxf(top, player.position.y)
	check(near(top, 1.0 + 25.0 / 19.6, 0.1) and player.is_on_floor(), "jumps and lands: %f" % top)
