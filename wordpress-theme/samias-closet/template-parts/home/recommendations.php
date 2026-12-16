<?php
/**
 * Homepage Personalized Product Recommendations (Bound to SAMIA'S CLOSET Core Style Profile & Consent).
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WooCommerce' ) ) {
	return;
}

/**
 * Companion plugin or filter supplies real recommended WC_Product objects based on
 * saved Style Profile, purchase history, and browsing consent. Returns empty if none.
 */
$recommended_products = apply_filters( 'samias_closet_personalized_recommendations', array(), get_current_user_id(), 3 );

if ( empty( $recommended_products ) ) {
	return;
}
?>
<section class="sc-section sc-recommendations" aria-labelledby="sc-recommendations-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'Tailored to Your Style Profile', 'samias-closet' ); ?></p>
				<h2 id="sc-recommendations-heading" class="sc-section-title"><?php esc_html_e( 'Selected for You', 'samias-closet' ); ?></h2>
			</div>
			<?php if ( is_user_logged_in() ) : ?>
				<a href="<?php echo esc_url( wc_get_account_endpoint_url( 'style-profile' ) ); ?>" class="sc-text-link">
					<?php esc_html_e( 'Refine Style Profile', 'samias-closet' ); ?>
				</a>
			<?php endif; ?>
		</div>

		<ul class="products columns-3 sc-product-grid">
			<?php
			foreach ( $recommended_products as $wc_product ) {
				if ( ! is_a( $wc_product, 'WC_Product' ) ) {
					continue;
				}
				$post_object = get_post( $wc_product->get_id() );
				setup_postdata( $GLOBALS['post'] =& $post_object ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
				wc_get_template_part( 'content', 'product' );
			}
			wp_reset_postdata();
			?>
		</ul>
	</div>
</section>
