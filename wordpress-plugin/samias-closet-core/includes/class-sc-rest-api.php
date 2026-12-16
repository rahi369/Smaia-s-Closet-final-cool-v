<?php
/**
 * Secure REST API Endpoints for Push Subscriptions, Service Worker, and Click Tracking.
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_REST_API {

	/**
	 * Register REST routes under `samias-closet/v1`.
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Define capability-checked endpoints.
	 */
	public static function register_routes() {
		register_rest_route(
			'samias-closet/v1',
			'/push/subscribe',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return is_user_logged_in();
				},
				'callback'            => array( __CLASS__, 'handle_subscribe' ),
			)
		);

		register_rest_route(
			'samias-closet/v1',
			'/push/click',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => array( __CLASS__, 'handle_click_track' ),
			)
		);

		register_rest_route(
			'samias-closet/v1',
			'/track-click',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => array( __CLASS__, 'handle_product_click' ),
			)
		);

		register_rest_route(
			'samias-closet/v1',
			'/sw.js',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => array( __CLASS__, 'serve_service_worker' ),
			)
		);
	}

	/**
	 * Store authenticated user's push subscription.
	 *
	 * @param WP_REST_Request $request Request object.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function handle_subscribe( $request ) {
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			return new WP_Error( 'sc_bad_payload', __( 'Invalid JSON payload.', 'samias-closet-core' ), array( 'status' => 400 ) );
		}

		$result = SC_Push_Engine::save_subscription( get_current_user_id(), $params );
		if ( is_wp_error( $result ) ) {
			return $result;
		}

		return rest_ensure_response(
			array(
				'subscribed' => true,
				'id'         => $result,
			)
		);
	}

	/**
	 * Increment push campaign click counter when notification is opened.
	 *
	 * @param WP_REST_Request $request Request object.
	 * @return WP_REST_Response
	 */
	public static function handle_click_track( $request ) {
		global $wpdb;
		$campaign_id = absint( $request->get_param( 'campaign_id' ) );
		if ( $campaign_id ) {
			$table = $wpdb->prefix . 'sc_push_campaigns';
			$wpdb->query(
				$wpdb->prepare( "UPDATE {$table} SET click_count = click_count + 1 WHERE id = %d", $campaign_id )
			);
		}
		return rest_ensure_response( array( 'recorded' => true ) );
	}

	/**
	 * Record customer product click counts (view, quick_view, add_to_cart) for Owner Control Center analytics.
	 *
	 * @param WP_REST_Request $request Request object.
	 * @return WP_REST_Response
	 */
	public static function handle_product_click( $request ) {
		global $wpdb;
		$params       = $request->get_json_params();
		$product_id   = absint( is_array( $params ) && isset( $params['product_id'] ) ? $params['product_id'] : $request->get_param( 'product_id' ) );
		$product_name = sanitize_text_field( is_array( $params ) && isset( $params['product_name'] ) ? $params['product_name'] : ( $request->get_param( 'product_name' ) ?? '' ) );
		$action_type  = sanitize_key( is_array( $params ) && isset( $params['action_type'] ) ? $params['action_type'] : ( $request->get_param( 'action_type' ) ?? 'view' ) );

		if ( ! $product_id ) {
			return rest_ensure_response( array( 'recorded' => false ) );
		}

		if ( empty( $product_name ) && function_exists( 'wc_get_product' ) ) {
			$prod = wc_get_product( $product_id );
			if ( $prod ) {
				$product_name = $prod->get_name();
			}
		}

		$view_inc = ( 'view' === $action_type ) ? 1 : 0;
		$qv_inc   = ( 'quick_view' === $action_type ) ? 1 : 0;
		$atc_inc  = ( 'add_to_cart' === $action_type ) ? 1 : 0;
		$now      = current_time( 'mysql', true );
		$table    = $wpdb->prefix . 'sc_product_clicks';

		$wpdb->query(
			$wpdb->prepare(
				"INSERT INTO {$table} (product_id, product_name, total_clicks, view_clicks, quick_view_clicks, add_to_cart_clicks, last_clicked_at)
				VALUES (%d, %s, 1, %d, %d, %d, %s)
				ON DUPLICATE KEY UPDATE
					product_name = IF(%s <> '', %s, product_name),
					total_clicks = total_clicks + 1,
					view_clicks = view_clicks + %d,
					quick_view_clicks = quick_view_clicks + %d,
					add_to_cart_clicks = add_to_cart_clicks + %d,
					last_clicked_at = %s",
				$product_id,
				$product_name,
				$view_inc,
				$qv_inc,
				$atc_inc,
				$now,
				$product_name,
				$product_name,
				$view_inc,
				$qv_inc,
				$atc_inc,
				$now
			)
		);

		return rest_ensure_response( array( 'recorded' => true ) );
	}

	/**
	 * Serve root-compatible Service Worker script with Service-Worker-Allowed header.
	 */
	public static function serve_service_worker() {
		$sw_file = SC_CORE_DIR . 'assets/js/sw-push.js';
		if ( ! file_exists( $sw_file ) ) {
			return new WP_Error( 'sc_missing_sw', 'Service worker missing', array( 'status' => 404 ) );
		}

		header( 'Content-Type: application/javascript; charset=utf-8' );
		header( 'Service-Worker-Allowed: /' );
		readfile( $sw_file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile
		exit;
	}
}
