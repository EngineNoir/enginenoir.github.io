# breaks: rotate_toward(global_rotation, wanted, deg_to_rad(turn_speed) * delta) => wanted
# breaks: absf(angle_difference(global_rotation, to_target)) => absf(global_rotation - to_target)
# breaks: deg_to_rad(30.0) => deg_to_rad(45.0)
# breaks: > view_distance => > 600.0
extends "res://kit.gd"

func test() -> void:
	var turret := Node2D.new()
	scripted(turret, "solution.gd")
	add_child(turret)
	turret.position = Vector2(50, 50)
	turret.call("aim", Vector2(50, 200), 0.5)
	check(near(turret.rotation_degrees, 45.0), "half a second is 45 degrees: %f" % turret.rotation_degrees)
	for i in 100:
		turret.call("aim", Vector2(50, 200), 0.1)
	check(near(turret.rotation_degrees, 90.0), "stops at the target")
	turret.rotation_degrees = 170.0
	turret.call("aim", turret.position + Vector2.from_angle(deg_to_rad(-170.0)) * 100.0, 0.1)
	check(near(wrapf(turret.rotation_degrees, 0, 360), 179.0), "the shortest side: %f" % turret.rotation_degrees)
	turret.rotation_degrees = 175.0
	check(turret.call("can_see", turret.position + Vector2.from_angle(deg_to_rad(-170.0)) * 100.0), "sees across half a turn")
	turret.rotation = 0.0
	check(turret.call("can_see", turret.position + Vector2.from_angle(deg_to_rad(29.0)) * 299.0), "29 degrees")
	check(turret.call("can_see", turret.position + Vector2.from_angle(deg_to_rad(-29.0)) * 299.0), "-29 degrees")
	check(not turret.call("can_see", turret.position + Vector2.from_angle(deg_to_rad(31.0)) * 100.0), "31 degrees")
	check(not turret.call("can_see", turret.position + Vector2(301, 0)), "too far")
