# breaks: instance uniform => uniform
# breaks: mix(COLOR.rgb, vec3(1.0), flash) => vec3(1.0)
# breaks: COLOR.rgb = mix(COLOR.rgb, vec3(1.0), flash) => COLOR = mix(COLOR, vec4(1.0), flash)
# render
extends "res://kit.gd"

func test() -> void:
	RenderingServer.set_default_clear_color(Color.BLACK)
	var image := Image.create_empty(20, 20, false, Image.FORMAT_RGBA8)
	image.fill_rect(Rect2i(0, 0, 10, 20), Color(0.2, 0.4, 0.6))
	var material := ShaderMaterial.new()
	material.shader = load("res://flash.gdshader")
	var sprites: Array[Sprite2D] = []
	for i in 2:
		var sprite := Sprite2D.new()
		sprite.texture = ImageTexture.create_from_image(image)
		sprite.centered = false
		sprite.position.x = 50 * i
		sprite.material = material
		add_child(sprite)
		sprites.append(sprite)
	sprites[0].set_instance_shader_parameter("flash", 1.0)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var seen := get_viewport().get_texture().get_image()
	check(near(seen.get_pixel(5, 10).r, 1.0, 0.02) and near(seen.get_pixel(5, 10).b, 1.0, 0.02), "white: %s" % seen.get_pixel(5, 10))
	check(near(seen.get_pixel(15, 10).r, 0.0, 0.02), "the transparent part stays transparent: %s" % seen.get_pixel(15, 10))
	check(near(seen.get_pixel(55, 10).r, 0.2, 0.02) and near(seen.get_pixel(55, 10).b, 0.6, 0.02), "the other one doesn't flash: %s" % seen.get_pixel(55, 10))
