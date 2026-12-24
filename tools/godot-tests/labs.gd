# Compares the calculations of the labs (GDLab.checks in js/godot/labs.js, here as cases.json) with the engine.
# The colors of the shader lab need a (hidden) screen; without one, only those are skipped.
extends "res://kit.gd"

const TRANS := {"linear": Tween.TRANS_LINEAR, "sine": Tween.TRANS_SINE, "quad": Tween.TRANS_QUAD, "cubic": Tween.TRANS_CUBIC, "back": Tween.TRANS_BACK, "bounce": Tween.TRANS_BOUNCE, "elastic": Tween.TRANS_ELASTIC}

func test() -> void:
	var cases: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://cases.json"))
	for c: Dictionary in cases.diagonal:
		var v := Vector2(c.x, c.y)
		check(near(v.length(), c.raw) and near(v.normalized().length(), c.normalized) and near(v.limit_length(1.0).length(), c.limited), "diagonal %s" % c)
	for c: Dictionary in cases.follow:
		var at := 0.0
		for i in int(c.fps):
			var delta: float = 1.0 / c.fps
			at = lerpf(at, 1.0, c.speed / 60.0 if c.mode == "frame" else c.speed * delta if c.mode == "delta" else 1.0 - exp(-c.speed * delta))
		check(near(at, c.end, 0.001 * maxf(1.0, absf(at))), "follow %s: %f" % [c, at])
	for c: Dictionary in cases.ease:
		for i in 11:
			var real: float = Tween.interpolate_value(0.0, 1.0, i / 10.0, 1.0, TRANS[c.trans], Tween.EASE_IN if c.ease == "in" else Tween.EASE_OUT)
			check(near(real, c.values[i], 0.002), "ease %s %s at %d: engine %f, lab %f" % [c.trans, c.ease, i, real, c.values[i]])
	for c: Dictionary in cases.volume:
		check(near(linear_to_db(c.value), c.db), "volume %s" % c)
	var parent := Control.new()
	add_child(parent)
	var control := Control.new()
	parent.add_child(control)
	for c: Dictionary in cases.anchors:
		parent.size = Vector2(c.width, 100)
		control.anchor_left = c.al
		control.anchor_right = c.ar
		control.offset_left = c.ol
		control.offset_right = c.or
		check(near(control.position.x, c.x) and near(control.size.x, c.size), "anchors %s: %s %s" % [c, control.position, control.size])
	await masks(cases.masks)
	await tunnel(cases.tunnel)
	if DisplayServer.get_name() != "headless":
		await pixels(cases.pixels)

# a body that walks into another one: it stops when its mask contains the layer of the other
func masks(list: Array) -> void:
	for c: Dictionary in list:
		var walker: CharacterBody2D = body(CharacterBody2D.new(), Vector2(10, 10))
		walker.collision_mask = int(c.mask)
		walker.collision_layer = 0
		var other: CharacterBody2D = body(CharacterBody2D.new(), Vector2(10, 10), Vector2(50, 0))
		other.collision_layer = int(c.layer)
		other.collision_mask = 0
		add_child(walker)
		add_child(other)
		await ticks(2)
		var stopped := walker.move_and_collide(Vector2(100, 0)) != null
		check(stopped == c.notices, "masks %s: stopped %s" % [c, stopped])
		walker.free()
		other.free()

# an Area2D that is moved by hand, one step per tick, and a wall
func tunnel(list: Array) -> void:
	for c: Dictionary in list:
		var wall := body(StaticBody2D.new(), Vector2(c.wall, 100), Vector2(300 + c.wall / 2.0, 0))
		var bullet: Area2D = body(Area2D.new(), Vector2(8, 8), Vector2(c.start, 0))
		var hits := [0]
		bullet.body_entered.connect(func(_b: Node2D) -> void: hits[0] += 1)
		add_child(wall)
		add_child(bullet)
		await ticks(3)
		while bullet.position.x < 400.0:
			bullet.position.x += c.speed / c.ticks
			await ticks(1)
		await ticks(2)
		check((hits[0] > 0) == c.hit, "tunnel %s: %d hits" % [c, hits[0]])
		wall.free()
		bullet.free()

func pixels(list: Array) -> void:
	for c: Dictionary in list:
		var shader := Shader.new()
		shader.code = "shader_type canvas_item;\nvoid fragment() {\n%s\n}" % c.line
		var rect := ColorRect.new()
		rect.size = Vector2(c.size, c.size)
		rect.material = ShaderMaterial.new()
		rect.material.shader = shader
		add_child(rect)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		var image := get_viewport().get_texture().get_image()
		for x in int(c.size):
			var real := image.get_pixel(x, (x * 7) % int(c.size))
			var lab: Array = c.colors[x]
			check(near(real.r, lab[0], 0.02) and near(real.g, lab[1], 0.02) and near(real.b, lab[2], 0.02), "pixels %s at %d: engine %s, lab %s" % [c.line, x, real, lab])
		rect.free()
