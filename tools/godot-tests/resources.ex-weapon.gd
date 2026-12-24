# breaks: 	wait_left = data.cooldown => 	pass
# breaks: 	wait_left -= delta => 	pass
extends "res://kit.gd"

func test() -> void:
	var weapon := Node2D.new()
	scripted(weapon, "weapon.gd")
	var data: Resource = load("res://weapon_data.gd").new()
	data.set("cooldown", 0.2)
	weapon.set("data", data)
	add_child(weapon)
	var hits: Array[int] = []
	weapon.connect("hit", func(d: int) -> void: hits.append(d))
	for i in 60:
		weapon.call("attack")
		await frames(1)
	check(hits.size() >= 4 and hits.size() <= 5 and hits[0] == 5, "five hits in a second at most: %s" % [hits])
