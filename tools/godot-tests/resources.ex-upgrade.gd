# breaks: 	bonus += UPGRADE => 	data.damage += UPGRADE
# breaks: 	bonus += UPGRADE => 	bonus = UPGRADE
# breaks: 	wait_left = data.cooldown => 	pass
extends "res://kit.gd"

func test() -> void:
	var data: Resource = load("res://weapon_data.gd").new()
	var hits := {}
	var weapons: Array[Node] = []
	for i in 2:
		var weapon := Node2D.new()
		scripted(weapon, "weapon.gd")
		weapon.set("data", data)
		add_child(weapon)
		hits[i] = []
		weapon.connect("hit", func(d: int) -> void: hits[i].append(d))
		weapons.append(weapon)
	weapons[0].call("upgrade")
	weapons[0].call("upgrade")
	for w in weapons:
		w.call("attack")
		w.call("attack")
	check(hits[0] == [9] and hits[1] == [5], "%s" % hits)
	check(data.get("damage") == 5, "the file stays the same")
