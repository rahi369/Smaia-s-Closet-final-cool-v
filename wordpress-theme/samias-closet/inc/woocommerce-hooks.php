<?php
/**
 * WooCommerce integration hooks, cart fragments, AJAX search, quick view, and recently viewed cookie.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WooCommerce' ) ) {
	return;
}

/**
 * Remove default WooCommerce wrappers and output theme editorial containers.
 */
remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );

add_action(
	'woocommerce_before_main_content',
	function () {
		echo '<main id="primary" class="sc-main sc-wc-main"><div class="sc-container">';
	},
	10
);

add_action(
	'woocommerce_after_main_content',
	function () {
		echo '</div></main>';
	},
	10
);

/**
 * Set default shop columns to 3 for luxury whitespace rhythm.
 */
add_filter(
	'loop_shop_columns',
	function () {
		return 3;
	}
);

add_filter(
	'loop_shop_per_page',
	function () {
		return 12;
	},
	20
);

/**
 * Live Cart Fragments for Header Bag Counter and Slide-Out Mini-Cart.
 *
 * @param array $fragments Existing fragments.
 * @return array
 */
function samias_closet_cart_fragments( $fragments ) {
	$count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;

	$fragments['span.sc-bag-count'] = sprintf(
		'<span class="sc-bag-count tabular-nums" data-count="%1$d">%1$d</span>',
		absint( $count )
	);

	ob_start();
	woocommerce_mini_cart();
	$mini_cart = ob_get_clean();

	$fragments['div.sc-mini-cart-inner'] = '<div class="sc-mini-cart-inner">' . $mini_cart . '</div>';

	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'samias_closet_cart_fragments' );

/**
 * Track Recently Viewed Products via lightweight cookie (compatible with WC core).
 */
function samias_closet_track_recently_viewed() {
	if ( ! is_singular( 'product' ) ) {
		return;
	}

	global $post;
	if ( empty( $post->ID ) ) {
		return;
	}

	$viewed = array();
	if ( ! empty( $_COOKIE['woocommerce_recently_viewed'] ) ) {
		$raw    = sanitize_text_field( wp_unslash( $_COOKIE['woocommerce_recently_viewed'] ) );
		$viewed = array_filter( array_map( 'absint', explode( '|', $raw ) ) );
	}

	$viewed = array_diff( $viewed, array( $post->ID ) );
	$viewed[] = $post->ID;

	if ( count( $viewed ) > 8 ) {
		$viewed = array_slice( $viewed, -8 );
	}

	wc_setcookie( 'woocommerce_recently_viewed', implode( '|', $viewed ) );
}
add_action( 'template_redirect', 'samias_closet_track_recently_viewed', 20 );

/**
 * Live AJAX Product Search Suggestions.
 */
function samias_closet_ajax_product_search() {
	check_ajax_referer( 'samias_closet_nonce', 'nonce' );

	$term = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : '';
	if ( strlen( $term ) < 2 ) {
		wp_send_json_success( array( 'items' => array() ) );
	}

	$query = new WC_Product_Query(
		array(
			'status' => 'publish',
			'limit'  => 6,
			's'      => $term,
		)
	);

	$products = $query->get_products();
	$results  = array();

	foreach ( $products as $product ) {
		$image_id = $product->get_image_id();
		$img_url  = $image_id ? wp_get_attachment_image_url( $image_id, 'sc-product-card' ) : samias_closet_get_placeholder_url( 'product' );

		$results[] = array(
			'id'         => $product->get_id(),
			'name'       => wp_strip_all_tags( $product->get_name() ),
			'url'        => esc_url_raw( $product->get_permalink() ),
			'price_html' => wp_kses_post( $product->get_price_html() ),
			'image'      => esc_url_raw( $img_url ),
		);
	}

	wp_send_json_success( array( 'items' => $results ) );
}
add_action( 'wp_ajax_sc_product_search', 'samias_closet_ajax_product_search' );
add_action( 'wp_ajax_nopriv_sc_product_search', 'samias_closet_ajax_product_search' );

/**
 * Functional Quick View AJAX endpoint returning sanitized product summary HTML.
 */
