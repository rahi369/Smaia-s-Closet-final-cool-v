<?php
/**
 * The footer template for SAMIA'S CLOSET.
 *
 * Uses verified real business identity: Md. Humaun Husen Rahi, Rajnagar, Moulvibazar, Bangladesh.
 * Unconfigured optional contact fields remain hidden.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

$contact_email = get_theme_mod( 'sc_contact_email', '' );
$contact_phone = get_theme_mod( 'sc_contact_phone', '' );
$support_note  = get_theme_mod( 'sc_footer_support_info', '' );
?>

<footer id="colophon" class="sc-footer" role="contentinfo">
	<div class="sc-container">
		<div class="sc-footer__grid">
			<div class="sc-footer__col sc-footer__col--brand">
				<div class="sc-footer__logo-wrap"><?php samias_closet_render_logo( 'footer' ); ?></div>
				<p class="sc-footer__bio">
					<?php echo esc_html( get_theme_mod( 'sc_footer_about', __( "SAMIA'S CLOSET by Md. Humaun Husen Rahi — Rajnagar, Moulvibazar, Bangladesh. Thoughtful men's and women's clothing & fashion.", 'samias-closet' ) ) ); ?>
				</p>
				<p class="sc-footer__support">
					<?php esc_html_e( 'Owner: Md. Humaun Husen Rahi · Rajnagar, Moulvibazar, Bangladesh', 'samias-closet' ); ?>
				</p>
				<?php if ( ! empty( $contact_email ) || ! empty( $contact_phone ) || ! empty( $support_note ) ) : ?>
					<p class="sc-footer__support">
						<?php
						$parts = array_filter( array( $contact_email, $contact_phone, $support_note ) );
						echo esc_html( implode( ' · ', $parts ) );
						?>
					</p>
				<?php endif; ?>
			</div>

			<div class="sc-footer__col">
				<h3 class="sc-footer__heading"><?php esc_html_e( 'Collections', 'samias-closet' ); ?></h3>
				<?php
				if ( has_nav_menu( 'footer-shop' ) ) {
					wp_nav_menu(
						array(
							'theme_location' => 'footer-shop',
							'menu_class'     => 'sc-footer__list',
							'container'      => false,
							'depth'          => 1,
						)
					);
				} else {
					$shop_url = class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );
					echo '<ul class="sc-footer__list">';
					echo '<li><a href="' . esc_url( $shop_url ) . '">' . esc_html__( 'Shop All', 'samias-closet' ) . '</a></li>';
					echo '<li><a href="' . esc_url( add_query_arg( 'orderby', 'date', $shop_url ) ) . '">' . esc_html__( 'New Arrivals', 'samias-closet' ) . '</a></li>';
					echo '<li><a href="' . esc_url( add_query_arg( 'orderby', 'popularity', $shop_url ) ) . '">' . esc_html__( 'Best Sellers', 'samias-closet' ) . '</a></li>';
					echo '<li><a href="' . esc_url( samias_closet_get_page_url_by_slug( 'special-offers' ) ) . '">' . esc_html__( 'Special Offers', 'samias-closet' ) . '</a></li>';
					echo '</ul>';
				}
				?>
			</div>

			<div class="sc-footer__col">
				<h3 class="sc-footer__heading"><?php esc_html_e( 'Direct Contact & House', 'samias-closet' ); ?></h3>
				<?php
				if ( has_nav_menu( 'footer-care' ) ) {
					wp_nav_menu(
						array(
							'theme_location' => 'footer-care',
							'menu_class'     => 'sc-footer__list',
							'container'      => false,
							'depth'          => 1,
						)
					);
				} else {
					echo '<ul class="sc-footer__list">';
					echo '<li><a href="' . esc_url( samias_closet_get_page_url_by_slug( 'about' ) ) . '">' . esc_html__( "About SAMIA'S CLOSET", 'samias-closet' ) . '</a></li>';
					echo '<li><a href="' . esc_url( samias_closet_get_page_url_by_slug( 'contact' ) ) . '">' . esc_html__( 'Direct Contact with Rahi', 'samias-closet' ) . '</a></li>';
					if ( class_exists( 'WooCommerce' ) ) {
						echo '<li><a href="' . esc_url( wc_get_page_permalink( 'myaccount' ) ) . '">' . esc_html__( 'My Account', 'samias-closet' ) . '</a></li>';
						echo '<li><a href="' . esc_url( wc_get_cart_url() ) . '">' . esc_html__( 'Cart', 'samias-closet' ) . '</a></li>';
					}
					echo '</ul>';
				}
				?>
			</div>

			<div class="sc-footer__col">
				<h3 class="sc-footer__heading"><?php esc_html_e( 'Policies & Social', 'samias-closet' ); ?></h3>
				<?php
				if ( has_nav_menu( 'footer-policy' ) ) {
					wp_nav_menu(
						array(
							'theme_location' => 'footer-policy',
							'menu_class'     => 'sc-footer__list',
							'container'      => false,
							'depth'          => 1,
						)
					);
				} else {
					echo '<ul class="sc-footer__list">';
					$privacy_url = get_privacy_policy_url();
					if ( $privacy_url ) {
						echo '<li><a href="' . esc_url( $privacy_url ) . '">' . esc_html__( 'Privacy Policy', 'samias-closet' ) . '</a></li>';
					}
					echo '<li><a href="' . esc_url( home_url( '/terms/' ) ) . '">' . esc_html__( 'Terms of Sale', 'samias-closet' ) . '</a></li>';
					echo '</ul>';
				}

				$socials = array(
					'Instagram' => get_theme_mod( 'sc_social_instagram', '' ),
					'Pinterest' => get_theme_mod( 'sc_social_pinterest', '' ),
					'TikTok'    => get_theme_mod( 'sc_social_tiktok', '' ),
				);
				$active_socials = array_filter( $socials );
				if ( ! empty( $active_socials ) ) :
					?>
					<ul class="sc-footer__social">
						<?php foreach ( $active_socials as $label => $url ) : ?>
							<li><a href="<?php echo esc_url( $url ); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html( $label ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
			</div>
		</div>

		<div class="sc-footer__bottom">
			<p class="sc-footer__trust">
				<?php echo esc_html( get_theme_mod( 'sc_footer_delivery', __( 'Nationwide & international delivery · Verified WooCommerce checkout', 'samias-closet' ) ) ); ?>
			</p>
			<p class="sc-footer__copyright">
				&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?> · <?php esc_html_e( 'Md. Humaun Husen Rahi · Rajnagar, Moulvibazar, Bangladesh', 'samias-closet' ); ?>
			</p>
		</div>
	</div>
</footer>

<?php
if ( class_exists( 'WooCommerce' ) ) {
	get_template_part( 'template-parts/components/cart-drawer' );
	get_template_part( 'template-parts/components/quick-view-modal' );
}
wp_footer();
?>
</body>
</html>
