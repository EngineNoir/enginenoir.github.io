# breaks: point -= table[item] => point -= 1.0
# breaks: if point < 0.0: => if point < 50.0:
# breaks: randf() * total => randf() * 100.0
extends "res://kit.gd"

func test() -> void:
	seed(1)
	var loot: Node = load("res://solution.gd").new()
	var table: Dictionary[String, float] = {"coin": 35.0, "nothing": 0.0, "potion": 12.5, "sword": 2.5}
	var count := {"coin": 0, "nothing": 0, "potion": 0, "sword": 0}
	for i in 20000:
		count[loot.pick(table)] += 1
	check(near(count.coin, 14000, 300) and near(count.potion, 5000, 300) and near(count.sword, 1000, 150) and count.nothing == 0, "%s" % count)
	var empty: Dictionary[String, float] = {}
	check(loot.pick(empty) == "", "empty table")
	loot.free()
