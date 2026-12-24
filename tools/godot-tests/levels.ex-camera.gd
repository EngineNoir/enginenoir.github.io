# breaks: cells.end.x * => cells.size.x *
# breaks: limit_top = cells.position.y => limit_top = cells.end.y
extends "res://kit.gd"

func test() -> void:
	var tiles := TileMapLayer.new()
	tiles.tile_set = TileSet.new()
	tiles.tile_set.tile_size = Vector2i(16, 32)
	var source := TileSetAtlasSource.new()
	source.texture = ImageTexture.create_from_image(Image.create_empty(16, 32, false, Image.FORMAT_RGBA8))
	source.texture_region_size = Vector2i(16, 32)
	source.create_tile(Vector2i.ZERO)
	tiles.tile_set.add_source(source, 0)
	add_child(tiles)
	tiles.set_cell(Vector2i(-3, -2), 0, Vector2i.ZERO)
	tiles.set_cell(Vector2i(9, 4), 0, Vector2i.ZERO)
	var camera := Camera2D.new()
	scripted(camera, "camera.gd")
	add_child(camera)
	camera.call("fit_to", tiles)
	check([camera.limit_left, camera.limit_top, camera.limit_right, camera.limit_bottom] == [-48, -64, 160, 160], "limits %s" % [[camera.limit_left, camera.limit_top, camera.limit_right, camera.limit_bottom]])
