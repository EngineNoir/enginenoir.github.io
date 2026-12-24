# The same test as for enemy.gd, plus the warning. (Made from enemies.ex-enemy.gd: keep them the same.)
# breaks: alert_left = ALERT_TIME => pass
# breaks: 	velocity.x = 0.0 => 	pass
# breaks: 		state = State.ALERT => 		state = State.CHASE
extends "res://kit.gd"

const FILE := "solution.gd"
const DELAY := 31

var enemy: CharacterBody2D
var player: CharacterBody2D

func build() -> void:
	# a platform from x = -200 to 200 with its top at 100, and a wall at 150
	add_child(body(StaticBody2D.new(), Vector2(400, 20), Vector2(0, 110)))
	add_child(body(StaticBody2D.new(), Vector2(20, 100), Vector2(160, 50)))
	player = body(CharacterBody2D.new(), Vector2(32, 32), Vector2(0, -2000))
	player.collision_layer = 2
	player.collision_mask = 0
	scripted(player, "player.gd")
	player.add_to_group("player")
	add_child(player)
	player.set_physics_process(false) # after add_child: entering the tree switches it on
	enemy = body(CharacterBody2D.new(), Vector2(32, 32), Vector2(0, 40))
	enemy.collision_layer = 4
	var edge := RayCast2D.new()
	edge.name = "Edge"
	edge.target_position = Vector2(0, 30)
	enemy.add_child(edge)
	var hitbox: Area2D = body(Area2D.new(), Vector2(40, 40))
	hitbox.name = "Hitbox"
	hitbox.collision_mask = 2
	enemy.add_child(hitbox)
	scripted(enemy, FILE)
	add_child(enemy)

func test() -> void:
	build()
	var low := 0.0
	var high := 0.0
	for i in 900:
		await ticks(1)
		low = minf(low, enemy.position.x)
		high = maxf(high, enemy.position.x)
	check(near(enemy.position.y, 84.0, 1.0), "stays on the platform: %s" % enemy.position)
	check(low < -170.0 and low > -200.0 and high > 125.0 and high < 135.0, "patrols between the edge and the wall: %f to %f" % [low, high])
	# chasing: faster, and it stops at the edge
	enemy.position.x = 0.0
	player.position = Vector2(-150, 84)
	await ticks(3 + DELAY)
	check(near(enemy.velocity.x, -140.0), "chases: %f" % enemy.velocity.x)
	player.position = Vector2(-280, 84)
	enemy.position.x = -100.0
	await ticks(200)
	check(near(enemy.position.y, 84.0, 1.0) and enemy.position.x < -170.0 and enemy.velocity.x == 0.0, "waits at the edge: %s" % enemy.position)
	# the player directly above, and then gone: patrolling goes on
	enemy.position.x = 0.0
	player.position = Vector2(0, 0)
	for i in 60 + DELAY:
		enemy.position.x = 0.0
		await ticks(1)
	player.position = Vector2(0, -2000)
	await ticks(20)
	check(near(absf(enemy.velocity.x), 60.0), "patrols again: %f" % enemy.velocity.x)
	# touching hurts, with a second in between
	player.position = enemy.position
	for i in 90:
		player.position = enemy.position
		await ticks(1)
	check(player.get("health") == 2, "one hit while the player doesn't process: %d" % player.get("health"))
	# the warning: half a second, and from zero again after losing sight
	player.position = Vector2(0, -2000)
	enemy.position.x = 0.0
	await ticks(5)
	player.position = Vector2(-100, 84)
	await ticks(20)
	check(enemy.velocity.x == 0.0, "stands still first: %f" % enemy.velocity.x)
	player.position = Vector2(0, -2000)
	await ticks(5)
	check(near(absf(enemy.velocity.x), 60.0), "patrols again after losing sight")
	player.position = Vector2(-100, 84)
	await ticks(25)
	check(enemy.velocity.x == 0.0, "the half second starts from zero")
	await ticks(10)
	check(near(enemy.velocity.x, -140.0), "and then it chases: %f" % enemy.velocity.x)
