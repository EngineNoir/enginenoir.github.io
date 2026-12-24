# breaks: %Continue.visible = Game.load_game() => %Continue.visible = true
# breaks: not OS.has_feature("web") => OS.has_feature("web")
# breaks: 		%Continue.grab_focus() => 		pass
# breaks: 		%Start.grab_focus() => 		pass
# breaks: %Continue.pressed.connect(Game.enter_level) => %Continue.pressed.connect(Game.start)
extends "res://kit.gd"

func screen() -> Control:
	var root := Control.new()
	for name: String in ["Start", "Continue", "Quit", "Version"]:
		var node: Control = Label.new() if name == "Version" else Button.new()
		node.name = name
		root.add_child(node)
		node.owner = root
		node.unique_name_in_owner = true
	scripted(root, "solution.gd")
	add_child(root)
	return root

func test() -> void:
	ProjectSettings.set_setting("application/config/version", "1.2")
	var game := get_node("/root/Game")
	for name: String in ["level_1", "level_2"]:
		var scene := PackedScene.new()
		var root := Node2D.new()
		scene.pack(root)
		root.free()
		ResourceSaver.save(scene, "res://%s.tscn" % name)
	get_tree().current_scene = null
	DirAccess.remove_absolute("user://save.json")
	var title := screen()
	check(not title.get_node("Continue").visible and title.get_node("Start").has_focus(), "a new player")
	check(title.get_node("Quit").visible and title.get_node("Version").text == "version 1.2", "quit and version: %s" % title.get_node("Version").text)
	title.get_node("Start").pressed.emit()
	await frames(3)
	check(get_tree().current_scene.scene_file_path == "res://level_1.tscn", "start")
	game.score = 8
	game.next_level()
	await frames(3)
	title.free()
	game.level = 0
	title = screen()
	check(title.get_node("Continue").visible and title.get_node("Continue").has_focus(), "a save file")
	title.get_node("Continue").pressed.emit()
	await frames(3)
	check(get_tree().current_scene.scene_file_path == "res://level_2.tscn" and game.score == 8, "continues in level 2")
