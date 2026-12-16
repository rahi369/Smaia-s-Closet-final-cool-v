<?php
/**
 * Database Installer & Activity Logger for SAMIA'S CLOSET Core.
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_Core_Installer {

	/**
	 * Run on plugin activation: create indexed tables and flush rewrite endpoints.
	 */
	public static function activate() {
		global $wpdb;

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$charset = $wpdb->get_charset_collate();

		$tables = array();

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_push_subscriptions (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			user_id BIGINT UNSIGNED NOT NULL,
			endpoint_hash CHAR(64) NOT NULL,
			endpoint TEXT NOT NULL,
			p256dh VARCHAR(255) NOT NULL DEFAULT '',
			auth VARCHAR(255) NOT NULL DEFAULT '',
			device_label VARCHAR(120) NOT NULL DEFAULT '',
			pref_transactional TINYINT(1) NOT NULL DEFAULT 1,
			pref_promotional TINYINT(1) NOT NULL DEFAULT 1,
			status VARCHAR(20) NOT NULL DEFAULT 'active',
			created_at DATETIME NOT NULL,
			last_used_at DATETIME NULL,
			PRIMARY KEY (id),
			UNIQUE KEY endpoint_hash (endpoint_hash),
			KEY user_status (user_id, status)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_push_campaigns (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			title VARCHAR(180) NOT NULL,
			body TEXT NOT NULL,
			campaign_type VARCHAR(60) NOT NULL,
			target_segment VARCHAR(60) NOT NULL DEFAULT 'all',
			target_category VARCHAR(120) NOT NULL DEFAULT '',
			action_url VARCHAR(255) NOT NULL DEFAULT '',
			image_url VARCHAR(255) NOT NULL DEFAULT '',
			status VARCHAR(20) NOT NULL DEFAULT 'draft',
			scheduled_at DATETIME NULL,
			sent_at DATETIME NULL,
			sent_count INT UNSIGNED NOT NULL DEFAULT 0,
			failed_count INT UNSIGNED NOT NULL DEFAULT 0,
			click_count INT UNSIGNED NOT NULL DEFAULT 0,
			created_by BIGINT UNSIGNED NOT NULL,
			created_at DATETIME NOT NULL,
			PRIMARY KEY (id),
			KEY status_sched (status, scheduled_at)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_birthday_club (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			user_id BIGINT UNSIGNED NOT NULL,
			full_name VARCHAR(160) NOT NULL,
			dob_month TINYINT UNSIGNED NOT NULL,
			dob_day TINYINT UNSIGNED NOT NULL,
			dob_year SMALLINT UNSIGNED NOT NULL,
			verified_email VARCHAR(160) NOT NULL,
			verified_phone VARCHAR(40) NOT NULL DEFAULT '',
			anniversary_date DATE NULL,
			last_voucher_year SMALLINT UNSIGNED NOT NULL DEFAULT 0,
			last_coupon_code VARCHAR(64) NOT NULL DEFAULT '',
			verification_status VARCHAR(20) NOT NULL DEFAULT 'verified',
			consent_given TINYINT(1) NOT NULL DEFAULT 1,
			updated_at DATETIME NOT NULL,
			PRIMARY KEY (id),
			UNIQUE KEY user_id (user_id),
			KEY dob_md (dob_month, dob_day)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_loyalty_ledger (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			user_id BIGINT UNSIGNED NOT NULL,
			order_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			event_type VARCHAR(50) NOT NULL,
			points_delta INT NOT NULL,
			tier_snapshot VARCHAR(30) NOT NULL DEFAULT 'Silver',
			reference_key VARCHAR(120) NOT NULL,
			note VARCHAR(255) NOT NULL DEFAULT '',
			created_at DATETIME NOT NULL,
			PRIMARY KEY (id),
			UNIQUE KEY reference_key (reference_key),
			KEY user_created (user_id, created_at)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_style_profiles (
			user_id BIGINT UNSIGNED NOT NULL,
			preferred_categories VARCHAR(255) NOT NULL DEFAULT '',
			preferred_sizes VARCHAR(120) NOT NULL DEFAULT '',
			favorite_colors VARCHAR(160) NOT NULL DEFAULT '',
			style_notes VARCHAR(255) NOT NULL DEFAULT '',
			budget_range VARCHAR(60) NOT NULL DEFAULT '',
			personalization_consent TINYINT(1) NOT NULL DEFAULT 1,
			updated_at DATETIME NOT NULL,
			PRIMARY KEY (user_id)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_product_costs (
			product_id BIGINT UNSIGNED NOT NULL,
			cost_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
			delivery_cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
			other_cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
			updated_at DATETIME NOT NULL,
			PRIMARY KEY (product_id)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_support_requests (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			user_id BIGINT UNSIGNED NOT NULL,
			order_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			request_type VARCHAR(40) NOT NULL,
			subject VARCHAR(180) NOT NULL,
			message TEXT NOT NULL,
			status VARCHAR(30) NOT NULL DEFAULT 'open',
			admin_reply TEXT NULL,
			created_at DATETIME NOT NULL,
			updated_at DATETIME NOT NULL,
			PRIMARY KEY (id),
			KEY user_status (user_id, status)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_product_clicks (
			product_id BIGINT UNSIGNED NOT NULL,
			product_name VARCHAR(255) NOT NULL DEFAULT '',
			total_clicks BIGINT UNSIGNED NOT NULL DEFAULT 0,
			view_clicks BIGINT UNSIGNED NOT NULL DEFAULT 0,
			quick_view_clicks BIGINT UNSIGNED NOT NULL DEFAULT 0,
			add_to_cart_clicks BIGINT UNSIGNED NOT NULL DEFAULT 0,
			last_clicked_at DATETIME NOT NULL,
			PRIMARY KEY (product_id),
			KEY total_clicks_idx (total_clicks)
		) $charset;";

		$tables[] = "CREATE TABLE {$wpdb->prefix}sc_activity_logs (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			actor_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			event_code VARCHAR(64) NOT NULL,
			summary VARCHAR(255) NOT NULL,
			context_json TEXT NULL,
			created_at DATETIME NOT NULL,
			PRIMARY KEY (id),
			KEY event_created (event_code, created_at)
		) $charset;";

		foreach ( $tables as $sql ) {
			dbDelta( $sql );
		}

		update_option( 'sc_core_db_version', SC_CORE_VERSION );
		flush_rewrite_rules();
	}

	/**
	 * Run on plugin deactivation.
	 */
	public static function deactivate() {
		wp_clear_scheduled_hook( 'sc_core_daily_occasions_cron' );
		flush_rewrite_rules();
	}

	/**
	 * Append an entry to the internal activity log.
	 *
	 * @param string $event_code Machine identifier.
	 * @param string $summary    Human-readable summary (no PII/secrets).
	 * @param array  $context    Optional context.
	 */
	public static function log_activity( $event_code, $summary, $context = array() ) {
		global $wpdb;
		$table = $wpdb->prefix . 'sc_activity_logs';

		$wpdb->insert(
			$table,
			array(
				'actor_id'     => get_current_user_id(),
				'event_code'   => sanitize_key( $event_code ),
				'summary'      => sanitize_text_field( $summary ),
				'context_json' => wp_json_encode( $context ),
				'created_at'   => current_time( 'mysql', true ),
			),
			array( '%d', '%s', '%s', '%s', '%s' )
		);
	}
}
