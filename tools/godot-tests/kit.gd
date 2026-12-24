# Helpers for the tests of "Godot in depth". A test is a file <lesson>.<block id>.gd in this folder:
# tools/godot-record.js puts it in a project with the scripts of the course up to that lesson, plus the
# solution of the exercise as solution.gd (or under the name in its `file`), and runs it.
#   extends "res://kit.gd", and a function test() that calls check(ok, message). No failed check: OK.
#   # breaks: old => new     a broken version of the script, that the test must notice (at least one)
#   # render                 needs a (hidden) screen, for tests that look at pixels
extends Node

var failures := 0

func _ready() -> void:
	await get_tree().process_frame
	await call("test")
	print("OK" if failures == 0 else "FAILED %d" % failures)
	get_tree().quit()

func check(ok: bool, message: String) -> bool:
	if not ok:
		failures += 1
		print("FAIL ", message)
	return ok

func ticks(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func frames(n: int) -> void:
	for i in n:
		await get_tree().process_frame

func near(a: float, b: float, room := 0.01) -> bool:
	return absf(a - b) <= room

# a collision object with a rectangle as its shape
func body(node: CollisionObject2D, size: Vector2, at := Vector2.ZERO) -> CollisionObject2D:
	var shape := CollisionShape2D.new()
	shape.name = "Shape"
	shape.shape = RectangleShape2D.new()
	shape.shape.size = size
	node.add_child(shape)
	node.position = at
	return node

# a node with the script of the course on it
func scripted(node: Node, file: String) -> Node:
	node.set_script(load("res://" + file))
	return node
