<?php
/**
 * Third-party plugin compatibility helpers.
 *
 * Detects real active plugins without creating fake UI stubs.
 * Supported integrations:
 *  - YITH WooCommerce Wishlist / TI WooCommerce Wishlist
 *  - Advanced Shipment Tracking (AST) for WooCommerce
 *  - Filter Everything / WooCommerce Product Filters
 *  - Yoast SEO / Rank Math breadcrumbs
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

/**
 * Determine whether a compatible Wishlist plugin is active.
 *
 * @return string|false Plugin slug ('yith', 'ti') or false.
 */
function samias_closet_get_wishlist_provider() {
	if ( defined( 'YITH_WCWL' ) || class_exists( 'YITH_WCWL' ) ) {
		return 'yith';
	}
	if ( defined( 'TINVWL_FVERSION' ) || function_exists( 'tinv_get_option' ) ) {
		return 'ti';
	}
	return false;
}

/**
 * Return Wishlist page URL if a supported plugin is active.
 *
 * @return string
 */
function samias_closet_get_wishlist_url() {
	$provider = samias_closet_get_wishlist_provider();
	if ( 'yith' === $provider && function_exists( 'YITH_WCWL' ) ) {
		return esc_url( YITH_WCWL()->get_wishlist_url() );
	}
	if ( 'ti' === $provider && function_exists( 'tinv_url_wishlist_default' ) ) {
		return esc_url( tinv_url_wishlist_default() );
	}
	return '';
}

/**
 * Render Wishlist button on product cards or PDP only when a real Wishlist plugin is installed.
 *
 * @param int $product_id WooCommerce Product ID.
 */
function samias_closet_render_wishlist_button( $product_id = 0 ) {
	$provider = samias_closet_get_wishlist_provider();
	if ( ! $provider ) {
		return;
	}

	$product_id = absint( $product_id );
	if ( 'yith' === $provider ) {
		echo do_shortcode( '[yith_wcwl_add_to_wishlist product_id="' . $product_id . '"]' );
	} elseif ( 'ti' === $provider ) {
		echo do_shortcode( '[ti_wishlists_addtowishlist product_id="' . $product_id . '"]' );
	}
}

/**
 * Render SEO plugin breadcrumbs if Yoast SEO or Rank Math is active, falling back to WooCommerce breadcrumb.
 */
function samias_closet_render_breadcrumbs() {
	if ( function_exists( 'yoast_breadcrumb' ) ) {
		yoast_breadcrumb( '<nav class="sc-breadcrumbs" aria-label="Breadcrumb">', '</nav>' );
		return;
	}
	if ( function_exists( 'rank_math_the_breadcrumbs' ) ) {
		echo '<nav class="sc-breadcrumbs" aria-label="Breadcrumb">';
		rank_math_the_breadcrumbs();
		echo '</nav>';
		return;
	}
	if ( function_exists( 'woocommerce_breadcrumb' ) ) {
		woocommerce_breadcrumb();
	}
}

/**
 * Show an unobtrusive admin-only notice listing recommended optional plugins if WooCommerce is inactive.
 */
function samias_closet_admin_compatibility_notice() {
	if ( ! current_user_can( 'install_plugins' ) ) {
		return;
	}

	if ( ! class_exists( 'WooCommerce' ) ) {
		echo '<div class="notice notice-warning is-dismissible"><p>';
		echo esc_html__( 'SAMIA’S CLOSET works best with WooCommerce active for shop archives, variable products, cart, checkout, and My Account templates.', 'samias-closet' );
		echo '</p></div>';
	}
}
add_action( 'admin_notices', 'samias_closet_admin_compatibility_notice' );
