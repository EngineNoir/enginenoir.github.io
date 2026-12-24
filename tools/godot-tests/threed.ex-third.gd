# breaks: Vector3(input.x, 0, input.y).rotated(Vector3.UP, camera.global_rotation.y) => camera.global_basis * Vector3(input.x, 0, input.y)
# breaks: 	if direction.length() > 0.01: => 	if true:
# breaks: global_position + direction => global_position - direction
extends "res://kit.gd"

func test() -> void:
	var camera := Camera3D.new()
	add_child(camera)
	camera.position = Vector3(10, 12, 0)
	camera.look_at(Vector3.ZERO)
	var player := CharacterBody3D.new()
	var shape := CollisionShape3D.new()
	shape.shape = CapsuleShape3D.new()
	player.add_child(shape)
	scripted(player, "solution.gd")
	player.set("camera", camera)
	add_child(player)
	await ticks(2)
	Input.action_press("move_forward")
	await ticks(60)
	Input.action_release("move_forward")
	await ticks(3)
	check(near(player.position.x, -5.0, 0.2) and near(player.position.z, 0.0, 0.05) and near(player.position.y, 0.0, 0.05), "away from the camera, at full speed: %s" % player.position)
	check(near((-player.global_basis.z).x, -1.0), "looks where it walked: %s" % -player.global_basis.z)
	Input.action_press("move_right")
	await ticks(60)
	Input.action_release("move_right")
	await ticks(2)
	check(near(player.position.z, -5.0, 0.2), "right as the camera sees it: %s" % player.position)
