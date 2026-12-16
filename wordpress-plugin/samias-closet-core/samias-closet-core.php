<?php
/**
 * Plugin Name:       SAMIA'S CLOSET Core — Luxury Commerce, Loyalty & Intelligence
 * Description:       Modular companion plugin for SAMIA'S CLOSET (Rajnagar, Moulvibazar, Bangladesh) providing Personal Touch Web Push Notifications, Birthday Club & Special Occasions, Loyalty & VIP Membership, Style Profiles, Complete The Look, Gift Experience, Smart Customer Care, Campaign Studio, and the Owner & Developer Control Center.
 * Version:           1.0.0
 * Author:            Md. Humaun Husen Rahi
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * WC requires at least: 8.0
 * WC tested up to:   9.4
 * Text Domain:       samias-closet-core
 * License:           GPL-2.0-or-later
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

define( 'SC_CORE_VERSION', '1.0.0' );
define( 'SC_CORE_FILE', __FILE__ );
define( 'SC_CORE_DIR', plugin_dir_path( __FILE__ ) );
define( 'SC_CORE_URL', plugin_dir_url( __FILE__ ) );

require_once SC_CORE_DIR . 'includes/class-sc-installer.php';
require_once SC_CORE_DIR . 'includes/class-sc-push-engine.php';
require_once SC_CORE_DIR . 'includes/class-sc-birthday-engine.php';
require_once SC_CORE_DIR . 'includes/class-sc-loyalty-appreciation.php';
require_once SC_CORE_DIR . 'includes/class-sc-smart-commerce.php';
require_once SC_CORE_DIR . 'includes/class-sc-my-account.php';
require_once SC_CORE_DIR . 'includes/class-sc-rest-api.php';
require_once SC_CORE_DIR . 'includes/class-sc-owner-control-center.php';

register_activation_hook( __FILE__, array( 'SC_Core_Installer', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'SC_Core_Installer', 'deactivate' ) );

/**
 * Declare WooCommerce High-Performance Order Storage (HPOS) compatibility.
 */
add_action(
	'before_woocommerce_init',
	function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
		}
	}
);

/**
 * Bootstrap plugin modules once plugins are loaded.
 */
function samias_closet_core_init() {
	load_plugin_textdomain( 'samias-closet-core', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );

	SC_Push_Engine::init();
	SC_Birthday_Engine::init();
	SC_Loyalty_Appreciation::init();
	SC_Smart_Commerce::init();
	SC_My_Account::init();
	SC_REST_API::init();
	SC_Owner_Control_Center::init();
}
add_action( 'plugins_loaded', 'samias_closet_core_init' );

/**
 * Enqueue frontend account & push client scripts cleanly.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style(
			'sc-core-account-portal',
			SC_CORE_URL . 'assets/css/account-portal.css',
			array(),
			SC_CORE_VERSION
		);

		wp_enqueue_script(
			'sc-core-click-tracker',
			SC_CORE_URL . 'assets/js/click-tracker.js',
			array(),
			SC_CORE_VERSION,
			true
		);

		wp_localize_script(
			'sc-core-click-tracker',
			'scTrackConfig',
			array(
				'trackUrl' => esc_url_raw( rest_url( 'samias-closet/v1/track-click' ) ),
			)
		);

		if ( is_user_logged_in() ) {
			wp_enqueue_script(
				'sc-core-push-client',
				SC_CORE_URL . 'assets/js/push-client.js',
				array(),
				SC_CORE_VERSION,
				true
			);

			wp_localize_script(
				'sc-core-push-client',
				'scPushConfig',
				array(
					'restUrl'      => esc_url_raw( rest_url( 'samias-closet/v1/' ) ),
					'nonce'        => wp_create_nonce( 'wp_rest' ),
					'swUrl'        => esc_url_raw( rest_url( 'samias-closet/v1/sw.js' ) ),
					'vapidPublic'  => esc_html( SC_Push_Engine::get_vapid_public_key() ),
					'isConfigured' => SC_Push_Engine::is_provider_configured(),
				)
			);
		}
	}
);

/**
 * Maintenance mode front-end gate controlled from Developer Center.
 */
add_action(
	'template_redirect',
	function () {
		if ( ! get_option( 'sc_maintenance_mode', false ) ) {
			return;
		}
		if ( current_user_can( 'manage_woocommerce' ) || is_admin() || wp_doing_ajax() ) {
			return;
		}
		if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
			return;
		}
		wp_die(
			'<h1>' . esc_html__( 'SAMIA’S CLOSET — Private Atelier Maintenance', 'samias-closet-core' ) . '</h1><p>' . esc_html__( 'Our digital boutique is briefly closed for curated updates. Please return shortly.', 'samias-closet-core' ) . '</p>',
			esc_html__( 'Maintenance Mode', 'samias-closet-core' ),
			array( 'response' => 503 )
		);
	},
	1
);
