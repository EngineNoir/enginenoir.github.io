# breaks: @onready var health => var health
# breaks: maxi(health - amount, 0) => health - amount
# breaks: mini(health => maxi(health
# breaks: 		return => 		pass
extends "res://kit.gd"

func test() -> void:
	var scene := PackedScene.new()
	var node := Node.new()
	scripted(node, "solution.gd")
	node.set("max_health", 8)
	scene.pack(node)
	node.free()
	var h := scene.instantiate()
	add_child(h)
	var died := [0]
	h.connect("died", func() -> void: died[0] += 1)
	check(h.health == 8, "the value of the Inspector: %d" % h.health)
	h.damage(5)
	h.heal(1)
	check(h.health == 4, "4 after -5 +1: %d" % h.health)
	h.heal(100)
	check(h.health == 8, "not above the maximum")
	h.damage(7)
	h.damage(2)
	check(h.health == 0 and died[0] == 1, "past zero: %d, died %d" % [h.health, died[0]])
	h.damage(1)
	check(died[0] == 1, "only once")
