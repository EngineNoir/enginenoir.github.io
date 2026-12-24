# breaks: minf(trauma + strength, 1.0) => trauma + strength
# breaks:  * amount => 
# breaks: maxf(trauma - delta / CALM_TIME, 0.0) => trauma * 0.95
extends "res://kit.gd"

func test() -> void:
	var camera := Camera2D.new()
	scripted(camera, "solution.gd")
	add_child(camera)
	camera.call("shake", 0.8)
	camera.call("shake", 0.8)
	var most := 0.0
	for i in 32:
		await frames(1)
		most = maxf(most, maxf(absf(camera.offset.x), absf(camera.offset.y)))
	check(most > 3.0 and most <= 12.0, "moves, at most 12 pixels: %f" % most)
	check(camera.offset == Vector2.ZERO, "calm after half a second: %s" % camera.offset)
	camera.set("amount", 0.0)
	camera.call("shake", 1.0)
	await frames(3)
	check(camera.offset == Vector2.ZERO, "off means off")
