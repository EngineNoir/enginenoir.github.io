# breaks: i < maximum => true
# breaks: 1.0 if i < health else 0.25 => 1.0
# breaks: while get_child_count() < maximum: => while get_child_count() < health:
extends "res://kit.gd"

func look(row: Node) -> String:
	var out := ""
	for icon: TextureRect in row.get_children():
		if icon.visible:
			out += "O" if icon.modulate.a == 1.0 else "."
	return out

func test() -> void:
	var row := HBoxContainer.new()
	scripted(row, "solution.gd")
	add_child(row)
	var seen: Array[String] = []
	for h: Array in [[1, 3], [3, 3], [1, 3], [5, 5], [2, 2], [0, 4]]:
		row.call("show_health", h[0], h[1])
		seen.append(look(row))
	check(seen == ["O..", "OOO", "O..", "OOOOO", "OO", "...."], "%s" % [seen])
