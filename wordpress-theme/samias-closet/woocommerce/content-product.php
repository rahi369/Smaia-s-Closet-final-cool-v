<?php
/**
 * Luxury Product Card Template.
 *
 * @package SamiasCloset
 * @version 9.4.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( ! is_a( $product, WC_Product::class ) || ! $product->is_visible() ) {
	return;
}

$gallery_ids    = $product->get_gallery_image_ids();
$secondary_url  = ! empty( $gallery_ids ) ? wp_get_attachment_image_url( $gallery_ids[0], 'sc-product-card' ) : '';
$primary_img_id = $product->get_image_id();
$primary_url    = $primary_img_id ? wp_get_attachment_image_url( $primary_img_id, 'sc-product-card' ) : samias_closet_get_placeholder_url( 'product' );
?>
<li <?php wc_product_class( 'sc-product-card', $product ); ?>>
	<div class="sc-product-card__media">
		<a href="<?php echo esc_url( $product->get_permalink() ); ?>" class="sc-product-card__link" aria-label="<?php echo esc_attr( $product->get_name() ); ?>">
			<img src="<?php echo esc_url( $primary_url ); ?>"
				alt="<?php echo esc_attr( $product->get_name() ); ?>"
				class="sc-product-card__img sc-product-card__img--primary"
				loading="lazy" />
			<?php if ( $secondary_url ) : ?>
				<img src="<?php echo esc_url( $secondary_url ); ?>"
					alt="<?php echo esc_attr( $product->get_name() ); ?>"
					class="sc-product-card__img sc-product-card__img--secondary"
					loading="lazy" />
			<?php endif; ?>
		</a>

		<div class="sc-product-card__overlay-actions">
			<button type="button"
				class="sc-quick-view-btn"
				data-product-id="<?php echo esc_attr( $product->get_id() ); ?>">
				<?php esc_html_e( 'Quick View', 'samias-closet' ); ?>
			</button>
			<?php samias_closet_render_wishlist_button( $product->get_id() ); ?>
		</div>
	</div>

	<div class="sc-product-card__info">
		<div class="sc-product-card__meta">
			<span>
				<?php
				$cats = wc_get_product_category_list( $product->get_id(), ' · ' );
				echo $cats ? wp_kses_post( wp_strip_all_tags( $cats ) ) : esc_html__( 'Collection', 'samias-closet' );
				?>
			</span>
			<?php if ( $product->is_on_sale() ) : ?>
				<span> · <?php esc_html_e( 'Seasonal Offer', 'samias-closet' ); ?></span>
			<?php elseif ( ! $product->is_in_stock() ) : ?>
				<span> · <?php esc_html_e( 'Sold Out', 'samias-closet' ); ?></span>
			<?php endif; ?>
		</div>

		<h3 class="sc-product-card__title">
			<a href="<?php echo esc_url( $product->get_permalink() ); ?>">
				<?php echo esc_html( $product->get_name() ); ?>
			</a>
		</h3>

		<div class="sc-product-card__bottom">
			<span class="sc-product-card__price tabular-nums">
				<?php echo wp_kses_post( $product->get_price_html() ); ?>
			</span>

			<?php if ( $product->is_type( 'simple' ) && $product->is_purchasable() && $product->is_in_stock() ) : ?>
				<a href="<?php echo esc_url( $product->add_to_cart_url() ); ?>"
					data-quantity="1"
					data-product_id="<?php echo esc_attr( $product->get_id() ); ?>"
					data-product_sku="<?php echo esc_attr( $product->get_sku() ); ?>"
					class="sc-card-add add_to_cart_button ajax_add_to_cart">
					<?php esc_html_e( 'Add to Bag', 'samias-closet' ); ?>
				</a>
			<?php else : ?>
				<a href="<?php echo esc_url( $product->get_permalink() ); ?>" class="sc-card-add">
					<?php esc_html_e( 'Select Options', 'samias-closet' ); ?>
				</a>
			<?php endif; ?>
		</div>
	</div>
</li>
