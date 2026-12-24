# breaks: 	score = score_at_entry => 	pass
# breaks: 	score_at_entry = score => 	pass
# breaks: get_tree().change_scene_to_file.call_deferred(path) => get_tree().change_scene_to_file(path)
# breaks: get_tree().reload_current_scene.call_deferred() => pass
extends "res://kit.gd"

# The whole game: two levels, dying, the goal and the ending, with the scripts of the lessons.
func build(path: String) -> void:
	var level := Node2D.new()
	level.name = "Level"
	scripted(level, "level.gd")
	var ground := body(StaticBody2D.new(), Vector2(4000, 40), Vector2(1800, 120))
	level.add_child(ground)
	var coins := Node2D.new()
	coins.name = "Coins"
	level.add_child(coins)
	var coin: Area2D = body(Area2D.new(), Vector2(20, 20), Vector2(60, 84))
	scripted(coin, "coin.gd")
	coin.set("value", 3)
	coins.add_child(coin)
	var goal := body(Area2D.new(), Vector2(20, 60), Vector2(300, 70))
	goal.name = "Goal"
	level.add_child(goal)
	var hud := CanvasLayer.new()
	hud.name = "HUD"
	scripted(hud, "hud.gd")
	var label := Label.new()
	label.name = "Score"
	hud.add_child(label)
	level.add_child(hud)
	var player := body(CharacterBody2D.new(), Vector2(32, 32), Vector2(0, 84))
	player.name = "Player"
	scripted(player, "player.gd")
	level.add_child(player)
	own(level, level)
	var scene := PackedScene.new()
	scene.pack(level)
	ResourceSaver.save(scene, path)
	level.free()

func own(node: Node, root: Node) -> void:
	for child in node.get_children():
		child.owner = root
		own(child, root)

func now() -> Node:
	return get_tree().current_scene

func test() -> void:
	var game := get_node("/root/Game")
	build("res://level_1.tscn")
	build("res://level_2.tscn")
	var ending := PackedScene.new()
	var root := Node2D.new()
	root.name = "TheEnd"
	ending.pack(root)
	root.free()
	ResourceSaver.save(ending, "res://the_end.tscn")
	get_tree().current_scene = null # this test has to survive the changes
	game.start()
	await ticks(5)
	check(now().scene_file_path == "res://level_1.tscn", "level 1")
	Input.action_press("move_right")
	await ticks(20)
	check(game.score == 3 and now().get_node("HUD/Score").text == "Coins: 3", "a coin: %d" % game.score)
	for i in 3:
		now().get_node("Player").set("safe_left", 0.0)
		now().get_node("Player").take_hit(Vector2.ZERO)
	Input.action_release("move_right")
	await ticks(5)
	check(now().scene_file_path == "res://level_1.tscn" and now().get_node("Player").position.x < 50.0, "level 1 starts again")
	check(game.score == 0 and now().get_node("HUD/Score").text == "Coins: 0", "no free coins: %d" % game.score)
	Input.action_press("move_right")
	await ticks(70)
	check(now().scene_file_path == "res://level_2.tscn", "through the goal to level 2: %s" % now().scene_file_path)
	await ticks(25)
	check(game.score == 6, "the score goes along: %d" % game.score)
	for i in 3:
		now().get_node("Player").set("safe_left", 0.0)
		now().get_node("Player").take_hit(Vector2.ZERO)
	await ticks(5)
	check(game.score == 3, "back to the score at the entry: %d" % game.score)
	await ticks(90)
	Input.action_release("move_right")
	check(now().name == "TheEnd" and game.score == 6, "the ending")
