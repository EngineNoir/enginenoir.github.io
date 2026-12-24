# breaks: if count(item) < amount: => if count(item) <= amount:
# breaks: 		return false => 		pass
# breaks: 		items.erase(item) => 		pass
extends "res://kit.gd"

func test() -> void:
	var inv: Node = load("res://solution.gd").new()
	check(inv.count("coin") == 0, "empty")
	inv.add("coin", 3)
	inv.add("coin")
	check(inv.count("coin") == 4, "3 + 1")
	check(not inv.take("coin", 5) and inv.count("coin") == 4, "too many changes nothing")
	check(not inv.take("key") and not "key" in inv.items, "nothing there")
	check(inv.take("coin", 4) and not "coin" in inv.items, "the last ones disappear")
	inv.free()
