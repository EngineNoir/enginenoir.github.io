# breaks: vec3(0.299, 0.587, 0.114) => vec3(0.333)
# breaks: vec3(grey), amount => vec3(grey), 1.0
# breaks: 	COLOR.rgb = mix(COLOR.rgb, vec3(grey), amount); => 	COLOR = vec4(mix(COLOR.rgb, vec3(grey), amount), 1.0);
# render
extends "res://kit.gd"

func test() -> void:
	RenderingServer.set_default_clear_color(Color.BLUE)
	var image := Image.create_empty(20, 20, false, Image.FORMAT_RGBA8)
	image.fill_rect(Rect2i(0, 0, 10, 20), Color(1.0, 0.5, 0.0))
	var amounts := [0.0, 0.5, 1.0]
	for i in 3:
		var sprite := Sprite2D.new()
		sprite.texture = ImageTexture.create_from_image(image)
		sprite.centered = false
		sprite.position.x = 50 * i
		sprite.material = ShaderMaterial.new()
		sprite.material.shader = load("res://solution.gdshader")
		sprite.material.set_shader_parameter("amount", amounts[i])
		add_child(sprite)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var seen := get_viewport().get_texture().get_image()
	var grey := 0.299 + 0.587 * 0.5
	for i in 3:
		var p := seen.get_pixel(50 * i + 5, 10)
		check(near(p.r, lerpf(1.0, grey, amounts[i]), 0.02) and near(p.g, lerpf(0.5, grey, amounts[i]), 0.02) and near(p.b, lerpf(0.0, grey, amounts[i]), 0.02), "%s at amount %s" % [p, amounts[i]])
	check(seen.get_pixel(115, 10).is_equal_approx(Color.BLUE), "the transparent part stays transparent: %s" % seen.get_pixel(115, 10))
