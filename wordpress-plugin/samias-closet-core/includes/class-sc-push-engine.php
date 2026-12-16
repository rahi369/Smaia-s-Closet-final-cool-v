<?php
/**
 * Personal Touch Web Push Notification Engine.
 *
 * Uses configurable VAPID Web Push or Firebase Cloud Messaging (FCM) server configuration.
 * Never hardcodes credentials, never sends to unsubscribed/unpermitted users,
 * and never claims delivery unless confirmed by the push endpoint.
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_Push_Engine {

	/**
	 * Initialize hooks and scheduled dispatch listener.
	 */
	public static function init() {
		add_action( 'sc_core_dispatch_campaign_event', array( __CLASS__, 'execute_campaign' ), 10, 1 );
	}

	/**
	 * Retrieve VAPID public key from wp-config constant or WP options.
	 *
	 * @return string
	 */
	public static function get_vapid_public_key() {
		if ( defined( 'SAMIAS_CLOSET_VAPID_PUBLIC' ) && SAMIAS_CLOSET_VAPID_PUBLIC ) {
			return (string) SAMIAS_CLOSET_VAPID_PUBLIC;
		}
		return (string) get_option( 'sc_push_vapid_public', '' );
	}

	/**
	 * Retrieve VAPID private key or FCM server key from wp-config constant or WP options.
	 *
	 * @return string
	 */
	private static function get_provider_secret() {
		if ( defined( 'SAMIAS_CLOSET_FCM_KEY' ) && SAMIAS_CLOSET_FCM_KEY ) {
			return (string) SAMIAS_CLOSET_FCM_KEY;
		}
		if ( defined( 'SAMIAS_CLOSET_VAPID_PRIVATE' ) && SAMIAS_CLOSET_VAPID_PRIVATE ) {
			return (string) SAMIAS_CLOSET_VAPID_PRIVATE;
		}
		$fcm = (string) get_option( 'sc_push_fcm_server_key', '' );
		if ( ! empty( $fcm ) ) {
			return $fcm;
		}
		return (string) get_option( 'sc_push_vapid_private', '' );
	}

	/**
	 * Determine whether a real push provider is configured.
	 *
	 * @return bool
	 */
	public static function is_provider_configured() {
		$public = self::get_vapid_public_key();
		$secret = self::get_provider_secret();
		return ( ! empty( $public ) && ! empty( $secret ) && is_ssl() );
	}

	/**
	 * Save or update a verified browser push subscription for a logged-in customer.
	 *
	 * @param int   $user_id WordPress User ID.
	 * @param array $data    Subscription payload.
	 * @return int|WP_Error
	 */
	public static function save_subscription( $user_id, $data ) {
		global $wpdb;

		$user_id  = absint( $user_id );
		$endpoint = isset( $data['endpoint'] ) ? esc_url_raw( $data['endpoint'] ) : '';
		if ( ! $user_id || empty( $endpoint ) ) {
			return new WP_Error( 'sc_invalid_sub', __( 'Invalid push subscription endpoint.', 'samias-closet-core' ) );
		}

		$parsed = wp_parse_url( $endpoint );
		if ( empty( $parsed['scheme'] ) || 'https' !== strtolower( $parsed['scheme'] ) ) {
			return new WP_Error( 'sc_https_required', __( 'Push endpoints must use HTTPS.', 'samias-closet-core' ) );
		}

		$hash  = hash( 'sha256', $endpoint );
		$table = $wpdb->prefix . 'sc_push_subscriptions';
		$now   = current_time( 'mysql', true );

		$existing = $wpdb->get_var(
			$wpdb->prepare( "SELECT id FROM {$table} WHERE endpoint_hash = %s", $hash )
		);

		$row = array(
			'user_id'            => $user_id,
			'endpoint_hash'      => $hash,
			'endpoint'           => $endpoint,
			'p256dh'             => isset( $data['p256dh'] ) ? sanitize_text_field( $data['p256dh'] ) : '',
			'auth'               => isset( $data['auth'] ) ? sanitize_text_field( $data['auth'] ) : '',
			'device_label'       => isset( $data['device_label'] ) ? sanitize_text_field( $data['device_label'] ) : 'Browser Device',
			'pref_transactional' => isset( $data['pref_transactional'] ) ? absint( (bool) $data['pref_transactional'] ) : 1,
			'pref_promotional'   => isset( $data['pref_promotional'] ) ? absint( (bool) $data['pref_promotional'] ) : 1,
			'status'             => 'active',
			'last_used_at'       => $now,
		);

		if ( $existing ) {
			$wpdb->update( $table, $row, array( 'id' => absint( $existing ) ) );
			return absint( $existing );
		}

		$row['created_at'] = $now;
		$wpdb->insert( $table, $row );
		return absint( $wpdb->insert_id );
	}

	/**
	 * Personalize notification copy using verified customer account name and store variables.
	 *
	 * @param string $template Raw template string.
	 * @param array  $vars     Replacement map.
	 * @return string
	 */
	public static function personalize_copy( $template, $vars ) {
		$defaults = array(
			'{customer_name}' => __( 'Valued Client', 'samias-closet-core' ),
			'{product_name}'  => '',
			'{discount}'      => '',
			'{coupon_code}'   => '',
			'{store_name}'    => get_bloginfo( 'name' ),
		);
		$merged   = array_merge( $defaults, $vars );
		return str_replace( array_keys( $merged ), array_values( $merged ), wp_strip_all_tags( $template ) );
	}

	/**
	 * Create a draft or scheduled campaign in the database.
	 *
	 * @param array $args Campaign attributes.
	 * @return int Campaign ID.
	 */
	public static function create_campaign( $args ) {
		global $wpdb;
		$table = $wpdb->prefix . 'sc_push_campaigns';

		$wpdb->insert(
			$table,
			array(
				'title'           => sanitize_text_field( $args['title'] ?? '' ),
				'body'            => sanitize_textarea_field( $args['body'] ?? '' ),
				'campaign_type'   => sanitize_key( $args['campaign_type'] ?? 'new_collection' ),
				'target_segment'  => sanitize_key( $args['target_segment'] ?? 'all' ),
				'target_category' => sanitize_text_field( $args['target_category'] ?? '' ),
				'action_url'      => esc_url_raw( $args['action_url'] ?? home_url( '/' ) ),
				'image_url'       => esc_url_raw( $args['image_url'] ?? '' ),
				'status'          => 'draft',
				'scheduled_at'    => ! empty( $args['scheduled_at'] ) ? sanitize_text_field( $args['scheduled_at'] ) : null,
				'created_by'      => get_current_user_id(),
				'created_at'      => current_time( 'mysql', true ),
			)
		);

		return absint( $wpdb->insert_id );
	}

	/**
	 * Execute a verified push campaign against active, permitted subscriptions.
	 *
	 * Requires real VAPID or FCM credentials; otherwise marks status `provider_required`
	 * and refuses to fabricate delivery metrics.
	 *
	 * @param int $campaign_id Campaign ID.
	 * @return array Result summary.
	 */
	public static function execute_campaign( $campaign_id ) {
		global $wpdb;

		$campaign_id    = absint( $campaign_id );
		$campaigns_tbl  = $wpdb->prefix . 'sc_push_campaigns';
		$subs_tbl       = $wpdb->prefix . 'sc_push_subscriptions';
		$campaign       = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$campaigns_tbl} WHERE id = %d", $campaign_id ) );

		if ( ! $campaign ) {
			return array( 'ok' => false, 'reason' => 'not_found' );
		}

		if ( ! self::is_provider_configured() ) {
			$wpdb->update(
				$campaigns_tbl,
				array( 'status' => 'provider_required' ),
				array( 'id' => $campaign_id )
			);
			return array(
				'ok'      => false,
				'reason'  => 'provider_not_configured',
				'message' => __( 'Web Push / FCM provider keys and HTTPS are required before dispatching notifications.', 'samias-closet-core' ),
			);
		}

		$is_transactional = in_array( $campaign->campaign_type, array( 'restock_alert', 'order_update' ), true );
		$pref_col         = $is_transactional ? 'pref_transactional' : 'pref_promotional';

		$subs = $wpdb->get_results(
			"SELECT * FROM {$subs_tbl} WHERE status = 'active' AND {$pref_col} = 1" // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		);

		$sent   = 0;
		$failed = 0;

		foreach ( $subs as $sub ) {
			if ( ! self::user_matches_segment( $sub->user_id, $campaign->target_segment, $campaign->target_category ) ) {
				continue;
			}

			$user = get_userdata( $sub->user_id );
			$name = $user && ! empty( $user->first_name ) ? $user->first_name : ( $user ? $user->display_name : __( 'Client', 'samias-closet-core' ) );

			$payload = array(
				'title' => self::personalize_copy( $campaign->title, array( '{customer_name}' => $name ) ),
				'body'  => self::personalize_copy( $campaign->body, array( '{customer_name}' => $name ) ),
				'url'   => add_query_arg(
					array(
						'sc_push_campaign' => $campaign_id,
					),
					$campaign->action_url ? $campaign->action_url : home_url( '/' )
				),
				'image' => $campaign->image_url,
			);

			$dispatch = self::send_to_endpoint( $sub, $payload );

			if ( 'expired' === $dispatch ) {
				$wpdb->update( $subs_tbl, array( 'status' => 'expired' ), array( 'id' => $sub->id ) );
				$failed++;
			} elseif ( true === $dispatch ) {
				$sent++;
			} else {
				$failed++;
			}
		}

		$wpdb->update(
			$campaigns_tbl,
			array(
				'status'     => 'sent',
				'sent_at'    => current_time( 'mysql', true ),
				'sent_count' => $sent,
				'failed_count' => $failed,
			),
			array( 'id' => $campaign_id )
		);

		SC_Core_Installer::log_activity(
			'push_campaign_sent',
			sprintf( 'Dispatched push campaign #%d (%d confirmed, %d failed/expired)', $campaign_id, $sent, $failed )
		);

		return array(
			'ok'     => true,
			'sent'   => $sent,
			'failed' => $failed,
		);
	}

	/**
	 * Dispatch payload to FCM or Web Push endpoint using configured credentials.
	 *
	 * @param object $sub     Subscription DB row.
	 * @param array  $payload Notification payload.
	 * @return bool|string True if HTTP 200-202, 'expired' on 404/410, false otherwise.
	 */
	private static function send_to_endpoint( $sub, $payload ) {
		$fcm_key = defined( 'SAMIAS_CLOSET_FCM_KEY' ) ? SAMIAS_CLOSET_FCM_KEY : get_option( 'sc_push_fcm_server_key', '' );

		if ( ! empty( $fcm_key ) && false !== strpos( $sub->endpoint, 'fcm.googleapis.com' ) ) {
			$parts = explode( '/', rtrim( $sub->endpoint, '/' ) );
			$token = end( $parts );

			$response = wp_remote_post(
				'https://fcm.googleapis.com/fcm/send',
				array(
					'timeout' => 8,
					'headers' => array(
						'Authorization' => 'key=' . $fcm_key,
						'Content-Type'  => 'application/json',
					),
					'body'    => wp_json_encode(
						array(
							'to'           => $token,
							'notification' => array(
								'title'        => $payload['title'],
								'body'         => $payload['body'],
								'click_action' => $payload['url'],
								'image'        => $payload['image'],
							),
						)
					),
				)
			);

			if ( is_wp_error( $response ) ) {
				return false;
			}
			$code = wp_remote_retrieve_response_code( $response );
			if ( 404 === $code || 410 === $code ) {
				return 'expired';
			}
			return ( $code >= 200 && $code < 300 );
		}

		/**
		 * Extensible filter for external Web Push encryption libraries (e.g. minishlink/web-push)
		 * when sending directly to Mozilla/Apple/Chrome VAPID push services.
		 */
		$result = apply_filters( 'samias_closet_dispatch_vapid_push', null, $sub, $payload, self::get_vapid_public_key(), self::get_provider_secret() );
		if ( null !== $result ) {
			return $result;
		}

		return false;
	}

	/**
	 * Evaluate audience targeting segment for a user.
	 *
	 * @param int    $user_id  User ID.
	 * @param string $segment  Target segment key.
	 * @param string $category Target category slug.
	 * @return bool
	 */
	private static function user_matches_segment( $user_id, $segment, $category ) {
		if ( 'all' === $segment || empty( $segment ) ) {
			return true;
		}
		if ( 'vip' === $segment ) {
			$tier = SC_Loyalty_Appreciation::get_user_tier( $user_id );
			return in_array( $tier, array( 'Platinum', 'VIP' ), true );
		}
		if ( 'category' === $segment && ! empty( $category ) ) {
			$profile = SC_Smart_Commerce::get_style_profile( $user_id );
			return $profile && false !== stripos( $profile->preferred_categories, $category );
		}
		return true;
	}
}
