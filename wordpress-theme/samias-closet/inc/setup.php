<?php
/**
 * Theme setup, supports, menus, and image sizes.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

/**
 * Sets up theme defaults and registers support for WordPress and WooCommerce features.
 */
function samias_closet_setup() {
	load_theme_textdomain( 'samias-closet', SAMIAS_CLOSET_DIR . '/languages' );

	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );

	add_theme_support(
		'html5',
		array(
			'search-form',
			'comment-form',
			'comment-list',
			'gallery',
			'caption',
			'style',
			'script',
		)
	);

	add_theme_support(
		'custom-logo',
		array(
			'height'      => 80,
			'width'       => 280,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);

	// Register navigation menus.
	register_nav_menus(
		array(
			'primary'       => __( 'Primary Header Navigation', 'samias-closet' ),
			'mobile'        => __( 'Mobile Drawer Navigation', 'samias-closet' ),
			'footer-shop'   => __( 'Footer: Shop Links', 'samias-closet' ),
			'footer-care'   => __( 'Footer: Client Care Links', 'samias-closet' ),
			'footer-policy' => __( 'Footer: Legal & Policies', 'samias-closet' ),
		)
	);

	// Editorial & product image ratios (3:4 vertical fashion proportions).
	add_image_size( 'sc-editorial-hero', 1200, 1600, true );
	add_image_size( 'sc-product-card', 720, 960, true );
	add_image_size( 'sc-collection-tile', 900, 1200, true );
	add_image_size( 'sc-promo-wide', 1600, 900, true );

	// Core WooCommerce integration.
	add_theme_support(
		'woocommerce',
		array(
			'thumbnail_image_width' => 720,
			'single_image_width'    => 1080,
			'product_grid'          => array(
				'default_rows'    => 3,
				'min_rows'        => 1,
				'default_columns' => 3,
				'min_columns'     => 2,
				'max_columns'     => 4,
			),
		)
	);

	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
}
add_action( 'after_setup_theme', 'samias_closet_setup' );

/**
 * Set default content width.
 */
function samias_closet_content_width() {
	$GLOBALS['content_width'] = apply_filters( 'samias_closet_content_width', 1280 );
}
add_action( 'after_setup_theme', 'samias_closet_content_width', 0 );

/**
 * Register widget areas for Shop Filter Sidebar and Editorial Archive.
 */
function samias_closet_widgets_init() {
	register_sidebar(
		array(
			'name'          => __( 'Shop Filters Sidebar', 'samias-closet' ),
			'id'            => 'sc-shop-filters',
			'description'   => __( 'Add WooCommerce attribute filter widgets, price filter, or compatible filter plugin blocks.', 'samias-closet' ),
			'before_widget' => '<section id="%1$s" class="sc-filter-widget %2$s">',
			'after_widget'  => '</section>',
			'before_title'  => '<h3 class="sc-filter-widget__title">',
			'after_title'   => '</h3>',
		)
	);
}
add_action( 'widgets_init', 'samias_closet_widgets_init' );

/**
 * Declare High-Performance Order Storage (HPOS) compatibility for WooCommerce.
 */
add_action(
	'before_woocommerce_init',
	function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
		}
	}
);

/**
 * Resolve page URL by slug cleanly, falling back to home_url( '/slug/' ).
 *
 * @param string $slug Page slug.
 * @return string
 */
function samias_closet_get_page_url_by_slug( $slug ) {
	$page = get_page_by_path( $slug );
	if ( $page instanceof WP_Post ) {
		return get_permalink( $page );
	}
	return home_url( '/' . trim( $slug, '/' ) . '/' );
}

/**
 * Build the authoritative 12-item right-side navigation structure using real WordPress/WooCommerce routes.
 *
 * @return array
 */
