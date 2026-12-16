<?php
/**
 * Right-Side Vertical Navigation Drawer template part (Desktop & Mobile).
 *
 * Renders the 12-item SAMIA'S CLOSET navigation structure with real
 * WordPress/WooCommerce routes and active state detection.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

$nav_items = samias_closet_get_navigation_items();
?>
<div id="sc-mobile-drawer" class="sc-drawer sc-drawer--right" aria-hidden="true" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Site Navigation', 'samias-closet' ); ?>">
	<div class="sc-drawer__backdrop" data-drawer-close></div>
	<div class="sc-drawer__panel sc-drawer__panel--nav">
		<div class="sc-drawer__header">
			<div data-drawer-close>
				<?php samias_closet_render_logo( 'drawer' ); ?>
			</div>
			<button type="button" class="sc-icon-btn sc-drawer__close-btn" data-drawer-close aria-label="<?php esc_attr_e( 'Close navigation menu', 'samias-closet' ); ?>">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
					<line x1="5" y1="5" x2="19" y2="19" />
					<line x1="19" y1="5" x2="5" y2="19" />
				</svg>
			</button>
		</div>

		<nav class="sc-mobile-nav" aria-label="<?php esc_attr_e( 'Primary Drawer Navigation', 'samias-closet' ); ?>">
			<?php
			if ( has_nav_menu( 'primary' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'menu_class'     => 'sc-mobile-nav__list',
						'container'      => false,
						'depth'          => 2,
					)
				);
			} else {
				echo '<ul class="sc-mobile-nav__list">';
				foreach ( $nav_items as $item ) {
					$active_class = ! empty( $item['active'] ) ? 'is-active' : '';
					echo '<li class="' . esc_attr( $active_class ) . '">';
					echo '<a href="' . esc_url( $item['url'] ) . '"' . ( ! empty( $item['active'] ) ? ' aria-current="page"' : '' ) . '>';
					echo esc_html( $item['label'] );
					echo '</a>';
					echo '</li>';
				}
				echo '</ul>';
			}
			?>
		</nav>

		<div class="sc-drawer__footer">
			<p class="sc-drawer__owner-meta">
				<strong><?php esc_html_e( 'Md. Humaun Husen Rahi', 'samias-closet' ); ?></strong><br />
				<span><?php esc_html_e( 'Rajnagar, Moulvibazar, Bangladesh', 'samias-closet' ); ?></span>
			</p>
		</div>
	</div>
</div>