function samias_closet_ajax_quick_view() {
	check_ajax_referer( 'samias_closet_nonce', 'nonce' );

	$product_id = isset( $_GET['product_id'] ) ? absint( $_GET['product_id'] ) : 0;
	$product    = $product_id ? wc_get_product( $product_id ) : false;

	if ( ! $product || 'publish' !== $product->get_status() ) {
		wp_send_json_error(
			array( 'message' => __( 'Product unavailable.', 'samias-closet' ) ),
			404
		);
	}

	$image_id = $product->get_image_id();
	$img_url  = $image_id ? wp_get_attachment_image_url( $image_id, 'sc-product-card' ) : samias_closet_get_placeholder_url( 'product' );

	ob_start();
	?>
	<div class="sc-quick-view__grid">
		<div class="sc-quick-view__media">
			<img src="<?php echo esc_url( $img_url ); ?>" alt="<?php echo esc_attr( $product->get_name() ); ?>" />
		</div>
		<div class="sc-quick-view__body">
			<p class="sc-kicker"><?php echo wp_kses_post( wc_get_product_category_list( $product->get_id(), ' · ' ) ); ?></p>
			<h2 class="sc-quick-view__title"><?php echo esc_html( $product->get_name() ); ?></h2>
			<div class="sc-quick-view__price tabular-nums"><?php echo wp_kses_post( $product->get_price_html() ); ?></div>
			<p class="sc-quick-view__stock">
				<?php echo $product->is_in_stock() ? esc_html__( 'In stock — ready for dispatch', 'samias-closet' ) : esc_html__( 'Currently out of stock', 'samias-closet' ); ?>
			</p>
			<?php if ( $product->get_short_description() ) : ?>
				<div class="sc-quick-view__excerpt"><?php echo wp_kses_post( wpautop( $product->get_short_description() ) ); ?></div>
			<?php endif; ?>
			<div class="sc-quick-view__actions">
				<?php if ( $product->is_type( 'simple' ) && $product->is_purchasable() && $product->is_in_stock() ) : ?>
					<a href="<?php echo esc_url( $product->add_to_cart_url() ); ?>"
					   data-quantity="1"
					   data-product_id="<?php echo esc_attr( $product->get_id() ); ?>"
					   class="sc-btn sc-btn--primary add_to_cart_button ajax_add_to_cart">
						<?php esc_html_e( 'Add to Bag', 'samias-closet' ); ?>
					</a>
				<?php endif; ?>
				<a href="<?php echo esc_url( $product->get_permalink() ); ?>" class="sc-btn sc-btn--secondary">
					<?php esc_html_e( 'View Full Details', 'samias-closet' ); ?>
				</a>
			</div>
		</div>
	</div>
	<?php
	$html = ob_get_clean();

	wp_send_json_success( array( 'html' => $html ) );
}
add_action( 'wp_ajax_sc_quick_view', 'samias_closet_ajax_quick_view' );
add_action( 'wp_ajax_nopriv_sc_quick_view', 'samias_closet_ajax_quick_view' );

/**
 * Render Recently Viewed Products section below single product tabs when cookie exists.
 */
