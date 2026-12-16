<?php
/**
 * Homepage Promotional Editorial Banner.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! get_theme_mod( 'sc_promo_enabled', true ) ) {
	return;
}

$campaign  = function_exists( 'samias_closet_get_active_campaign_offer' ) ? samias_closet_get_active_campaign_offer() : null;
$title     = ! empty( $campaign['title'] ) ? $campaign['title'] : get_theme_mod( 'sc_promo_title', __( 'The Capsule Tailoring Edit', 'samias-closet' ) );
$text      = ! empty( $campaign['description'] ) ? $campaign['description'] : get_theme_mod( 'sc_promo_text', __( 'Private client preview of numbered outerwear and evening separates.', 'samias-closet' ) );
$cta_label = get_theme_mod( 'sc_promo_cta_label', __( 'Explore the Edit', 'samias-closet' ) );
$cta_url   = get_theme_mod( 'sc_promo_cta_url', '' );
if ( empty( $cta_url ) ) {
	$cta_url = class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
}
$img_id  = absint( get_theme_mod( 'sc_promo_image', 0 ) );
$img_url = $img_id ? wp_get_attachment_image_url( $img_id, 'sc-promo-wide' ) : samias_closet_get_placeholder_url( 'promo' );
?>
<section class="sc-section sc-promo-banner" aria-labelledby="sc-promo-heading">
	<div class="sc-container">
		<div class="sc-promo-banner__card">
			<div class="sc-promo-banner__content">
				<p class="sc-kicker sc-kicker--light"><?php esc_html_e( 'Editorial Capsule', 'samias-closet' ); ?></p>
				<h2 id="sc-promo-heading" class="sc-promo-banner__title"><?php echo esc_html( $title ); ?></h2>
				<p class="sc-promo-banner__text"><?php echo esc_html( $text ); ?></p>
				<a href="<?php echo esc_url( $cta_url ); ?>" class="sc-btn sc-btn--light">
					<?php echo esc_html( $cta_label ); ?>
				</a>
			</div>
			<div class="sc-promo-banner__media">
				<img src="<?php echo esc_url( $img_url ); ?>"
					alt="<?php echo esc_attr( $title ); ?>"
					loading="lazy" />
			</div>
		</div>
	</div>
</section>
