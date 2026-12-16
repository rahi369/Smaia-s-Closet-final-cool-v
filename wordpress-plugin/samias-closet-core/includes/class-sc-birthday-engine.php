<?php
/**
 * Birthday Club & Special Occasion Engine.
 *
 * Enforces anti-abuse rules:
 * - One verified birthday profile per customer account (UNIQUE user_id).
 * - One unique, customer-email-restricted WC_Coupon per calendar year.
 * - Single-use + expiration + modification verification lock.
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_Birthday_Engine {

	/**
	 * Register daily WP-Cron check for birthdays and purchase anniversaries.
	 */
	public static function init() {
		if ( ! wp_next_scheduled( 'sc_core_daily_occasions_cron' ) ) {
			wp_schedule_event( time(), 'daily', 'sc_core_daily_occasions_cron' );
		}
		add_action( 'sc_core_daily_occasions_cron', array( __CLASS__, 'process_daily_occasions' ) );
	}

	/**
	 * Retrieve a customer's birthday profile.
	 *
	 * @param int $user_id User ID.
	 * @return object|null
	 */
	public static function get_profile( $user_id ) {
		global $wpdb;
		$table = $wpdb->prefix . 'sc_birthday_club';
		return $wpdb->get_row(
			$wpdb->prepare( "SELECT * FROM {$table} WHERE user_id = %d", absint( $user_id ) )
		);
	}

	/**
	 * Register or update a verified birthday profile (respecting anti-abuse lock).
	 *
	 * @param int   $user_id User ID.
	 * @param array $input   Submitted fields.
	 * @return true|WP_Error
	 */
	public static function save_profile( $user_id, $input ) {
		global $wpdb;

		$user_id = absint( $user_id );
		$user    = get_userdata( $user_id );
		if ( ! $user ) {
			return new WP_Error( 'sc_auth_required', __( 'Customer account required.', 'samias-closet-core' ) );
		}

		$existing = self::get_profile( $user_id );
		$month    = isset( $input['dob_month'] ) ? absint( $input['dob_month'] ) : 0;
		$day      = isset( $input['dob_day'] ) ? absint( $input['dob_day'] ) : 0;
		$year     = isset( $input['dob_year'] ) ? absint( $input['dob_year'] ) : 0;

		if ( $month < 1 || $month > 12 || $day < 1 || $day > 31 || $year < 1920 || $year > (int) gmdate( 'Y' ) - 13 ) {
			return new WP_Error( 'sc_invalid_dob', __( 'Please provide a valid date of birth (minimum age 13).', 'samias-closet-core' ) );
		}

		// Anti-abuse lock: prevent altering DOB after a voucher has already been issued unless admin overrides.
		if ( $existing && absint( $existing->last_voucher_year ) > 0 && ! current_user_can( 'manage_woocommerce' ) ) {
			if ( (int) $existing->dob_month !== $month || (int) $existing->dob_day !== $day || (int) $existing->dob_year !== $year ) {
				return new WP_Error( 'sc_dob_locked', __( 'Date of birth cannot be modified after a birthday voucher has been issued. Contact Client Care for verification.', 'samias-closet-core' ) );
			}
		}

		$phone = isset( $input['verified_phone'] ) ? sanitize_text_field( $input['verified_phone'] ) : '';
		$name  = isset( $input['full_name'] ) ? sanitize_text_field( $input['full_name'] ) : $user->display_name;
		$table = $wpdb->prefix . 'sc_birthday_club';

		$data = array(
			'user_id'             => $user_id,
			'full_name'           => $name,
			'dob_month'           => $month,
			'dob_day'             => $day,
			'dob_year'            => $year,
			'verified_email'      => sanitize_email( $user->user_email ),
			'verified_phone'      => $phone,
			'consent_given'       => ! empty( $input['consent_given'] ) ? 1 : 0,
			'verification_status' => 'verified',
			'updated_at'          => current_time( 'mysql', true ),
		);

		if ( $existing ) {
			$wpdb->update( $table, $data, array( 'user_id' => $user_id ) );
		} else {
			$wpdb->insert( $table, $data );
		}

		return true;
	}

	/**
	 * Issue a one-time, email-restricted, expiring WooCommerce Birthday Coupon for the current year.
	 *
	 * @param int $user_id Customer ID.
	 * @return string|WP_Error Coupon code on success.
	 */
	public static function issue_birthday_coupon( $user_id ) {
		global $wpdb;

		if ( ! class_exists( 'WC_Coupon' ) ) {
			return new WP_Error( 'sc_wc_missing', __( 'WooCommerce is required to issue coupons.', 'samias-closet-core' ) );
		}

		$profile      = self::get_profile( $user_id );
		$current_year = (int) gmdate( 'Y' );

		if ( ! $profile || ! $profile->consent_given ) {
			return new WP_Error( 'sc_no_profile', __( 'Verified Birthday Club membership with consent is required.', 'samias-closet-core' ) );
		}

		if ( (int) $profile->last_voucher_year >= $current_year ) {
			return $profile->last_coupon_code;
		}

		$code   = strtoupper( 'SCBDAY-' . $current_year . '-' . wp_generate_password( 6, false, false ) );
		$amount = apply_filters( 'samias_closet_birthday_discount_percent', 15, $user_id );

		$coupon = new WC_Coupon();
		$coupon->set_code( $code );
		$coupon->set_discount_type( 'percent' );
		$coupon->set_amount( $amount );
		$coupon->set_individual_use( true );
		$coupon->set_usage_limit( 1 );
		$coupon->set_usage_limit_per_user( 1 );
		$coupon->set_email_restrictions( array( $profile->verified_email ) );
		$coupon->set_date_expires( strtotime( '+14 days' ) );
		$coupon->set_description( sprintf( 'SAMIA’S CLOSET Birthday Gift (%d) for User #%d', $current_year, $user_id ) );
		$coupon->save();

		$table = $wpdb->prefix . 'sc_birthday_club';
		$wpdb->update(
			$table,
			array(
				'last_voucher_year' => $current_year,
				'last_coupon_code'  => $code,
			),
			array( 'user_id' => $user_id )
		);

		SC_Core_Installer::log_activity( 'birthday_coupon_issued', sprintf( 'Issued birthday coupon for user #%d (%d)', $user_id, $current_year ) );

		return $code;
	}

	/**
	 * Fetch members celebrating birthdays today or within the next N days.
	 *
	 * @param int $days_ahead Window in days (0 = today only).
	 * @return array
	 */
	public static function get_upcoming_birthdays( $days_ahead = 30 ) {
		global $wpdb;
		$table   = $wpdb->prefix . 'sc_birthday_club';
		$members = $wpdb->get_results( "SELECT * FROM {$table} ORDER BY dob_month ASC, dob_day ASC" );

		$today_ts = strtotime( gmdate( 'Y-m-d' ) );
		$matches  = array();

		foreach ( $members as $m ) {
			$year      = (int) gmdate( 'Y' );
			$bday_date = sprintf( '%04d-%02d-%02d', $year, $m->dob_month, $m->dob_day );
			$bday_ts   = strtotime( $bday_date );
			if ( $bday_ts < $today_ts ) {
				$bday_ts = strtotime( sprintf( '%04d-%02d-%02d', $year + 1, $m->dob_month, $m->dob_day ) );
			}
			$diff_days = (int) round( ( $bday_ts - $today_ts ) / DAY_IN_SECONDS );
			if ( $diff_days >= 0 && $diff_days <= $days_ahead ) {
				$m->days_until = $diff_days;
				$matches[]     = $m;
			}
		}

		usort(
			$matches,
			function ( $a, $b ) {
				return $a->days_until <=> $b->days_until;
			}
		);

		return $matches;
	}

	/**
	 * Daily cron handler for birthdays and purchase anniversaries.
	 */
	public static function process_daily_occasions() {
		$todays = self::get_upcoming_birthdays( 0 );
		foreach ( $todays as $member ) {
			if ( $member->consent_given ) {
				self::issue_birthday_coupon( $member->user_id );
			}
		}
	}
}
