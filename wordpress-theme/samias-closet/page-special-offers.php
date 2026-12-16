<?php
/**
 * Template Name: Special Offers
 *
 * Displays active promotional capsule banner and live WooCommerce discounted products.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main">
	<section class="sc-section" aria-labelledby="sc-offers-heading">
		<div class="sc-container">
			<div class="sc-section-header">
				<div>
					<p class="sc-kicker"><?php esc_html_e( "SAMIA'S CLOSET", 'samias-closet' ); ?></p>
					<h1 id="sc-offers-heading" class="sc-page-title"><?php esc_html_e( 'Special Offers', 'samias-closet' ); ?></h1>
				</div>
				<?php if ( class_exists( 'WooCommerce' ) ) : ?>
					<a href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>" class="sc-text-link">
						<?php esc_html_e( 'Browse Full Shop', 'samias-closet' ); ?>
					</a>
				<?php endif; ?>
			</div>

			<?php
			get_template_part( 'template-parts/home/promo-banner' );

			if ( class_exists( 'WooCommerce' ) ) :
				$on_sale_ids = wc_get_product_ids_on_sale();
				$products    = ! empty( $on_sale_ids ) ? wc_get_products(
					array(
						'include' => $on_sale_ids,
						'status'  => 'publish',
						'limit'   => 12,
					)
				) : array();

				if ( ! empty( $products ) ) :
					?>
					<ul class="products columns-3 sc-product-grid" style="margin-top: 2.5rem;">
						<?php
						foreach ( $products as $wc_product ) {
							$post_object = get_post( $wc_product->get_id() );
							setup_postdata( $GLOBALS['post'] =& $post_object ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
							wc_get_template_part( 'content', 'product' );
						}
						wp_reset_postdata();
						?>
					</ul>
				<?php else : ?>
					<p class="sc-brand-story__body" style="margin-top: 2rem;">
						<?php esc_html_e( 'No seasonal markdown garments are currently active. Subscribe to The Private List or visit Shop to browse current arrivals.', 'samias-closet' ); ?>
					</p>
				<?php endif; ?>
			<?php endif; ?>
		</div>
	</section>
</main>
<?php
get_footer();