function samias_closet_render_recently_viewed() {
	if ( empty( $_COOKIE['woocommerce_recently_viewed'] ) ) {
		return;
	}

	$raw        = sanitize_text_field( wp_unslash( $_COOKIE['woocommerce_recently_viewed'] ) );
	$viewed_ids = array_reverse( array_filter( array_map( 'absint', explode( '|', $raw ) ) ) );
	$current_id = get_the_ID();
	$viewed_ids = array_values( array_diff( $viewed_ids, array( $current_id ) ) );
	$viewed_ids = array_slice( $viewed_ids, 0, 3 );

	if ( empty( $viewed_ids ) ) {
		return;
	}

	$products = wc_get_products(
		array(
			'include' => $viewed_ids,
			'orderby' => 'post__in',
			'status'  => 'publish',
		)
	);

	if ( empty( $products ) ) {
		return;
	}
	?>
	<section class="sc-recently-viewed" aria-label="<?php esc_attr_e( 'Recently Viewed Garments', 'samias-closet' ); ?>">
		<div class="sc-section-header">
			<h2 class="sc-section-title"><?php esc_html_e( 'Recently Viewed', 'samias-closet' ); ?></h2>
		</div>
		<ul class="products columns-3 sc-product-grid">
			<?php
			foreach ( $products as $viewed_product ) {
				$post_object = get_post( $viewed_product->get_id() );
				setup_postdata( $GLOBALS['post'] =& $post_object ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
				wc_get_template_part( 'content', 'product' );
			}
			wp_reset_postdata();
			?>
		</ul>
	</section>
	<?php
}
add_action( 'woocommerce_after_single_product_summary', 'samias_closet_render_recently_viewed', 25 );

/**
 * Render Complete The Look section on single product pages.
 */
function samias_closet_render_complete_the_look() {
	wc_get_template( 'single-product/complete-the-look.php' );
}
add_action( 'woocommerce_after_single_product_summary', 'samias_closet_render_complete_the_look', 22 );

/**
 * Support ?sc_offers=1 query parameter on the Shop page to show only real discounted products.
 *
 * @param WP_Query $query Main WooCommerce product query.
 */
function samias_closet_filter_special_offers_query( $query ) {
	if ( is_admin() || ! $query->is_main_query() ) {
		return;
	}
	if ( ! empty( $_GET['sc_offers'] ) && '1' === sanitize_key( wp_unslash( $_GET['sc_offers'] ) ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$on_sale_ids = function_exists( 'wc_get_product_ids_on_sale' ) ? wc_get_product_ids_on_sale() : array();
		$query->set( 'post__in', ! empty( $on_sale_ids ) ? $on_sale_ids : array( 0 ) );
	}
}
add_action( 'pre_get_posts', 'samias_closet_filter_special_offers_query' );

/**
 * Handle Direct Contact with Rahi form submission via WordPress AJAX.
 */
function samias_closet_handle_contact_form_ajax() {
	check_ajax_referer( 'samias_closet_nonce', 'nonce' );

	$name    = isset( $_POST['name'] ) ? sanitize_text_field( wp_unslash( $_POST['name'] ) ) : '';
	$email   = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	$subject = isset( $_POST['subject'] ) ? sanitize_text_field( wp_unslash( $_POST['subject'] ) ) : '';
	$message = isset( $_POST['message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['message'] ) ) : '';

	if ( empty( $name ) || ! is_email( $email ) || empty( $message ) ) {
		wp_send_json_error(
			array( 'message' => __( 'Please provide your name, a valid email, and your message.', 'samias-closet' ) ),
			400
		);
	}

	global $wpdb;
	$support_table = $wpdb->prefix . 'sc_support_requests';
	if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $support_table ) ) === $support_table ) {
		$now = current_time( 'mysql', true );
		$wpdb->insert(
			$support_table,
			array(
				'user_id'      => get_current_user_id(),
				'order_id'     => 0,
				'request_type' => 'direct_contact_rahi',
				'subject'      => $subject ? $subject : sprintf( 'Direct Message from %s', $name ),
				'message'      => sprintf( "Sender: %s (%s)\n\n%s", $name, $email, $message ),
				'status'       => 'open',
				'created_at'   => $now,
				'updated_at'   => $now,
			)
		);
	}

	$admin_email = get_theme_mod( 'sc_contact_email', get_option( 'admin_email' ) );
	if ( is_email( $admin_email ) ) {
		wp_mail(
			$admin_email,
			sprintf( "[SAMIA'S CLOSET · Direct Contact with Rahi] %s", $subject ? $subject : $name ),
			sprintf( "From: %s <%s>\n\n%s", $name, $email, $message )
		);
	}

	wp_send_json_success(
		array( 'message' => __( 'Your message has been sent for Direct Contact with Rahi (Md. Humaun Husen Rahi).', 'samias-closet' ) )
	);
}
add_action( 'wp_ajax_samias_closet_direct_contact', 'samias_closet_handle_contact_form_ajax' );
add_action( 'wp_ajax_nopriv_samias_closet_direct_contact', 'samias_closet_handle_contact_form_ajax' );

