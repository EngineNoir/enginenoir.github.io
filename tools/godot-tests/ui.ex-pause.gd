# breaks: 	%Continue.pressed.connect(toggle) => 	pass
# breaks: 		%Continue.grab_focus() => 		pass
# breaks: 	hide() => 	pass
# breaks: 	visible = paused => 	pass
extends "res://kit.gd"

var menu: CanvasLayer

func _process(_delta: float) -> void:
	pass

func press(action: String) -> void:
	var event := InputEventAction.new()
	event.action = action
	event.pressed = true
	Input.parse_input_event(event)
	await frames(2)
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	await frames(2)

func test() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	menu = load("res://pause.tscn").instantiate()
	menu.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(menu)
	var walker := Timer.new()
	walker.process_mode = Node.PROCESS_MODE_PAUSABLE
	walker.wait_time = 100.0
	walker.autostart = true
	add_child(walker)
	await frames(2)
	check(not menu.visible, "hidden at the start")
	await press("pause")
	check(get_tree().paused and menu.visible, "pauses")
	check(menu.get_node("Continue").has_focus(), "the button has the focus")
	var left := walker.time_left
	await frames(10)
	check(walker.time_left == left, "the game stands still")
	await press("ui_accept")
	check(not get_tree().paused and not menu.visible, "the button continues")
	await press("pause")
	await press("pause")
	check(not get_tree().paused and not menu.visible, "the key continues too")
