# breaks: to_local(point) => point
# breaks: 	if data == null: => 	if false:
extends "res://kit.gd"

func test() -> void:
	var tiles := TileMapLayer.new()
	scripted(tiles, "solution.gd")
	var set := TileSet.new()
	set.tile_size = Vector2i(16, 16)
	set.add_custom_data_layer()
	set.set_custom_data_layer_name(0, "surface")
	set.set_custom_data_layer_type(0, TYPE_STRING)
	var source := TileSetAtlasSource.new()
	source.texture = ImageTexture.create_from_image(Image.create_empty(32, 16, false, Image.FORMAT_RGBA8))
	source.texture_region_size = Vector2i(16, 16)
	source.create_tile(Vector2i(0, 0))
	source.create_tile(Vector2i(1, 0))
	set.add_source(source, 0)
	source.get_tile_data(Vector2i(1, 0), 0).set_custom_data("surface", "ice")
	tiles.tile_set = set
	tiles.position = Vector2(100, 0)
	add_child(tiles)
	tiles.set_cell(Vector2i(0, 0), 0, Vector2i(0, 0))
	tiles.set_cell(Vector2i(1, 0), 0, Vector2i(1, 0))
	check(tiles.call("surface_at", Vector2(120, 8)) == "ice", "ice")
	check(tiles.call("surface_at", Vector2(108, 8)) == "", "a tile without surface")
	check(tiles.call("surface_at", Vector2(20, 8)) == "", "no tile")
