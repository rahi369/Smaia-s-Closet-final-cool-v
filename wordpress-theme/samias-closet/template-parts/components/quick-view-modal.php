<?php
/**
 * Functional Quick View Modal Container.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;
?>
<div id="sc-quick-view-modal" class="sc-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Garment Quick View', 'samias-closet' ); ?>">
	<div class="sc-modal__backdrop" data-quickview-close></div>
	<div class="sc-modal__dialog">
		<button type="button" class="sc-icon-btn sc-modal__close" data-quickview-close aria-label="<?php esc_attr_e( 'Close quick view', 'samias-closet' ); ?>">&times;</button>
		<div id="sc-quick-view-content" class="sc-modal__content" aria-live="polite"></div>
	</div>
</div>
