# breaks: >= maximum => > maximum
# breaks: -width / 2, => 0.0,
# breaks: 	$Things.add_child(thing) => 	add_child(thing)
extends "res://kit.gd"

func test() -> void:
	var spawner := Node2D.new()
	scripted(spawner, "spawner.gd")
	var timer := Timer.new()
	timer.name = "Timer"
	timer.wait_time = 0.1
	timer.autostart = true
	spawner.add_child(timer)
	var things := Node2D.new()
	things.name = "Things"
	spawner.add_child(things)
	var mold := PackedScene.new()
	var root := Node2D.new()
	mold.pack(root)
	root.free()
	spawner.set("scene", mold)
	add_child(spawner)
	await frames(15)
	check(things.get_child_count() == 2, "two after a quarter of a second: %d" % things.get_child_count())
	var left := 0
	for round in 8:
		await frames(60)
		check(things.get_child_count() == 5, "never more than five: %d" % things.get_child_count())
		for t: Node2D in things.get_children():
			check(absf(t.position.x) <= 100.0, "within the width")
			left += 1 if t.position.x < 0.0 else 0
			t.free()
	check(left > 5 and left < 35, "left and right: %d of 40" % left)
