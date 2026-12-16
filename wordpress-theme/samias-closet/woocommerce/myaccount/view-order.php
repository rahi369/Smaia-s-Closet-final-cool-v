<?php
/**
 * My Account View Order Details & Shipment Tracking Hook.
 *
 * @package SamiasCloset
 * @version 3.0.0
 */

defined( 'ABSPATH' ) || exit;

$notes = $order->get_customer_order_notes();
?>
<div class="sc-order-detail">
	<p class="sc-order-detail__lead">
		<?php
		printf(
			/* translators: 1: order number 2: order date 3: order status */
			esc_html__( 'Order #%1$s was placed on %2$s and is currently %3$s.', 'samias-closet' ),
			'<mark class="order-number tabular-nums">' . esc_html( $order->get_order_number() ) . '</mark>',
			'<mark class="order-date">' . esc_html( wc_format_datetime( $order->get_date_created() ) ) . '</mark>',
			'<mark class="order-status">' . esc_html( wc_get_order_status_name( $order->get_status() ) ) . '</mark>'
		);
		?>
	</p>

	<?php if ( $notes ) : ?>
		<section class="sc-order-updates">
			<h2><?php esc_html_e( 'Client & Shipment Updates', 'samias-closet' ); ?></h2>
			<ol class="woocommerce-OrderUpdates commentlist notes">
				<?php foreach ( $notes as $note ) : ?>
					<li class="woocommerce-OrderUpdate comment note">
						<div class="woocommerce-OrderUpdate-inner comment_container">
							<div class="woocommerce-OrderUpdate-text comment-text">
								<p class="woocommerce-OrderUpdate-meta meta">
									<?php echo esc_html( date_i18n( esc_html__( 'l jS \o\f F Y, h:ia', 'samias-closet' ), strtotime( $note->comment_date ) ) ); ?>
								</p>
								<div class="woocommerce-OrderUpdate-description description">
									<?php echo wp_kses_post( wpautop( wptexturize( $note->comment_content ) ) ); ?>
								</div>
							</div>
						</div>
					</li>
				<?php endforeach; ?>
			</ol>
		</section>
	<?php endif; ?>

	<?php do_action( 'woocommerce_view_order', $order_id ); ?>
</div>
