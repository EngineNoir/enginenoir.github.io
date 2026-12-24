# breaks: a["points"] > b["points"] => a["points"] < b["points"]
# breaks: scores.slice(0, MAXIMUM) => scores
# breaks: int(entry["points"]) => entry["points"]
# breaks: entry is Dictionary and  => 
# breaks: 	if json.data is not Array: => 	if false:
# breaks:  and entry.get("points") is float => 
extends "res://kit.gd"

const PATH := "user://scores.json"

func write(text: String) -> void:
	var file := FileAccess.open(PATH, FileAccess.WRITE)
	file.store_string(text)

func test() -> void:
	DirAccess.remove_absolute(PATH)
	var node: Node = load("res://solution.gd").new()
	node.load_scores()
	check(node.scores.is_empty(), "no file")
	for i: int in [30, 10, 50, 20, 70, 60, 40]:
		node.add_score("p%d" % i, i)
	var again: Node = load("res://solution.gd").new()
	again.load_scores()
	check(again.scores.map(func(s: Dictionary) -> int: return s.points) == [70, 60, 50, 40, 30], "%s" % [again.scores])
	check(again.scores[0].points is int and again.scores[0].name == "p70", "whole numbers")
	for bad: String in ["", "[{", "{\"a\": 1}", "7", "null"]:
		write(bad)
		again.load_scores()
		check(again.scores.is_empty(), "damaged: %s" % bad)
	write("[5, {\"name\": \"a\"}, {\"name\": \"b\", \"points\": 9}, {\"name\": 3, \"points\": 4}, null]")
	again.load_scores()
	check(again.scores.size() == 1 and again.scores[0].name == "b", "keeps the good entry: %s" % [again.scores])
	node.free()
	again.free()
