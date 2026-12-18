<?php
/**
 * WordPress Customizer settings for SAMIA'S CLOSET.
 *
 * Makes Announcement Bar, Hero Editorial, Collections, Brand Story,
 * Promo Banner, Footer copy, and Social links fully editable without code.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register Customizer panels, sections, and controls.
 *
 * @param WP_Customize_Manager $wp_customize Customizer manager instance.
 */
function samias_closet_customize_register( $wp_customize ) {
	$wp_customize->add_panel(
		'samias_closet_panel',
		array(
			'title'       => __( 'SAMIA’S CLOSET Storefront', 'samias-closet' ),
			'description' => __( 'Edit brand logo mode, editorial copy, replaceable hero & campaign imagery, homepage sections, and client care details.', 'samias-closet' ),
			'priority'    => 30,
		)
	);

	// 0. Brand Logo & Identity.
	$wp_customize->add_section(
		'sc_logo_section',
		array(
			'title' => __( 'Brand Logo & Identity', 'samias-closet' ),
			'panel' => 'samias_closet_panel',
		)
	);

	$wp_customize->add_setting(
		'sc_logo_mode',
		array(
			'default'           => 'official',
			'sanitize_callback' => function ( $value ) {
				return in_array( $value, array( 'official', 'custom', 'wordmark' ), true ) ? $value : 'official';
			},
		)
	);
	$wp_customize->add_control(
		'sc_logo_mode',
		array(
			'label'       => __( 'Logo Display Mode', 'samias-closet' ),
			'description' => __( 'Choose the official SAMIA’S CLOSET emblem, a custom WordPress Site Logo, or editorial two-tone wordmark.', 'samias-closet' ),
			'section'     => 'sc_logo_section',
			'type'        => 'select',
			'choices'     => array(
				'official' => __( 'Official Brand Emblem & Wordmark', 'samias-closet' ),
				'custom'   => __( 'Custom Uploaded Site Logo (Site Identity)', 'samias-closet' ),
				'wordmark' => __( 'Crimson & Teal Wordmark Only', 'samias-closet' ),
			),
		)
	);

	$wp_customize->add_setting(
		'sc_owner_avatar',
		array(
			'default'           => 0,
			'sanitize_callback' => 'absint',
		)
	);
	$wp_customize->add_control(
		new WP_Customize_Media_Control(
			$wp_customize,
			'sc_owner_avatar',
			array(
				'label'       => __( 'Owner Profile Picture (Md. Humaun Husen Rahi)', 'samias-closet' ),
				'description' => __( 'Upload owner photo directly from device gallery / Media Library for About & Direct Contact pages.', 'samias-closet' ),
				'section'     => 'sc_logo_section',
				'mime_type'   => 'image',
			)
		)
	);

	// 0b. Theme Colors & Backdrop Media.
	$wp_customize->add_section(
		'sc_theme_colors_section',
		array(
			'title' => __( 'Theme Colors & Backdrop', 'samias-closet' ),
			'panel' => 'samias_closet_panel',
		)
	);

	$theme_colors = array(
		'sc_bg_canvas'       => array( __( 'Canvas Background Color', 'samias-closet' ), '#111111' ),
		'sc_accent_primary'  => array( __( 'Primary Accent (Crimson Rose)', 'samias-closet' ), '#C1155B' ),
		'sc_accent_secondary'=> array( __( 'Secondary Accent (Atelier Teal)', 'samias-closet' ), '#6BB0A1' ),
	);
	foreach ( $theme_colors as $cid => $cmeta ) {
		$wp_customize->add_setting(
			$cid,
			array(
				'default'           => $cmeta[1],
				'sanitize_callback' => 'sanitize_hex_color',
			)
		);
		$wp_customize->add_control(
			new WP_Customize_Color_Control(
				$wp_customize,
				$cid,
				array(
					'label'   => $cmeta[0],
					'section' => 'sc_theme_colors_section',
				)
			)
		);
	}

	$wp_customize->add_setting(
		'sc_hero_bg_image',
		array(
			'default'           => 0,
			'sanitize_callback' => 'absint',
		)
	);
	$wp_customize->add_control(
		new WP_Customize_Media_Control(
			$wp_customize,
			'sc_hero_bg_image',
			array(
				'label'     => __( 'Optional Theme Hero Background Image', 'samias-closet' ),
				'section'   => 'sc_theme_colors_section',
				'mime_type' => 'image',
			)
		)
	);

	// 1. Announcement Bar.
	$wp_customize->add_section(
		'sc_announcement_section',
		array(
			'title' => __( 'Announcement Bar', 'samias-closet' ),
			'panel' => 'samias_closet_panel',
		)
	);

	$wp_customize->add_setting(
		'sc_announcement_enabled',
		array(
			'default'           => true,
			'sanitize_callback' => 'samias_closet_sanitize_checkbox',
		)
	);
	$wp_customize->add_control(
		'sc_announcement_enabled',
		array(
			'label'   => __( 'Show Announcement Bar', 'samias-closet' ),
			'section' => 'sc_announcement_section',
			'type'    => 'checkbox',
		)
	);

	$wp_customize->add_setting(
		'sc_announcement_text',
		array(
			'default'           => __( "SAMIA'S CLOSET · রাজনগর, মৌলভীবাজার · স্পেশাল অফার কটন পোলো ৩৫০ টাকা ও মেয়েদের থ্রি-পিস ৫৫০ টাকা", 'samias-closet' ),
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'sc_announcement_text',
		array(
			'label'   => __( 'Announcement Message', 'samias-closet' ),
			'section' => 'sc_announcement_section',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'sc_announcement_link_url',
		array(
			'default'           => '',
			'sanitize_callback' => 'samias_closet_sanitize_url',
		)
	);
	$wp_customize->add_control(
		'sc_announcement_link_url',
		array(
			'label'   => __( 'Optional Link URL', 'samias-closet' ),
			'section' => 'sc_announcement_section',
			'type'    => 'url',
		)
	);

	// 2. Editorial Hero.
	$wp_customize->add_section(
		'sc_hero_section',
		array(
			'title' => __( 'Homepage: Editorial Hero', 'samias-closet' ),
			'panel' => 'samias_closet_panel',
		)
	);

	$hero_fields = array(
		'sc_hero_kicker'        => array( __( 'Editorial Kicker', 'samias-closet' ), __( 'Autumn / Winter Collection', 'samias-closet' ), 'text' ),
		'sc_hero_headline'      => array( __( 'Hero Headline', 'samias-closet' ), __( 'Tailored Restraint for the Modern Wardrobe.', 'samias-closet' ), 'text' ),
		'sc_hero_subcopy'       => array( __( 'Supporting Copy', 'samias-closet' ), __( 'Architectural silhouettes crafted in raw silk, Belgian linen, and double-faced merino wool for women and men.', 'samias-closet' ), 'textarea' ),
		'sc_hero_women_label'   => array( __( 'Women CTA Label', 'samias-closet' ), __( 'Shop Women', 'samias-closet' ), 'text' ),
		'sc_hero_women_url'     => array( __( 'Women CTA URL', 'samias-closet' ), '', 'url' ),
		'sc_hero_men_label'     => array( __( 'Men CTA Label', 'samias-closet' ), __( 'Shop Men', 'samias-closet' ), 'text' ),
		'sc_hero_men_url'       => array( __( 'Men CTA URL', 'samias-closet' ), '', 'url' ),
	);

	foreach ( $hero_fields as $setting_id => $meta ) {
		$sanitize = ( 'url' === $meta[2] ) ? 'samias_closet_sanitize_url' : ( ( 'textarea' === $meta[2] ) ? 'sanitize_textarea_field' : 'sanitize_text_field' );
		$wp_customize->add_setting(
			$setting_id,
			array(
				'default'           => $meta[1],
				'sanitize_callback' => $sanitize,
			)
		);
		$wp_customize->add_control(
			$setting_id,
			array(
				'label'   => $meta[0],
				'section' => 'sc_hero_section',
				'type'    => $meta[2],
			)
		);
	}

	$wp_customize->add_setting(
		'sc_hero_image',
		array(
			'default'           => '',
			'sanitize_callback' => 'absint',
		)
	);
	$wp_customize->add_control(
		new WP_Customize_Media_Control(
			$wp_customize,
			'sc_hero_image',
			array(
				'label'       => __( 'Hero Editorial Photograph (Replaces Placeholder)', 'samias-closet' ),
				'description' => __( 'Recommended 3:4 portrait (minimum 1200x1600). Leave empty to display the built-in replaceable placeholder.', 'samias-closet' ),
				'section'     => 'sc_hero_section',
				'mime_type'   => 'image',
			)
		)
	);

	// 3. Brand Story.
	$wp_customize->add_section(
		'sc_story_section',
		array(
			'title' => __( 'Homepage: Brand Story', 'samias-closet' ),
			'panel' => 'samias_closet_panel',
		)
	);

	$wp_customize->add_setting(
		'sc_story_kicker',
		array(
			'default'           => __( 'The Atelier', 'samias-closet' ),
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'sc_story_kicker',
		array(
			'label'   => __( 'Section Kicker', 'samias-closet' ),
			'section' => 'sc_story_section',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'sc_story_title',
		array(
			'default'           => __( 'Dressed in quiet permanence, never seasonal noise.', 'samias-closet' ),
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'sc_story_title',
		array(
			'label'   => __( 'Story Headline', 'samias-closet' ),
			'section' => 'sc_story_section',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'sc_story_body',
		array(
			'default'           => __( 'SAMIA’S CLOSET begins with natural fibers, unhurried pattern drafting, and proportions that move effortlessly between tailored daylight and evening stillness. Every garment is produced in small, traceable runs.', 'samias-closet' ),
			'sanitize_callback' => 'sanitize_textarea_field',
		)
	);
	$wp_customize->add_control(
		'sc_story_body',
		array(
			'label'   => __( 'Editorial Copy', 'samias-closet' ),
			'section' => 'sc_story_section',
			'type'    => 'textarea',
		)
	);

	$wp_customize->add_setting(
		'sc_story_image',
		array(
			'default'           => '',
			'sanitize_callback' => 'absint',
		)
	);
	$wp_customize->add_control(
		new WP_Customize_Media_Control(
			$wp_customize,
			'sc_story_image',
			array(
				'label'     => __( 'Atelier Photograph (Replaces Placeholder)', 'samias-closet' ),
				'section'   => 'sc_story_section',
				'mime_type' => 'image',
			)
		)
	);

	// 4. Promotional Editorial Banner.
	$wp_customize->add_section(
		'sc_promo_section',
		array(
			'title' => __( 'Homepage: Promotional Banner', 'samias-closet' ),
			'panel' => 'samias_closet_panel',
		)
	);

	$wp_customize->add_setting(
		'sc_promo_enabled',
		array(
			'default'           => true,
			'sanitize_callback' => 'samias_closet_sanitize_checkbox',
		)
	);
	$wp_customize->add_control(
		'sc_promo_enabled',
		array(
			'label'   => __( 'Show Promotional Banner', 'samias-closet' ),
			'section' => 'sc_promo_section',
			'type'    => 'checkbox',
		)
	);

	$wp_customize->add_setting(
		'sc_promo_title',
		array(
			'default'           => __( 'The Capsule Tailoring Edit', 'samias-closet' ),
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'sc_promo_title',
		array(
			'label'   => __( 'Banner Headline', 'samias-closet' ),
			'section' => 'sc_promo_section',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'sc_promo_text',
		array(
			'default'           => __( 'Private client preview of numbered outerwear and evening separates.', 'samias-closet' ),
			'sanitize_callback' => 'sanitize_textarea_field',
		)
	);
	$wp_customize->add_control(
		'sc_promo_text',
		array(
			'label'   => __( 'Banner Description', 'samias-closet' ),
			'section' => 'sc_promo_section',
			'type'    => 'textarea',
		)
	);

	$wp_customize->add_setting(
		'sc_promo_cta_label',
		array(
			'default'           => __( 'Explore the Edit', 'samias-closet' ),
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'sc_promo_cta_label',
		array(
			'label'   => __( 'CTA Label', 'samias-closet' ),
			'section' => 'sc_promo_section',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'sc_promo_cta_url',
		array(
			'default'           => '',
			'sanitize_callback' => 'samias_closet_sanitize_url',
		)
	);
	$wp_customize->add_control(
		'sc_promo_cta_url',
		array(
			'label'   => __( 'CTA URL', 'samias-closet' ),
			'section' => 'sc_promo_section',
			'type'    => 'url',
		)
	);

	$wp_customize->add_setting(
		'sc_promo_image',
		array(
			'default'           => '',
			'sanitize_callback' => 'absint',
		)
	);
	$wp_customize->add_control(
		new WP_Customize_Media_Control(
			$wp_customize,
			'sc_promo_image',
			array(
				'label'     => __( 'Banner Background Image (16:9)', 'samias-closet' ),
				'section'   => 'sc_promo_section',
				'mime_type' => 'image',
			)
		)
	);

	// 5. Footer, Delivery & Social Links.
	$wp_customize->add_section(
		'sc_footer_section',
		array(
			'title' => __( 'Footer & Social Channels', 'samias-closet' ),
			'panel' => 'samias_closet_panel',
		)
	);

	$footer_fields = array(
		'sc_footer_about'        => array( __( 'Brand Footer Bio', 'samias-closet' ), __( "SAMIA'S CLOSET by Md. Humaun Husen Rahi — Rajnagar, Moulvibazar, Bangladesh. Thoughtful men's and women's fashion.", 'samias-closet' ), 'textarea' ),
		'sc_footer_support_info' => array( __( 'Optional Business Hours / Note', 'samias-closet' ), '', 'text' ),
		'sc_contact_email'       => array( __( 'Direct Contact Email (Optional — hidden if empty)', 'samias-closet' ), '', 'email' ),
		'sc_contact_phone'       => array( __( 'Direct Contact Phone / WhatsApp (Optional — hidden if empty)', 'samias-closet' ), '', 'text' ),
		'sc_footer_delivery'     => array( __( 'Payment & Delivery Note', 'samias-closet' ), __( 'Nationwide & international delivery · Verified WooCommerce checkout', 'samias-closet' ), 'text' ),
		'sc_social_instagram'    => array( __( 'Instagram URL (Optional)', 'samias-closet' ), '', 'url' ),
		'sc_social_pinterest'    => array( __( 'Pinterest URL (Optional)', 'samias-closet' ), '', 'url' ),
		'sc_social_tiktok'       => array( __( 'TikTok URL (Optional)', 'samias-closet' ), '', 'url' ),
	);

	foreach ( $footer_fields as $setting_id => $meta ) {
		if ( 'url' === $meta[2] ) {
			$sanitize = 'samias_closet_sanitize_url';
		} elseif ( 'email' === $meta[2] ) {
			$sanitize = 'sanitize_email';
		} elseif ( 'textarea' === $meta[2] ) {
			$sanitize = 'sanitize_textarea_field';
		} else {
			$sanitize = 'sanitize_text_field';
		}
		$wp_customize->add_setting(
			$setting_id,
			array(
				'default'           => $meta[1],
				'sanitize_callback' => $sanitize,
			)
		);
		$wp_customize->add_control(
			$setting_id,
			array(
				'label'   => $meta[0],
				'section' => 'sc_footer_section',
				'type'    => $meta[2],
			)
		);
	}
}
add_action( 'customize_register', 'samias_closet_customize_register' );
