<?php
/**
 * Homepage Seasonal Collections Section (Queries real WooCommerce seasonal categories).
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! taxonomy_exists( 'product_cat' ) ) {
	return;
}

$season_slugs = apply_filters( 'samias_closet_seasonal_category_slugs', array( 'autumn-winter', 'spring-summer', 'resort-linen', 'evening-edit' ) );
$terms        = get_terms(
	array(
		'taxonomy'   => 'product_cat',
		'slug'       => $season_slugs,
		'hide_empty' => true,
	)
);

if ( is_wp_error( $terms ) || empty( $terms ) ) {
	return;
}
?>
<section class="sc-section sc-seasonal" aria-labelledby="sc-seasonal-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'Seasonal Capsules', 'samias-closet' ); ?></p>
				<h2 id="sc-seasonal-heading" class="sc-section-title"><?php esc_html_e( 'Seasonal Collections', 'samias-closet' ); ?></h2>
			</div>
		</div>

		<div class="sc-collections__grid">
			<?php
			foreach ( $terms as $term ) :
				$thumb_id = absint( get_term_meta( $term->term_id, 'thumbnail_id', true ) );
				$img_url  = $thumb_id ? wp_get_attachment_image_url( $thumb_id, 'sc-collection-tile' ) : samias_closet_get_placeholder_url( 'product' );
				?>
				<a href="<?php echo esc_url( get_term_link( $term ) ); ?>" class="sc-collection-card">
					<div class="sc-collection-card__media">
						<img src="<?php echo esc_url( $img_url ); ?>" alt="<?php echo esc_attr( $term->name ); ?>" loading="lazy" />
					</div>
					<div class="sc-collection-card__meta">
						<h3 class="sc-collection-card__title"><?php echo esc_html( $term->name ); ?></h3>
						<?php if ( ! empty( $term->description ) ) : ?>
							<p class="sc-collection-card__sub"><?php echo esc_html( wp_trim_words( $term->description, 10 ) ); ?></p>
						<?php endif; ?>
					</div>
				</a>
			<?php endforeach; ?>
		</div>
	</div>
</section>
