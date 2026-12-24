# Test of nodes/ex-patrol: the platform reaches both ends, never leaves them, and needs the same time at every frame rate.
extends Node

func _ready() -> void:
	var platform: Node2D = load("res://solution.gd").new()
	platform.position.x = 50.0
	add_child(platform)
	var time := 0.0
	var turns: Array[float] = []
	var last := 1.0
	while time < 20.0:
		await get_tree().process_frame
		time += get_process_delta_time()
		if platform.position.x < 49.99 or platform.position.x > 250.01:
			return print("FAIL left the path: ", platform.position.x)
		if platform.direction != last:
			last = platform.direction
			turns.append(time)
	# 200 pixels at 100 per second: a turn every 2 seconds, up to a frame late each time
	var late := turns.size() * get_process_delta_time() * 1.01 + 0.05
	print("OK" if turns.size() >= 8 and absf(turns[-1] - 2.0 * turns.size()) <= late else "FAIL turns at %s" % [turns])