function samias_closet_get_navigation_items() {
	$shop_url     = class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );
	$account_url  = class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'myaccount' ) : home_url( '/my-account/' );
	$cart_url     = class_exists( 'WooCommerce' ) ? wc_get_cart_url() : home_url( '/cart/' );
	$wishlist_url = function_exists( 'samias_closet_get_wishlist_url' ) ? samias_closet_get_wishlist_url() : '';
	if ( ! $wishlist_url ) {
		$wishlist_url = function_exists( 'wc_get_account_endpoint_url' ) ? wc_get_account_endpoint_url( 'wishlist' ) : home_url( '/wishlist/' );
	}

	$men_term   = taxonomy_exists( 'product_cat' ) ? get_term_by( 'slug', 'men', 'product_cat' ) : false;
	$women_term = taxonomy_exists( 'product_cat' ) ? get_term_by( 'slug', 'women', 'product_cat' ) : false;

	$men_url   = ( $men_term && ! is_wp_error( $men_term ) ) ? get_term_link( $men_term ) : add_query_arg( 'product_cat', 'men', $shop_url );
	$women_url = ( $women_term && ! is_wp_error( $women_term ) ) ? get_term_link( $women_term ) : add_query_arg( 'product_cat', 'women', $shop_url );

	$new_arrivals_url = add_query_arg( 'orderby', 'date', $shop_url );
	$best_sellers_url = add_query_arg( 'orderby', 'popularity', $shop_url );
	$offers_page      = get_page_by_path( 'special-offers' );
	$offers_url       = ( $offers_page instanceof WP_Post ) ? get_permalink( $offers_page ) : add_query_arg( 'sc_offers', '1', $shop_url );

	$about_url   = samias_closet_get_page_url_by_slug( 'about' );
	$contact_url = samias_closet_get_page_url_by_slug( 'contact' );

	$orderby_param = isset( $_GET['orderby'] ) ? sanitize_key( wp_unslash( $_GET['orderby'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$offers_param  = isset( $_GET['sc_offers'] ) ? sanitize_key( wp_unslash( $_GET['sc_offers'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$is_wc_shop    = function_exists( 'is_shop' ) && is_shop();

	return array(
		array(
			'label'  => __( 'Home', 'samias-closet' ),
			'url'    => home_url( '/' ),
			'active' => is_front_page(),
		),
		array(
			'label'  => __( 'Shop', 'samias-closet' ),
			'url'    => $shop_url,
			'active' => $is_wc_shop && empty( $orderby_param ) && empty( $offers_param ),
		),
		array(
			'label'  => __( "Men's Collection", 'samias-closet' ),
			'url'    => $men_url,
			'active' => function_exists( 'is_product_category' ) && is_product_category( 'men' ),
		),
		array(
			'label'  => __( "Women's Collection", 'samias-closet' ),
			'url'    => $women_url,
			'active' => function_exists( 'is_product_category' ) && is_product_category( 'women' ),
		),
		array(
			'label'  => __( 'New Arrivals', 'samias-closet' ),
			'url'    => $new_arrivals_url,
			'active' => $is_wc_shop && 'date' === $orderby_param,
		),
		array(
			'label'  => __( 'Best Sellers', 'samias-closet' ),
			'url'    => $best_sellers_url,
			'active' => $is_wc_shop && 'popularity' === $orderby_param,
		),
		array(
			'label'  => __( 'Special Offers', 'samias-closet' ),
			'url'    => $offers_url,
			'active' => is_page( 'special-offers' ) || '1' === $offers_param,
		),
		array(
			'label'  => __( "About SAMIA'S CLOSET", 'samias-closet' ),
			'url'    => $about_url,
			'active' => is_page( 'about' ),
		),
		array(
			'label'  => __( 'Contact Rahi', 'samias-closet' ),
			'url'    => $contact_url,
			'active' => is_page( 'contact' ),
		),
		array(
			'label'  => __( 'My Account', 'samias-closet' ),
			'url'    => $account_url,
			'active' => function_exists( 'is_account_page' ) && is_account_page() && ( ! function_exists( 'is_wc_endpoint_url' ) || ! is_wc_endpoint_url( 'wishlist' ) ),
		),
		array(
			'label'  => __( 'Wishlist', 'samias-closet' ),
			'url'    => $wishlist_url,
			'active' => function_exists( 'is_wc_endpoint_url' ) && is_wc_endpoint_url( 'wishlist' ),
		),
		array(
			'label'  => __( 'Cart', 'samias-closet' ),
			'url'    => $cart_url,
			'active' => function_exists( 'is_cart' ) && is_cart(),
		),
	);
}

/**
 * Render the SAMIA'S CLOSET brand logo lockup according to Customizer setting.
 *
 * Supports:
 * - 'official' : Built-in Obsidian/Crimson/Teal brand emblem + wordmark
 * - 'custom'   : WordPress Customizer uploaded logo (falls back to official)
 * - 'wordmark' : Two-tone Crimson Rose + Atelier Teal typographic wordmark
 *
 * @param string $context Layout context: 'header', 'drawer', 'footer', 'showcase'.
 */
function samias_closet_render_logo( $context = 'header' ) {
	$mode      = get_theme_mod( 'sc_logo_mode', 'official' );
	$site_name = get_bloginfo( 'name' );
	if ( empty( $site_name ) ) {
		$site_name = "SAMIA'S CLOSET";
	}
	$official_url = SAMIAS_CLOSET_URI . '/assets/images/samias-closet-logo.jpg';

	$words = preg_split( '/\s+/', trim( $site_name ) );
	$first = ! empty( $words[0] ) ? $words[0] : "SAMIA'S";
	$rest  = count( $words ) > 1 ? implode( ' ', array_slice( $words, 1 ) ) : '';

	if ( 'custom' === $mode && has_custom_logo() ) {
		echo '<div class="sc-header__logo sc-header__logo--' . esc_attr( $context ) . '">';
		the_custom_logo();
		echo '</div>';
		return;
	}

	if ( 'wordmark' === $mode ) {
		?>
		<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="sc-brand-wordmark sc-brand-wordmark--<?php echo esc_attr( $context ); ?>" rel="home">
			<span class="sc-brand-wordmark__script"><?php echo esc_html( $first ); ?></span>
			<?php if ( ! empty( $rest ) ) : ?>
				<span class="sc-brand-wordmark__caps"><?php echo esc_html( $rest ); ?></span>
			<?php endif; ?>
		</a>
		<?php
		return;
	}
	?>
	<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="sc-brand-lockup sc-brand-lockup--<?php echo esc_attr( $context ); ?>" rel="home" aria-label="<?php echo esc_attr( $site_name ); ?>">
		<span class="sc-brand-emblem sc-brand-emblem--<?php echo esc_attr( $context ); ?>">
			<img src="<?php echo esc_url( $official_url ); ?>" alt="<?php echo esc_attr( $site_name ); ?>" />
		</span>
		<?php if ( 'showcase' !== $context ) : ?>
			<span class="sc-brand-wordmark sc-brand-wordmark--<?php echo esc_attr( $context ); ?>">
				<span class="sc-brand-wordmark__script"><?php echo esc_html( $first ); ?></span>
				<?php if ( ! empty( $rest ) ) : ?>
					<span class="sc-brand-wordmark__caps"><?php echo esc_html( $rest ); ?></span>
				<?php endif; ?>
			</span>
		<?php endif; ?>
	</a>
	<?php
}


