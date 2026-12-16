<?php
/**
 * Security, sanitization, escaping, and AJAX newsletter helpers.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

/**
 * Sanitize checkbox values from the Customizer.
 *
 * @param mixed $checked Input value.
 * @return bool
 */
function samias_closet_sanitize_checkbox( $checked ) {
	return ( isset( $checked ) && true === (bool) $checked );
}

/**
 * Sanitize a safe external or internal URL with https/http fallback.
 *
 * @param string $url Raw URL.
 * @return string
 */
function samias_closet_sanitize_url( $url ) {
	return esc_url_raw( trim( (string) $url ) );
}

/**
 * Output a safe image placeholder URL when no attachment is assigned.
 *
 * @param string $slot Placeholder slot name.
 * @return string
 */
function samias_closet_get_placeholder_url( $slot = 'product' ) {
	$allowed = array(
		'hero'    => 'hero-placeholder.svg',
		'women'   => 'collection-women-placeholder.svg',
		'men'     => 'collection-men-placeholder.svg',
		'story'   => 'story-placeholder.svg',
		'promo'   => 'promo-placeholder.svg',
		'product' => 'product-placeholder.svg',
	);

	$filename = isset( $allowed[ $slot ] ) ? $allowed[ $slot ] : $allowed['product'];
	return esc_url( SAMIAS_CLOSET_URI . '/assets/images/placeholders/' . $filename );
}

/**
 * Handle nonce-verified AJAX newsletter subscription.
 *
 * Stores consent timestamp and email cleanly via WordPress options/hook so
 * third-party ESP plugins (Mailchimp, FluentCRM, Klaviyo) can attach via
 * `do_action( 'samias_closet_newsletter_subscribed', $email )`.
 */
function samias_closet_handle_newsletter_ajax() {
	check_ajax_referer( 'samias_closet_nonce', 'nonce' );

	$raw_email = isset( $_POST['email'] ) ? wp_unslash( $_POST['email'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
	$email     = sanitize_email( $raw_email );

	if ( ! is_email( $email ) ) {
		wp_send_json_error(
			array(
				'message' => __( 'Please enter a valid email address.', 'samias-closet' ),
			),
			400
		);
	}

	/**
	 * Fires when a visitor subscribes via the theme newsletter form.
	 *
	 * @param string $email Sanitized subscriber email.
	 */
	do_action( 'samias_closet_newsletter_subscribed', $email );

	$subscribers = get_option( 'samias_closet_newsletter_subscribers', array() );
	if ( ! is_array( $subscribers ) ) {
		$subscribers = array();
	}

	$hash = hash( 'sha256', strtolower( $email ) );
	if ( ! isset( $subscribers[ $hash ] ) ) {
		$subscribers[ $hash ] = array(
			'email'         => $email,
			'subscribed_at' => gmdate( 'c' ),
		);
		update_option( 'samias_closet_newsletter_subscribers', $subscribers, false );
	}

	wp_send_json_success(
		array(
			'message' => __( 'Thank you. You are on the SAMIA’S CLOSET private list.', 'samias-closet' ),
		)
	);
}
add_action( 'wp_ajax_samias_closet_newsletter', 'samias_closet_handle_newsletter_ajax' );
add_action( 'wp_ajax_nopriv_samias_closet_newsletter', 'samias_closet_handle_newsletter_ajax' );
