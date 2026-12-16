<?php
/**
 * Customer Loyalty, VIP Membership, Referrals & Appreciation Engine.
 *
 * Ties directly to real WooCommerce orders & refunds with idempotent reference keys
 * to prevent duplicate points or fraudulent claims.
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_Loyalty_Appreciation {

	/**
	 * Membership tier thresholds (lifetime earned points).
	 */
	public static function get_tier_thresholds() {
		return apply_filters(
			'samias_closet_tier_thresholds',
			array(
				'Silver'   => 0,
				'Gold'     => 1000,
				'Platinum' => 3000,
				'VIP'      => 6000,
			)
		);
	}

	/**
	 * Wire WooCommerce order, refund, review, and theme filter hooks.
	 */
	public static function init() {
		add_action( 'woocommerce_order_status_completed', array( __CLASS__, 'award_order_points' ), 10, 1 );
		add_action( 'woocommerce_order_refunded', array( __CLASS__, 'reverse_refund_points' ), 10, 2 );
		add_action( 'comment_post', array( __CLASS__, 'maybe_award_verified_review' ), 10, 3 );

		// Connect directly to the SAMIA'S CLOSET WordPress Theme filters.
		add_filter( 'samias_closet_customer_rewards_summary', array( __CLASS__, 'provide_theme_rewards_summary' ), 10, 2 );
	}

	/**
	 * Compute user's active available points balance.
	 *
	 * @param int $user_id User ID.
	 * @return int
	 */
	public static function get_user_points( $user_id ) {
		global $wpdb;
		$table = $wpdb->prefix . 'sc_loyalty_ledger';
		$sum   = $wpdb->get_var(
			$wpdb->prepare( "SELECT COALESCE(SUM(points_delta), 0) FROM {$table} WHERE user_id = %d", absint( $user_id ) )
		);
		return max( 0, (int) $sum );
	}

	/**
	 * Compute lifetime earned points (determines membership tier progression).
	 *
	 * @param int $user_id User ID.
	 * @return int
	 */
	public static function get_lifetime_earned_points( $user_id ) {
		global $wpdb;
		$table = $wpdb->prefix . 'sc_loyalty_ledger';
		$sum   = $wpdb->get_var(
			$wpdb->prepare( "SELECT COALESCE(SUM(points_delta), 0) FROM {$table} WHERE user_id = %d AND points_delta > 0", absint( $user_id ) )
		);
		return max( 0, (int) $sum );
	}

	/**
	 * Resolve user's membership tier from lifetime points.
	 *
	 * @param int $user_id User ID.
	 * @return string Silver | Gold | Platinum | VIP
	 */
	public static function get_user_tier( $user_id ) {
		$earned     = self::get_lifetime_earned_points( $user_id );
		$thresholds = self::get_tier_thresholds();
		$tier       = 'Silver';

		foreach ( $thresholds as $name => $min_points ) {
			if ( $earned >= $min_points ) {
				$tier = $name;
			}
		}
		return $tier;
	}

	/**
	 * Idempotently record a loyalty ledger transaction using a unique reference_key.
	 *
	 * @param int    $user_id       User ID.
	 * @param int    $order_id      Optional Order ID.
	 * @param string $event_type    Event slug.
	 * @param int    $points_delta  Positive or negative integer.
	 * @param string $reference_key Unique deduplication key.
	 * @param string $note          Audit note.
	 * @return bool True if inserted, false if duplicate.
	 */
	public static function record_transaction( $user_id, $order_id, $event_type, $points_delta, $reference_key, $note = '' ) {
		global $wpdb;

		$user_id = absint( $user_id );
		if ( ! $user_id || 0 === (int) $points_delta ) {
			return false;
		}

		$table  = $wpdb->prefix . 'sc_loyalty_ledger';
		$exists = $wpdb->get_var(
			$wpdb->prepare( "SELECT id FROM {$table} WHERE reference_key = %s", sanitize_text_field( $reference_key ) )
		);

		if ( $exists ) {
			return false; // Duplicate prevented.
		}

		$tier = self::get_user_tier( $user_id );

		$inserted = $wpdb->insert(
			$table,
			array(
				'user_id'       => $user_id,
				'order_id'      => absint( $order_id ),
				'event_type'    => sanitize_key( $event_type ),
				'points_delta'  => (int) $points_delta,
				'tier_snapshot' => $tier,
				'reference_key' => sanitize_text_field( $reference_key ),
				'note'          => sanitize_text_field( $note ),
				'created_at'    => current_time( 'mysql', true ),
			),
			array( '%d', '%d', '%s', '%d', '%s', '%s', '%s', '%s' )
		);

		return (bool) $inserted;
	}

	/**
	 * Award purchase points and milestone appreciation bonuses on completed WooCommerce orders.
	 *
	 * @param int $order_id WooCommerce Order ID.
	 */
	public static function award_order_points( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order ) {
			return;
		}

		$user_id = $order->get_user_id();
		if ( ! $user_id ) {
			return;
		}

		$net_total = max( 0, (float) $order->get_total() - (float) $order->get_total_refunded() );
		$rate      = (float) apply_filters( 'samias_closet_points_per_currency', 1.0 );
		$points    = (int) floor( $net_total * $rate );

		if ( $points > 0 ) {
			self::record_transaction(
				$user_id,
				$order_id,
				'order_purchase',
				$points,
				'order_' . $order_id,
				sprintf( 'Order #%s completed', $order->get_order_number() )
			);
		}

		// Milestone Appreciation: 1st order and 5th completed order.
		$completed_orders = wc_get_orders(
			array(
				'customer_id' => $user_id,
				'status'      => array( 'wc-completed' ),
				'return'      => 'ids',
				'limit'       => 6,
			)
		);
		$count = count( $completed_orders );

		if ( 1 === $count ) {
			self::record_transaction(
				$user_id,
				$order_id,
				'milestone_first_order',
				150,
				'milestone_1st_' . $user_id,
				__( 'First order appreciation bonus', 'samias-closet-core' )
			);
		} elseif ( 5 === $count ) {
			self::record_transaction(
				$user_id,
				$order_id,
				'milestone_fifth_order',
				400,
				'milestone_5th_' . $user_id,
				__( 'Fifth order loyalty appreciation bonus', 'samias-closet-core' )
			);
		}
	}

	/**
	 * Reverse points proportionately when an order is refunded.
	 *
	 * @param int $order_id  Order ID.
	 * @param int $refund_id Refund ID.
	 */
	public static function reverse_refund_points( $order_id, $refund_id ) {
		$order  = wc_get_order( $order_id );
		$refund = wc_get_order( $refund_id );
		if ( ! $order || ! $refund || ! $order->get_user_id() ) {
			return;
		}

		$refunded_amount = abs( (float) $refund->get_amount() );
		$points_to_deduct = (int) floor( $refunded_amount );
		if ( $points_to_deduct > 0 ) {
			self::record_transaction(
				$order->get_user_id(),
				$order_id,
				'order_refund',
				-$points_to_deduct,
				'refund_' . $refund_id,
				sprintf( 'Points reversed for refund #%d', $refund_id )
			);
		}
	}

	/**
	 * Award points for verified WooCommerce product reviews.
	 *
	 * @param int        $comment_id Comment ID.
	 * @param int|string $approved   Approval status.
	 * @param array      $commentdata Comment data.
	 */
	public static function maybe_award_verified_review( $comment_id, $approved, $commentdata ) {
		if ( 1 !== (int) $approved || empty( $commentdata['user_id'] ) ) {
			return;
		}
		$post_id = absint( $commentdata['comment_post_ID'] ?? 0 );
		if ( 'product' !== get_post_type( $post_id ) ) {
			return;
		}
		if ( function_exists( 'wc_review_is_from_verified_owner' ) && wc_review_is_from_verified_owner( $comment_id ) ) {
			self::record_transaction(
				absint( $commentdata['user_id'] ),
				0,
				'verified_review',
				75,
				'review_' . $comment_id,
				__( 'Verified garment review appreciation', 'samias-closet-core' )
			);
		}
	}

	/**
	 * Redeem points for a single-use customer-locked WooCommerce discount voucher.
	 *
	 * @param int $user_id User ID.
	 * @param int $points  Points to redeem (minimum 200 -> $10).
	 * @return string|WP_Error Coupon code or error.
	 */
	public static function redeem_points_for_voucher( $user_id, $points = 200 ) {
		$user_id = absint( $user_id );
		$points  = absint( $points );
		$balance = self::get_user_points( $user_id );

		if ( $points < 200 || $balance < $points ) {
			return new WP_Error( 'sc_insufficient_points', __( 'Minimum 200 available points required for redemption.', 'samias-closet-core' ) );
		}

		$user = get_userdata( $user_id );
		if ( ! $user || ! class_exists( 'WC_Coupon' ) ) {
			return new WP_Error( 'sc_cannot_redeem', __( 'Account and WooCommerce required.', 'samias-closet-core' ) );
		}

		$discount_amount = round( $points / 20, 2 ); // 200 pts = $10.
		$code            = strtoupper( 'SCLOYALTY-' . wp_generate_password( 7, false, false ) );

		$coupon = new WC_Coupon();
		$coupon->set_code( $code );
		$coupon->set_discount_type( 'fixed_cart' );
		$coupon->set_amount( $discount_amount );
		$coupon->set_individual_use( true );
		$coupon->set_usage_limit( 1 );
		$coupon->set_usage_limit_per_user( 1 );
		$coupon->set_email_restrictions( array( $user->user_email ) );
		$coupon->set_date_expires( strtotime( '+30 days' ) );
		$coupon->save();

		self::record_transaction(
			$user_id,
			0,
			'points_redeemed',
			-$points,
			'redeem_' . $code,
			sprintf( 'Redeemed %d points for voucher %s', $points, $code )
		);

		return $code;
	}

	/**
	 * Admin-approved Surprise Customer of the Month reward issuance.
	 *
	 * @param int    $user_id Selected Customer ID.
	 * @param int    $bonus_points Bonus loyalty points.
	 * @param string $note    Personal note from owner.
	 * @return bool
	 */
	public static function approve_customer_of_the_month( $user_id, $bonus_points, $note ) {
		if ( ! current_user_can( 'manage_woocommerce' ) ) {
			return false;
		}
		$ym = gmdate( 'Y-m' );
		$ok = self::record_transaction(
			absint( $user_id ),
			0,
			'customer_of_month',
			absint( $bonus_points ),
			'cotm_' . $ym . '_' . absint( $user_id ),
			$note ? $note : __( 'Surprise Customer of the Month recognition', 'samias-closet-core' )
		);

		if ( $ok ) {
			update_option(
				'sc_customer_of_month_' . $ym,
				array(
					'user_id'     => absint( $user_id ),
					'points'      => absint( $bonus_points ),
					'approved_by' => get_current_user_id(),
					'approved_at' => current_time( 'mysql', true ),
				)
			);
			SC_Core_Installer::log_activity( 'customer_of_month_approved', sprintf( 'Approved Customer of the Month for user #%d (%s)', $user_id, $ym ) );
		}

		return $ok;
	}

	/**
	 * Populate theme filter `samias_closet_customer_rewards_summary`.
	 *
	 * @param array|null $summary Existing summary.
	 * @param int        $user_id User ID.
	 * @return array
	 */
	public static function provide_theme_rewards_summary( $summary, $user_id ) {
		return array(
			'points'       => self::get_user_points( $user_id ),
			'tier'         => self::get_user_tier( $user_id ),
			'vouchers'     => array(),
			'weekly_offer' => (string) get_option( 'sc_active_weekly_offer_copy', '' ),
		);
	}
}
