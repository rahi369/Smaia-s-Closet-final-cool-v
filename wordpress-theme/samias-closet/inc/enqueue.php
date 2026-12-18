<?php
/**
 * Enqueue stylesheets, typography, and modular scripts.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

/**
 * Enqueue Google Fonts and modular theme CSS/JS.
 */
function samias_closet_enqueue_assets() {
	// Editorial Serif + Clean Sans + Noto Sans Bengali typography.
	wp_enqueue_style(
		'samias-closet-fonts',
		'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap',
		array(),
		null
	);

	wp_enqueue_style(
		'samias-closet-tokens',
		SAMIAS_CLOSET_URI . '/assets/css/tokens.css',
		array( 'samias-closet-fonts' ),
		SAMIAS_CLOSET_VERSION
	);

	$canvas_bg        = sanitize_hex_color( get_theme_mod( 'sc_bg_canvas', '#111111' ) ) ?: '#111111';
	$accent_primary   = sanitize_hex_color( get_theme_mod( 'sc_accent_primary', '#C1155B' ) ) ?: '#C1155B';
	$accent_secondary = sanitize_hex_color( get_theme_mod( 'sc_accent_secondary', '#6BB0A1' ) ) ?: '#6BB0A1';
	$dynamic_vars     = sprintf(
		':root { --sc-bg-ivory: %s; --sc-accent-forest: %s; --sc-accent-champagne: %s; --sc-accent-teal: %s; }',
		$canvas_bg,
		$accent_primary,
		$accent_secondary,
		$accent_secondary
	);
	wp_add_inline_style( 'samias-closet-tokens', $dynamic_vars );

	wp_enqueue_style(
		'samias-closet-main',
		SAMIAS_CLOSET_URI . '/assets/css/main.css',
		array( 'samias-closet-tokens' ),
		SAMIAS_CLOSET_VERSION
	);

	if ( class_exists( 'WooCommerce' ) ) {
		wp_enqueue_style(
			'samias-closet-woocommerce',
			SAMIAS_CLOSET_URI . '/assets/css/woocommerce.css',
			array( 'samias-closet-main' ),
			SAMIAS_CLOSET_VERSION
		);
	}

	wp_enqueue_style(
		'samias-closet-stylesheet',
		get_stylesheet_uri(),
		array( 'samias-closet-main' ),
		SAMIAS_CLOSET_VERSION
	);

	// Modular interactive scripts (no heavy dependencies).
	wp_enqueue_script(
		'samias-closet-navigation',
		SAMIAS_CLOSET_URI . '/assets/js/navigation.js',
		array(),
		SAMIAS_CLOSET_VERSION,
		array(
			'strategy'  => 'defer',
			'in_footer' => true,
		)
	);

	wp_enqueue_script(
		'samias-closet-search-quickview',
		SAMIAS_CLOSET_URI . '/assets/js/search-and-quickview.js',
		array(),
		SAMIAS_CLOSET_VERSION,
		array(
			'strategy'  => 'defer',
			'in_footer' => true,
		)
	);

	if ( class_exists( 'WooCommerce' ) ) {
		wp_enqueue_script(
			'samias-closet-cart-drawer',
			SAMIAS_CLOSET_URI . '/assets/js/cart-drawer.js',
			array( 'jquery', 'wc-add-to-cart' ),
			SAMIAS_CLOSET_VERSION,
			true
		);

		if ( is_product() ) {
			wp_enqueue_script(
				'samias-closet-product-gallery',
				SAMIAS_CLOSET_URI . '/assets/js/product-gallery.js',
				array( 'jquery', 'wc-add-to-cart-variation' ),
				SAMIAS_CLOSET_VERSION,
				true
			);
		}
	}

	wp_localize_script(
		'samias-closet-navigation',
		'scThemeData',
		array(
			'ajaxUrl'         => admin_url( 'admin-ajax.php' ),
			'nonce'           => wp_create_nonce( 'samias_closet_nonce' ),
			'wcAjaxUrl'       => class_exists( 'WC_AJAX' ) ? WC_AJAX::get_endpoint( '%%endpoint%%' ) : '',
			'shopUrl'         => class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ),
			'cartUrl'         => class_exists( 'WooCommerce' ) ? wc_get_cart_url() : home_url( '/' ),
			'currencySymbol'  => function_exists( 'get_woocommerce_currency_symbol' ) ? html_entity_decode( get_woocommerce_currency_symbol() ) : '৳',
			'i18n'            => array(
				'addedToBag'      => __( 'Added to your bag', 'samias-closet' ),
				'noResults'       => __( 'No garments matched your search.', 'samias-closet' ),
				'searching'       => __( 'Searching collection...', 'samias-closet' ),
				'newsletterError' => __( 'Unable to complete subscription right now.', 'samias-closet' ),
				'close'           => __( 'Close', 'samias-closet' ),
			),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'samias_closet_enqueue_assets' );
