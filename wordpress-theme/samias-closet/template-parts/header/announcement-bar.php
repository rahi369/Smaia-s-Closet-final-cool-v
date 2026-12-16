<?php
/**
 * Announcement Bar template part.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! get_theme_mod( 'sc_announcement_enabled', true ) ) {
	return;
}

$message  = get_theme_mod( 'sc_announcement_text', __( 'Complimentary express courier delivery on orders over $250 · Autumn–Winter Atelier Release', 'samias-closet' ) );
$link_url = get_theme_mod( 'sc_announcement_link_url', '' );

if ( empty( $message ) ) {
	return;
}
?>
<div id="sc-announcement-bar" class="sc-announcement" role="region" aria-label="<?php esc_attr_e( 'Store Announcement', 'samias-closet' ); ?>">
	<div class="sc-container sc-announcement__inner">
		<p class="sc-announcement__text">
			<?php if ( ! empty( $link_url ) ) : ?>
				<a href="<?php echo esc_url( $link_url ); ?>"><?php echo esc_html( $message ); ?></a>
			<?php else : ?>
				<?php echo esc_html( $message ); ?>
			<?php endif; ?>
		</p>
		<button type="button"
			class="sc-announcement__close"
			aria-label="<?php esc_attr_e( 'Dismiss announcement', 'samias-closet' ); ?>">
			&times;
		</button>
	</div>
</div>
