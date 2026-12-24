# breaks: int(data["level"]) => data["level"] + 1
# breaks: 	if json.data is not Dictionary: => 	if false:
# breaks: data.get("level") is not float or  => 
# breaks: clampi(int(data["level"]), 0, LEVELS.size() - 1) => int(data["level"])
# breaks: 	save_game() => 	pass
extends "res://kit.gd"

const PATH := "user://save.json"

func write(text: String) -> void:
	var file := FileAccess.open(PATH, FileAccess.WRITE)
	file.store_string(text)

func test() -> void:
	var game := get_node("/root/Game")
	DirAccess.remove_absolute(PATH)
	check(not game.load_game(), "no file")
	for name: String in ["level_1", "level_2"]:
		var scene := PackedScene.new()
		var root := Node2D.new()
		scene.pack(root)
		root.free()
		ResourceSaver.save(scene, "res://%s.tscn" % name)
	get_tree().current_scene = null
	game.start()
	await frames(3)
	game.score = 12
	game.next_level()
	await frames(3)
	game.level = 0
	game.score = 0
	check(game.load_game() and game.level == 1 and game.score == 12, "saved at the entry of level 2: %d %d" % [game.level, game.score])
	for bad: String in ["", "{\"level\": 1, \"sco", "[1, 2]", "5", "{}", "{\"level\": \"x\", \"score\": 1}", "{\"level\": 0}", "{\"level\": [], \"score\": 9}"]:
		write(bad)
		check(not game.load_game() and game.level == 1 and game.score == 12, "damaged: %s" % bad)
	write("{\"level\": 99, \"score\": -5}")
	check(game.load_game() and game.level == 1 and game.score == 0, "outside the limits: %d %d" % [game.level, game.score])
	write("{\"level\": 0, \"score\": 7}")
	check(game.load_game() and game.level == 0 and game.score == 7, "the first level")
