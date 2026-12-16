<?php
/**
 * Smart Fashion Experience, Complete The Look, Gift Checkout & Customer Care.
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_Smart_Commerce {

	/**
	 * Register product metabox, checkout gift fields, and recommendation filter.
	 */
	public static function init() {
		add_filter( 'samias_closet_personalized_recommendations', array( __CLASS__, 'get_personalized_products' ), 10, 3 );

		// Admin "Complete The Look" product metabox.
		add_action( 'add_meta_boxes', array( __CLASS__, 'register_complete_look_metabox' ) );
		add_action( 'save_post_product', array( __CLASS__, 'save_complete_look_metabox' ) );

		// WooCommerce Checkout Gift Experience (HPOS-safe).
		add_action( 'woocommerce_after_order_notes', array( __CLASS__, 'render_checkout_gift_fields' ) );
		add_action( 'woocommerce_checkout_create_order', array( __CLASS__, 'save_checkout_gift_fields' ), 10, 2 );
		add_action( 'woocommerce_admin_order_data_after_shipping_address', array( __CLASS__, 'render_admin_gift_meta' ) );
	}

	/**
	 * Retrieve a customer's saved Style Profile.
	 *
	 * @param int $user_id User ID.
	 * @return object|null
	 */
	public static function get_style_profile( $user_id ) {
		global $wpdb;
		$table = $wpdb->prefix . 'sc_style_profiles';
		return $wpdb->get_row(
			$wpdb->prepare( "SELECT * FROM {$table} WHERE user_id = %d", absint( $user_id ) )
		);
	}

	/**
	 * Save customer's Style Profile preferences.
	 *
	 * @param int   $user_id User ID.
	 * @param array $input   Submitted fields.
	 */
	public static function save_style_profile( $user_id, $input ) {
		global $wpdb;
		$table = $wpdb->prefix . 'sc_style_profiles';

		$wpdb->replace(
			$table,
			array(
				'user_id'                 => absint( $user_id ),
				'preferred_categories'    => sanitize_text_field( $input['preferred_categories'] ?? '' ),
				'preferred_sizes'         => sanitize_text_field( $input['preferred_sizes'] ?? '' ),
				'favorite_colors'         => sanitize_text_field( $input['favorite_colors'] ?? '' ),
				'style_notes'             => sanitize_text_field( $input['style_notes'] ?? '' ),
				'budget_range'            => sanitize_text_field( $input['budget_range'] ?? '' ),
				'personalization_consent' => ! empty( $input['personalization_consent'] ) ? 1 : 0,
				'updated_at'              => current_time( 'mysql', true ),
			)
		);
	}

	/**
	 * Supply real WooCommerce products matching the customer's Style Profile & consent.
	 *
	 * @param array $products Existing list.
	 * @param int   $user_id  User ID.
	 * @param int   $limit    Max items.
	 * @return array
	 */
	public static function get_personalized_products( $products, $user_id, $limit = 3 ) {
		if ( ! $user_id || ! class_exists( 'WC_Product_Query' ) ) {
			return $products;
		}

		$profile = self::get_style_profile( $user_id );
		if ( ! $profile || ! $profile->personalization_consent || empty( $profile->preferred_categories ) ) {
			return $products;
		}

		$cats  = array_filter( array_map( 'sanitize_title', explode( ',', $profile->preferred_categories ) ) );
		$query = new WC_Product_Query(
			array(
				'status'       => 'publish',
				'limit'        => absint( $limit ),
				'category'     => $cats,
				'stock_status' => 'instock',
				'orderby'      => 'date',
				'order'        => 'DESC',
			)
		);

		return $query->get_products();
	}

	/**
	 * Register "Complete The Look" product pairing metabox.
	 */
	public static function register_complete_look_metabox() {
		add_meta_box(
			'sc_complete_look_box',
			__( 'SAMIA’S CLOSET — Complete The Look', 'samias-closet-core' ),
			array( __CLASS__, 'render_complete_look_metabox' ),
			'product',
			'side',
			'default'
		);
	}

	/**
	 * Render Complete The Look product ID input.
	 *
	 * @param WP_Post $post Product post.
	 */
	public static function render_complete_look_metabox( $post ) {
		wp_nonce_field( 'sc_save_complete_look', 'sc_complete_look_nonce' );
		$ids = get_post_meta( $post->ID, '_sc_complete_look_ids', true );
		$val = is_array( $ids ) ? implode( ', ', array_map( 'absint', $ids ) ) : '';
		?>
		<p>
			<label for="sc_complete_look_ids"><?php esc_html_e( 'Complementary Product IDs (comma-separated):', 'samias-closet-core' ); ?></label>
			<input type="text" id="sc_complete_look_ids" name="sc_complete_look_ids" value="<?php echo esc_attr( $val ); ?>" class="widefat" placeholder="e.g. 102, 104, 108" />
		</p>
		<?php
	}

	/**
	 * Save Complete The Look product IDs.
	 *
	 * @param int $post_id Product ID.
	 */
	public static function save_complete_look_metabox( $post_id ) {
		if ( ! isset( $_POST['sc_complete_look_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['sc_complete_look_nonce'] ) ), 'sc_save_complete_look' ) ) {
			return;
		}
		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$raw = isset( $_POST['sc_complete_look_ids'] ) ? sanitize_text_field( wp_unslash( $_POST['sc_complete_look_ids'] ) ) : '';
		$ids = array_values( array_filter( array_map( 'absint', explode( ',', $raw ) ) ) );
		update_post_meta( $post_id, '_sc_complete_look_ids', $ids );
	}

	/**
	 * Render Gift Experience options on WooCommerce Checkout.
	 */
	public static function render_checkout_gift_fields() {
		?>
		<div class="sc-gift-checkout-box">
			<h3><?php esc_html_e( 'Gift Presentation (Optional)', 'samias-closet-core' ); ?></h3>
			<?php
			woocommerce_form_field(
				'sc_is_gift',
				array(
					'type'  => 'checkbox',
					'class' => array( 'form-row-wide' ),
					'label' => __( 'This order is a gift', 'samias-closet-core' ),
				)
			);
			woocommerce_form_field(
				'sc_gift_recipient',
				array(
					'type'        => 'text',
					'class'       => array( 'form-row-wide' ),
					'label'       => __( 'Recipient Name', 'samias-closet-core' ),
					'placeholder' => __( 'Full name on gift card', 'samias-closet-core' ),
				)
			);
			woocommerce_form_field(
				'sc_gift_wrap',
				array(
					'type'  => 'checkbox',
					'class' => array( 'form-row-wide' ),
					'label' => __( 'Include signature ivory ribbon wrapping & archival garment bag', 'samias-closet-core' ),
				)
			);
			woocommerce_form_field(
				'sc_gift_message',
				array(
					'type'        => 'textarea',
					'class'       => array( 'form-row-wide' ),
					'label'       => __( 'Handwritten Card Message', 'samias-closet-core' ),
					'placeholder' => __( 'Your personal note for the recipient…', 'samias-closet-core' ),
				)
			);
			?>
		</div>
		<?php
	}

	/**
	 * Save Gift Experience fields using HPOS-compatible WC_Order::update_meta_data().
	 *
	 * @param WC_Order $order Order instance.
	 * @param array    $data  Posted checkout data.
	 */
	public static function save_checkout_gift_fields( $order, $data ) {
		if ( ! empty( $_POST['sc_is_gift'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			$order->update_meta_data( '_sc_is_gift', 'yes' );
		}
		if ( ! empty( $_POST['sc_gift_recipient'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			$order->update_meta_data( '_sc_gift_recipient', sanitize_text_field( wp_unslash( $_POST['sc_gift_recipient'] ) ) );
		}
		if ( ! empty( $_POST['sc_gift_wrap'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			$order->update_meta_data( '_sc_gift_wrap', 'yes' );
		}
		if ( ! empty( $_POST['sc_gift_message'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			$order->update_meta_data( '_sc_gift_message', sanitize_textarea_field( wp_unslash( $_POST['sc_gift_message'] ) ) );
		}
	}

	/**
	 * Display gift details inside WooCommerce Admin Order view (HPOS compatible).
	 *
	 * @param WC_Order $order Order instance.
	 */
	public static function render_admin_gift_meta( $order ) {
		if ( 'yes' !== $order->get_meta( '_sc_is_gift' ) ) {
			return;
		}
		echo '<div class="sc-admin-gift-summary"><h4>' . esc_html__( 'SAMIA’S CLOSET Gift Details', 'samias-closet-core' ) . '</h4>';
		echo '<p><strong>' . esc_html__( 'Recipient:', 'samias-closet-core' ) . '</strong> ' . esc_html( $order->get_meta( '_sc_gift_recipient' ) ) . '</p>';
		echo '<p><strong>' . esc_html__( 'Signature Wrapping:', 'samias-closet-core' ) . '</strong> ' . ( 'yes' === $order->get_meta( '_sc_gift_wrap' ) ? esc_html__( 'Yes', 'samias-closet-core' ) : esc_html__( 'No', 'samias-closet-core' ) ) . '</p>';
		if ( $order->get_meta( '_sc_gift_message' ) ) {
			echo '<p><strong>' . esc_html__( 'Card Message:', 'samias-closet-core' ) . '</strong> ' . esc_html( $order->get_meta( '_sc_gift_message' ) ) . '</p>';
		}
		echo '</div>';
	}
}
