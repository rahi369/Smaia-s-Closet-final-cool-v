<?php
/**
 * Extensible Rewards, Loyalty Points, Weekly Offers & Voucher Architecture.
 *
 * Provides clean filter/action interfaces for future integration with
 * WooCommerce Points and Rewards, WPLoyalty, or a bespoke loyalty ledger.
 * Never outputs fabricated balances or insecure custom payment math.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

/**
 * Retrieve structured customer rewards summary from an attached loyalty provider.
 *
 * @param int $user_id WordPress User ID.
 * @return array|null Associative array with 'points', 'tier', 'vouchers', 'weekly_offer' or null if no provider attached.
 */
function samias_closet_get_customer_rewards_summary( $user_id ) {
	$user_id = absint( $user_id );
	if ( ! $user_id ) {
		return null;
	}

	/**
	 * Filter hook for loyalty providers to supply verified customer reward state.
	 *
	 * @param array|null $summary Default null when no loyalty engine is connected.
	 * @param int        $user_id Authenticated user ID.
	 */
	$summary = apply_filters( 'samias_closet_customer_rewards_summary', null, $user_id );

	if ( ! is_array( $summary ) ) {
		return null;
	}

	return array(
		'points'       => isset( $summary['points'] ) ? absint( $summary['points'] ) : 0,
		'tier'         => isset( $summary['tier'] ) ? sanitize_text_field( $summary['tier'] ) : '',
		'vouchers'     => isset( $summary['vouchers'] ) && is_array( $summary['vouchers'] ) ? $summary['vouchers'] : array(),
		'weekly_offer' => isset( $summary['weekly_offer'] ) ? sanitize_text_field( $summary['weekly_offer'] ) : '',
	);
}

/**
 * Retrieve active promotional/weekly offer metadata for editorial campaign slots.
 *
 * @return array|null
 */
function samias_closet_get_active_campaign_offer() {
	/**
	 * Allow a rewards/offers plugin or WooCommerce coupon campaign to supply live offer copy.
	 *
	 * @param array|null $offer Campaign payload ('title', 'description', 'coupon_code', 'expires_at').
	 */
	return apply_filters( 'samias_closet_active_campaign_offer', null );
}

/**
 * Register a clean My Account endpoint slot when a loyalty provider binds to the filter.
 */
function samias_closet_register_rewards_account_endpoint() {
	if ( has_filter( 'samias_closet_customer_rewards_summary' ) ) {
		add_rewrite_endpoint( 'atelier-rewards', EP_ROOT | EP_PAGES );
	}
}
add_action( 'init', 'samias_closet_register_rewards_account_endpoint' );

add_filter(
	'woocommerce_account_menu_items',
	function ( $items ) {
		if ( ! has_filter( 'samias_closet_customer_rewards_summary' ) ) {
			return $items;
		}
		$ordered = array();
		foreach ( $items as $key => $label ) {
			$ordered[ $key ] = $label;
			if ( 'orders' === $key ) {
				$ordered['atelier-rewards'] = __( 'Rewards & Vouchers', 'samias-closet' );
			}
		}
		return $ordered;
	}
);

add_action(
	'woocommerce_account_atelier-rewards_endpoint',
	function () {
		$summary = samias_closet_get_customer_rewards_summary( get_current_user_id() );
		if ( ! $summary ) {
			echo '<p class="sc-muted">' . esc_html__( 'No active rewards account is linked yet.', 'samias-closet' ) . '</p>';
			return;
		}
		?>
		<div class="sc-rewards-panel">
			<h3><?php esc_html_e( 'Atelier Rewards Summary', 'samias-closet' ); ?></h3>
			<p class="tabular-nums">
				<?php
				printf(
					/* translators: %d: loyalty point balance */
					esc_html__( 'Available Points: %d', 'samias-closet' ),
					absint( $summary['points'] )
				);
				?>
			</p>
			<?php if ( ! empty( $summary['tier'] ) ) : ?>
				<p><?php echo esc_html( $summary['tier'] ); ?></p>
			<?php endif; ?>
			<?php do_action( 'samias_closet_render_rewards_details', $summary ); ?>
		</div>
		<?php
	}
);
