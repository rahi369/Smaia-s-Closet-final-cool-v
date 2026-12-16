<?php
/**
 * 13-Section Premium Customer Account Experience.
 *
 * Sections:
 *  1. My Dashboard (dashboard)
 *  2. My Orders (orders)
 *  3. Track Order (track-order)
 *  4. My Wishlist (wishlist)
 *  5. My Rewards (atelier-rewards)
 *  6. Birthday Club (birthday-club)
 *  7. My Membership (membership)
 *  8. My Coupons (coupons)
 *  9. My Referrals (referrals)
 * 10. My Style Profile (style-profile)
 * 11. My Notifications (notifications)
 * 12. My Support Requests (support-requests)
 * 13. Account Privacy & Preferences (privacy-preferences)
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_My_Account {

	/**
	 * Custom endpoints registered under WooCommerce My Account.
	 */
	private static function get_custom_endpoints() {
		return array(
			'track-order'         => __( 'Track Order', 'samias-closet-core' ),
			'wishlist'            => __( 'My Wishlist', 'samias-closet-core' ),
			'atelier-rewards'     => __( 'My Rewards', 'samias-closet-core' ),
			'birthday-club'       => __( 'Birthday Club', 'samias-closet-core' ),
			'membership'          => __( 'My Membership', 'samias-closet-core' ),
			'coupons'             => __( 'My Coupons', 'samias-closet-core' ),
			'referrals'           => __( 'My Referrals', 'samias-closet-core' ),
			'style-profile'       => __( 'My Style Profile', 'samias-closet-core' ),
			'notifications'       => __( 'My Notifications', 'samias-closet-core' ),
			'support-requests'    => __( 'My Support Requests', 'samias-closet-core' ),
			'privacy-preferences' => __( 'Privacy & Preferences', 'samias-closet-core' ),
		);
	}

	/**
	 * Wire endpoints, menu order, and form handlers.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register_endpoints' ) );
		add_filter( 'woocommerce_account_menu_items', array( __CLASS__, 'filter_menu_items' ), 20 );
		add_action( 'template_redirect', array( __CLASS__, 'handle_account_post_actions' ) );

		foreach ( array_keys( self::get_custom_endpoints() ) as $endpoint ) {
			add_action( 'woocommerce_account_' . $endpoint . '_endpoint', array( __CLASS__, 'render_' . str_replace( '-', '_', $endpoint ) ) );
		}
	}

	/**
	 * Register rewrite endpoints.
	 */
	public static function register_endpoints() {
		foreach ( array_keys( self::get_custom_endpoints() ) as $slug ) {
			add_rewrite_endpoint( $slug, EP_ROOT | EP_PAGES );
		}
	}

	/**
	 * Build curated My Account navigation matching the 13-section specification.
	 *
	 * @param array $items Default WC menu items.
	 * @return array
	 */
	public static function filter_menu_items( $items ) {
		$logout = $items['customer-logout'] ?? __( 'Sign Out', 'samias-closet-core' );

		$menu = array(
			'dashboard'           => __( 'My Dashboard', 'samias-closet-core' ),
			'orders'              => __( 'My Orders', 'samias-closet-core' ),
			'track-order'         => __( 'Track Order', 'samias-closet-core' ),
			'wishlist'            => __( 'My Wishlist', 'samias-closet-core' ),
			'atelier-rewards'     => __( 'My Rewards', 'samias-closet-core' ),
			'birthday-club'       => __( 'Birthday Club', 'samias-closet-core' ),
			'membership'          => __( 'My Membership', 'samias-closet-core' ),
			'coupons'             => __( 'My Coupons', 'samias-closet-core' ),
			'referrals'           => __( 'My Referrals', 'samias-closet-core' ),
			'style-profile'       => __( 'My Style Profile', 'samias-closet-core' ),
			'notifications'       => __( 'My Notifications', 'samias-closet-core' ),
			'support-requests'    => __( 'My Support Requests', 'samias-closet-core' ),
			'privacy-preferences' => __( 'Privacy & Preferences', 'samias-closet-core' ),
			'edit-address'        => __( 'Addresses', 'samias-closet-core' ),
			'edit-account'        => __( 'Account Details', 'samias-closet-core' ),
			'customer-logout'     => $logout,
		);

		return $menu;
	}

	/**
	 * Process nonce-verified account form submissions cleanly.
	 */
	public static function handle_account_post_actions() {
		if ( ! is_user_logged_in() || 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) {
			return;
		}
		if ( empty( $_POST['sc_account_action'] ) || empty( $_POST['sc_account_nonce'] ) ) {
			return;
		}

		$nonce = sanitize_text_field( wp_unslash( $_POST['sc_account_nonce'] ) );
		if ( ! wp_verify_nonce( $nonce, 'sc_account_form' ) ) {
			wc_add_notice( __( 'Security check failed. Please try again.', 'samias-closet-core' ), 'error' );
			return;
		}

		$user_id = get_current_user_id();
		$action  = sanitize_key( wp_unslash( $_POST['sc_account_action'] ) );

		if ( 'save_birthday' === $action ) {
			$res = SC_Birthday_Engine::save_profile( $user_id, wp_unslash( $_POST ) );
			if ( is_wp_error( $res ) ) {
				wc_add_notice( $res->get_error_message(), 'error' );
			} else {
				wc_add_notice( __( 'Your Birthday Club profile has been saved.', 'samias-closet-core' ), 'success' );
			}
		} elseif ( 'redeem_points' === $action ) {
			$res = SC_Loyalty_Appreciation::redeem_points_for_voucher( $user_id, 200 );
			if ( is_wp_error( $res ) ) {
				wc_add_notice( $res->get_error_message(), 'error' );
			} else {
				wc_add_notice( sprintf( __( 'Voucher %s issued and saved to your account.', 'samias-closet-core' ), $res ), 'success' );
			}
		} elseif ( 'save_style_profile' === $action ) {
			SC_Smart_Commerce::save_style_profile( $user_id, wp_unslash( $_POST ) );
			wc_add_notice( __( 'Your Style Profile preferences were updated.', 'samias-closet-core' ), 'success' );
		} elseif ( 'create_support_ticket' === $action ) {
			global $wpdb;
			$now = current_time( 'mysql', true );
			$wpdb->insert(
				$wpdb->prefix . 'sc_support_requests',
				array(
					'user_id'      => $user_id,
					'order_id'     => absint( $_POST['order_id'] ?? 0 ),
					'request_type' => sanitize_key( wp_unslash( $_POST['request_type'] ?? 'inquiry' ) ),
					'subject'      => sanitize_text_field( wp_unslash( $_POST['subject'] ?? '' ) ),
					'message'      => sanitize_textarea_field( wp_unslash( $_POST['message'] ?? '' ) ),
					'status'       => 'open',
					'created_at'   => $now,
					'updated_at'   => $now,
				)
			);
			wc_add_notice( __( 'Your request has been received by Client Care.', 'samias-closet-core' ), 'success' );
		} elseif ( 'save_privacy' === $action ) {
			update_user_meta( $user_id, '_sc_marketing_email_consent', ! empty( $_POST['email_consent'] ) ? 'yes' : 'no' );
			update_user_meta( $user_id, '_sc_personalization_consent', ! empty( $_POST['personalization_consent'] ) ? 'yes' : 'no' );
			wc_add_notice( __( 'Privacy & consent preferences updated.', 'samias-closet-core' ), 'success' );
		}
	}

	public static function render_track_order() {
		$user_id = get_current_user_id();
		$orders  = wc_get_orders( array( 'customer_id' => $user_id, 'limit' => 5 ) );
		echo '<div class="sc-acc-card"><h2>' . esc_html__( 'Track Order', 'samias-closet-core' ) . '</h2>';
		if ( empty( $orders ) ) {
			echo '<p class="sc-muted">' . esc_html__( 'No recent orders available to track.', 'samias-closet-core' ) . '</p></div>';
			return;
		}
		echo '<table class="sc-acc-table"><thead><tr><th>' . esc_html__( 'Order', 'samias-closet-core' ) . '</th><th>' . esc_html__( 'Date', 'samias-closet-core' ) . '</th><th>' . esc_html__( 'Status', 'samias-closet-core' ) . '</th><th>' . esc_html__( 'Details', 'samias-closet-core' ) . '</th></tr></thead><tbody>';
		foreach ( $orders as $order ) {
			echo '<tr class="tabular-nums"><td>#' . esc_html( $order->get_order_number() ) . '</td><td>' . esc_html( wc_format_datetime( $order->get_date_created() ) ) . '</td><td>' . esc_html( wc_get_order_status_name( $order->get_status() ) ) . '</td><td><a href="' . esc_url( $order->get_view_order_url() ) . '">' . esc_html__( 'View Timeline', 'samias-closet-core' ) . '</a></td></tr>';
		}
		echo '</tbody></table></div>';
	}

	public static function render_wishlist() {
		echo '<div class="sc-acc-card"><h2>' . esc_html__( 'My Wishlist', 'samias-closet-core' ) . '</h2>';
		if ( function_exists( 'YITH_WCWL' ) ) {
			echo do_shortcode( '[yith_wcwl_wishlist]' );
		} elseif ( function_exists( 'tinv_get_option' ) ) {
			echo do_shortcode( '[ti_wishlistsview]' );
		} else {
			echo '<p class="sc-muted">' . esc_html__( 'Install YITH WooCommerce Wishlist or TI WooCommerce Wishlist to enable persistent saved garments, restock notifications, and price-drop tracking.', 'samias-closet-core' ) . '</p>';
		}
		echo '</div>';
	}

	public static function render_atelier_rewards() {
		$user_id = get_current_user_id();
		$points  = SC_Loyalty_Appreciation::get_user_points( $user_id );
		$tier    = SC_Loyalty_Appreciation::get_user_tier( $user_id );
		global $wpdb;
		$ledger = $wpdb->get_results(
			$wpdb->prepare( "SELECT * FROM {$wpdb->prefix}sc_loyalty_ledger WHERE user_id = %d ORDER BY created_at DESC LIMIT 15", $user_id )
		);
		?>
		<div class="sc-acc-card">
			<h2><?php esc_html_e( 'My Rewards & Loyalty Ledger', 'samias-closet-core' ); ?></h2>
			<p class="tabular-nums"><strong><?php esc_html_e( 'Available Points:', 'samias-closet-core' ); ?></strong> <?php echo esc_html( number_format_i18n( $points ) ); ?> · <strong><?php esc_html_e( 'Tier:', 'samias-closet-core' ); ?></strong> <?php echo esc_html( $tier ); ?></p>
			<?php if ( $points >= 200 ) : ?>
				<form method="post" style="margin: 1rem 0;">
					<?php wp_nonce_field( 'sc_account_form', 'sc_account_nonce' ); ?>
					<input type="hidden" name="sc_account_action" value="redeem_points" />
					<button type="submit" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Redeem 200 Points for $10 Voucher', 'samias-closet-core' ); ?></button>
				</form>
			<?php endif; ?>
			<?php if ( $ledger ) : ?>
				<table class="sc-acc-table">
					<thead><tr><th><?php esc_html_e( 'Date', 'samias-closet-core' ); ?></th><th><?php esc_html_e( 'Activity', 'samias-closet-core' ); ?></th><th><?php esc_html_e( 'Points', 'samias-closet-core' ); ?></th></tr></thead>
					<tbody>
						<?php foreach ( $ledger as $row ) : ?>
							<tr class="tabular-nums">
								<td><?php echo esc_html( mysql2date( get_option( 'date_format' ), $row->created_at ) ); ?></td>
								<td><?php echo esc_html( $row->note ); ?></td>
								<td><?php echo esc_html( ( $row->points_delta > 0 ? '+' : '' ) . $row->points_delta ); ?></td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			<?php endif; ?>
		</div>
		<?php
	}

	public static function render_birthday_club() {
		$user_id = get_current_user_id();
		$profile = SC_Birthday_Engine::get_profile( $user_id );
		?>
		<div class="sc-acc-card">
			<h2><?php esc_html_e( 'SAMIA’S CLOSET Birthday Club', 'samias-closet-core' ); ?></h2>
			<p class="sc-muted"><?php esc_html_e( 'One verified birthday profile per customer account. Eligible members receive a personalized single-use birthday voucher.', 'samias-closet-core' ); ?></p>
			<form method="post" class="sc-acc-form">
				<?php wp_nonce_field( 'sc_account_form', 'sc_account_nonce' ); ?>
				<input type="hidden" name="sc_account_action" value="save_birthday" />
				<p><label><?php esc_html_e( 'Full Name', 'samias-closet-core' ); ?><input type="text" name="full_name" required value="<?php echo esc_attr( $profile ? $profile->full_name : wp_get_current_user()->display_name ); ?>" /></label></p>
				<div class="sc-acc-grid-3">
					<p><label><?php esc_html_e( 'Birth Month (1-12)', 'samias-closet-core' ); ?><input type="number" min="1" max="12" name="dob_month" required value="<?php echo esc_attr( $profile ? $profile->dob_month : '' ); ?>" /></label></p>
					<p><label><?php esc_html_e( 'Birth Day (1-31)', 'samias-closet-core' ); ?><input type="number" min="1" max="31" name="dob_day" required value="<?php echo esc_attr( $profile ? $profile->dob_day : '' ); ?>" /></label></p>
					<p><label><?php esc_html_e( 'Birth Year', 'samias-closet-core' ); ?><input type="number" min="1920" max="<?php echo esc_attr( gmdate( 'Y' ) - 13 ); ?>" name="dob_year" required value="<?php echo esc_attr( $profile ? $profile->dob_year : '' ); ?>" /></label></p>
				</div>
				<p><label><?php esc_html_e( 'Verified Phone Number', 'samias-closet-core' ); ?><input type="tel" name="verified_phone" value="<?php echo esc_attr( $profile ? $profile->verified_phone : '' ); ?>" /></label></p>
				<p><label><input type="checkbox" name="consent_given" value="1" <?php checked( ! $profile || $profile->consent_given ); ?> /> <?php esc_html_e( 'I consent to receive birthday greetings and my annual single-use voucher.', 'samias-closet-core' ); ?></label></p>
				<button type="submit" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Save Birthday Profile', 'samias-closet-core' ); ?></button>
			</form>
			<?php if ( $profile && $profile->last_coupon_code ) : ?>
				<p style="margin-top: 1rem;"><strong><?php esc_html_e( 'Latest Birthday Voucher:', 'samias-closet-core' ); ?></strong> <code><?php echo esc_html( $profile->last_coupon_code ); ?></code></p>
			<?php endif; ?>
		</div>
		<?php
	}

	public static function render_membership() {
		$user_id    = get_current_user_id();
		$tier       = SC_Loyalty_Appreciation::get_user_tier( $user_id );
		$earned     = SC_Loyalty_Appreciation::get_lifetime_earned_points( $user_id );
		$thresholds = SC_Loyalty_Appreciation::get_tier_thresholds();
		echo '<div class="sc-acc-card"><h2>' . esc_html__( 'My Membership', 'samias-closet-core' ) . '</h2>';
		echo '<p><strong>' . esc_html__( 'Current Tier:', 'samias-closet-core' ) . '</strong> ' . esc_html( $tier ) . ' (<span class="tabular-nums">' . esc_html( number_format_i18n( $earned ) ) . '</span> ' . esc_html__( 'lifetime points', 'samias-closet-core' ) . ')</p>';
		echo '<ul class="sc-tier-list">';
		foreach ( $thresholds as $name => $pts ) {
			echo '<li class="tabular-nums">' . esc_html( $name ) . ' — ' . esc_html( number_format_i18n( $pts ) ) . '+ ' . esc_html__( 'points', 'samias-closet-core' ) . '</li>';
		}
		echo '</ul></div>';
	}

	public static function render_coupons() {
		$user = wp_get_current_user();
		$args = array(
			'post_type'      => 'shop_coupon',
			'post_status'    => 'publish',
			'posts_per_page' => 20,
		);
		$posts = get_posts( $args );
		echo '<div class="sc-acc-card"><h2>' . esc_html__( 'My Coupons & Vouchers', 'samias-closet-core' ) . '</h2>';
		$found = false;
		echo '<ul class="sc-coupon-list">';
		foreach ( $posts as $p ) {
			$coupon       = new WC_Coupon( $p->ID );
			$restrictions = $coupon->get_email_restrictions();
			if ( empty( $restrictions ) || in_array( $user->user_email, $restrictions, true ) ) {
				$found = true;
				echo '<li class="tabular-nums"><strong>' . esc_html( strtoupper( $coupon->get_code() ) ) . '</strong> — ' . esc_html( $coupon->get_amount() ) . ( 'percent' === $coupon->get_discount_type() ? '%' : ' ' . esc_html( get_woocommerce_currency() ) ) . '</li>';
			}
		}
		echo '</ul>';
		if ( ! $found ) {
			echo '<p class="sc-muted">' . esc_html__( 'No active personal coupons assigned right now.', 'samias-closet-core' ) . '</p>';
		}
		echo '</div>';
	}

	public static function render_referrals() {
		$user_id = get_current_user_id();
		$code    = 'SAMIA-' . strtoupper( substr( md5( (string) $user_id ), 0, 6 ) );
		$url     = add_query_arg( 'sc_ref', $code, home_url( '/' ) );
		echo '<div class="sc-acc-card"><h2>' . esc_html__( 'My Referrals', 'samias-closet-core' ) . '</h2>';
		echo '<p>' . esc_html__( 'Share your personal referral link. Loyalty bonus points are awarded once your referred friend completes a verified order.', 'samias-closet-core' ) . '</p>';
		echo '<p><code>' . esc_html( $url ) . '</code></p></div>';
	}

	public static function render_style_profile() {
		$profile = SC_Smart_Commerce::get_style_profile( get_current_user_id() );
		?>
		<div class="sc-acc-card">
			<h2><?php esc_html_e( 'My Style Profile', 'samias-closet-core' ); ?></h2>
			<form method="post" class="sc-acc-form">
				<?php wp_nonce_field( 'sc_account_form', 'sc_account_nonce' ); ?>
				<input type="hidden" name="sc_account_action" value="save_style_profile" />
				<p><label><?php esc_html_e( 'Preferred Category Slugs (e.g. women, men, tailoring)', 'samias-closet-core' ); ?><input type="text" name="preferred_categories" value="<?php echo esc_attr( $profile ? $profile->preferred_categories : '' ); ?>" /></label></p>
				<p><label><?php esc_html_e( 'Preferred Sizes (e.g. S, M, 38)', 'samias-closet-core' ); ?><input type="text" name="preferred_sizes" value="<?php echo esc_attr( $profile ? $profile->preferred_sizes : '' ); ?>" /></label></p>
				<p><label><?php esc_html_e( 'Favorite Colors (e.g. Ivory, Forest Green, Charcoal)', 'samias-closet-core' ); ?><input type="text" name="favorite_colors" value="<?php echo esc_attr( $profile ? $profile->favorite_colors : '' ); ?>" /></label></p>
				<p><label><?php esc_html_e( 'Budget Range', 'samias-closet-core' ); ?><input type="text" name="budget_range" value="<?php echo esc_attr( $profile ? $profile->budget_range : '' ); ?>" placeholder="e.g. $250 - $800" /></label></p>
				<p><label><?php esc_html_e( 'Silhouette & Fabric Preferences', 'samias-closet-core' ); ?><input type="text" name="style_notes" value="<?php echo esc_attr( $profile ? $profile->style_notes : '' ); ?>" /></label></p>
				<p><label><input type="checkbox" name="personalization_consent" value="1" <?php checked( ! $profile || $profile->personalization_consent ); ?> /> <?php esc_html_e( 'Use my Style Profile to curate homepage recommendations.', 'samias-closet-core' ); ?></label></p>
				<button type="submit" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Save Style Profile', 'samias-closet-core' ); ?></button>
			</form>
		</div>
		<?php
	}

	public static function render_notifications() {
		$configured = SC_Push_Engine::is_provider_configured();
		?>
		<div class="sc-acc-card">
			<h2><?php esc_html_e( 'My Notifications & Personal Touch Push', 'samias-closet-core' ); ?></h2>
			<?php if ( ! $configured ) : ?>
				<p class="sc-muted"><?php esc_html_e( 'Browser push notifications require HTTPS and configured VAPID / FCM credentials in the Store Control Center before subscriptions can be activated.', 'samias-closet-core' ); ?></p>
			<?php else : ?>
				<p><?php esc_html_e( 'Opt in to receive personalized restock alerts, order updates, and private collection dispatches directly on this device.', 'samias-closet-core' ); ?></p>
				<p>
					<label><input type="checkbox" id="sc-pref-transactional" checked /> <?php esc_html_e( 'Order & Restock Alerts (Transactional)', 'samias-closet-core' ); ?></label><br />
					<label><input type="checkbox" id="sc-pref-promotional" checked /> <?php esc_html_e( 'New Collections, Birthday Greetings & VIP Offers', 'samias-closet-core' ); ?></label>
				</p>
				<button type="button" id="sc-enable-push-btn" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Enable Browser Notifications', 'samias-closet-core' ); ?></button>
				<p id="sc-push-status-msg" class="sc-muted" aria-live="polite"></p>
			<?php endif; ?>
		</div>
		<?php
	}

	public static function render_support_requests() {
		global $wpdb;
		$user_id = get_current_user_id();
		$tickets = $wpdb->get_results(
			$wpdb->prepare( "SELECT * FROM {$wpdb->prefix}sc_support_requests WHERE user_id = %d ORDER BY created_at DESC LIMIT 20", $user_id )
		);
		?>
		<div class="sc-acc-card">
			<h2><?php esc_html_e( 'My Support, Return & Exchange Requests', 'samias-closet-core' ); ?></h2>
			<form method="post" class="sc-acc-form">
				<?php wp_nonce_field( 'sc_account_form', 'sc_account_nonce' ); ?>
				<input type="hidden" name="sc_account_action" value="create_support_ticket" />
				<p><label><?php esc_html_e( 'Request Type', 'samias-closet-core' ); ?>
					<select name="request_type">
						<option value="inquiry"><?php esc_html_e( 'Client Care Inquiry', 'samias-closet-core' ); ?></option>
						<option value="return"><?php esc_html_e( 'Return Request', 'samias-closet-core' ); ?></option>
						<option value="exchange"><?php esc_html_e( 'Size Exchange Request', 'samias-closet-core' ); ?></option>
						<option value="feedback"><?php esc_html_e( 'Delivery Feedback', 'samias-closet-core' ); ?></option>
					</select>
				</label></p>
				<p><label><?php esc_html_e( 'Order # (Optional)', 'samias-closet-core' ); ?><input type="number" name="order_id" min="0" /></label></p>
				<p><label><?php esc_html_e( 'Subject', 'samias-closet-core' ); ?><input type="text" name="subject" required /></label></p>
				<p><label><?php esc_html_e( 'Details', 'samias-closet-core' ); ?><textarea name="message" rows="4" required></textarea></label></p>
				<button type="submit" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Submit Request', 'samias-closet-core' ); ?></button>
			</form>
			<?php if ( $tickets ) : ?>
				<table class="sc-acc-table" style="margin-top: 1.5rem;">
					<thead><tr><th><?php esc_html_e( 'Subject', 'samias-closet-core' ); ?></th><th><?php esc_html_e( 'Type', 'samias-closet-core' ); ?></th><th><?php esc_html_e( 'Status', 'samias-closet-core' ); ?></th></tr></thead>
					<tbody>
						<?php foreach ( $tickets as $t ) : ?>
							<tr><td><?php echo esc_html( $t->subject ); ?></td><td><?php echo esc_html( $t->request_type ); ?></td><td><?php echo esc_html( $t->status ); ?></td></tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			<?php endif; ?>
		</div>
		<?php
	}

	public static function render_privacy_preferences() {
		$user_id = get_current_user_id();
		$email   = get_user_meta( $user_id, '_sc_marketing_email_consent', true );
		$pers    = get_user_meta( $user_id, '_sc_personalization_consent', true );
		?>
		<div class="sc-acc-card">
			<h2><?php esc_html_e( 'Account Privacy & Preferences', 'samias-closet-core' ); ?></h2>
			<form method="post" class="sc-acc-form">
				<?php wp_nonce_field( 'sc_account_form', 'sc_account_nonce' ); ?>
				<input type="hidden" name="sc_account_action" value="save_privacy" />
				<p><label><input type="checkbox" name="email_consent" value="1" <?php checked( 'yes' === $email ); ?> /> <?php esc_html_e( 'Allow seasonal lookbook & private offer emails', 'samias-closet-core' ); ?></label></p>
				<p><label><input type="checkbox" name="personalization_consent" value="1" <?php checked( 'no' !== $pers ); ?> /> <?php esc_html_e( 'Allow personalized garment recommendations from my Style Profile', 'samias-closet-core' ); ?></label></p>
				<button type="submit" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Update Privacy Settings', 'samias-closet-core' ); ?></button>
			</form>
		</div>
		<?php
	}
}
