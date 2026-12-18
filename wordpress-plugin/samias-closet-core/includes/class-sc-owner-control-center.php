<?php
/**
 * Owner & Developer Control Center (Forest Green x Warm Ivory x Champagne Admin Portal).
 *
 * Uses live WooCommerce HPOS-compatible orders, products, customers, and coupons.
 *
 * @package SamiasClosetCore
 */

defined( 'ABSPATH' ) || exit;

class SC_Owner_Control_Center {

	/**
	 * Register admin menu, assets, and form handlers.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'register_menu' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_admin_assets' ) );
		add_action( 'admin_post_sc_owner_action', array( __CLASS__, 'handle_admin_actions' ) );
	}

	/**
	 * Add SAMIA'S CLOSET top-level admin page.
	 */
	public static function register_menu() {
		add_menu_page(
			__( 'SAMIA’S CLOSET Control Center', 'samias-closet-core' ),
			__( 'SAMIA’S CLOSET', 'samias-closet-core' ),
			'manage_woocommerce',
			'samias-closet-control',
			array( __CLASS__, 'render_portal' ),
			'dashicons-admin-appearance',
			3
		);
	}

	/**
	 * Enqueue dedicated Forest Green / Warm Ivory admin CSS.
	 *
	 * @param string $hook Current admin screen hook.
	 */
	public static function enqueue_admin_assets( $hook ) {
		if ( 'toplevel_page_samias-closet-control' !== $hook ) {
			return;
		}
		wp_enqueue_media();
		wp_enqueue_style(
			'sc-admin-portal',
			SC_CORE_URL . 'assets/css/admin-portal.css',
			array(),
			SC_CORE_VERSION
		);
		wp_enqueue_script(
			'sc-admin-media',
			SC_CORE_URL . 'assets/js/admin-media.js',
			array( 'jquery' ),
			SC_CORE_VERSION,
			true
		);
	}

	/**
	 * Handle nonce-protected admin mutations (Campaign Studio, Costs, Push Keys, Maintenance, Customer of the Month).
	 */
	public static function handle_admin_actions() {
		if ( ! current_user_can( 'manage_woocommerce' ) ) {
			wp_die( esc_html__( 'Insufficient permissions.', 'samias-closet-core' ) );
		}
		check_admin_referer( 'sc_owner_admin_action', 'sc_owner_nonce' );

		$op  = isset( $_POST['sc_op'] ) ? sanitize_key( wp_unslash( $_POST['sc_op'] ) ) : '';
		$tab = isset( $_POST['sc_tab'] ) ? sanitize_key( wp_unslash( $_POST['sc_tab'] ) ) : 'overview';

		if ( 'save_product_cost' === $op ) {
			global $wpdb;
			$wpdb->replace(
				$wpdb->prefix . 'sc_product_costs',
				array(
					'product_id'    => absint( $_POST['product_id'] ?? 0 ),
					'cost_price'    => (float) ( $_POST['cost_price'] ?? 0 ),
					'delivery_cost' => (float) ( $_POST['delivery_cost'] ?? 0 ),
					'other_cost'    => (float) ( $_POST['other_cost'] ?? 0 ),
					'updated_at'    => current_time( 'mysql', true ),
				)
			);
		} elseif ( 'create_push_campaign' === $op ) {
			$campaign_id = SC_Push_Engine::create_campaign( wp_unslash( $_POST ) );
			$dispatch    = sanitize_key( wp_unslash( $_POST['dispatch_mode'] ?? 'draft' ) );
			if ( 'now' === $dispatch && $campaign_id ) {
				SC_Push_Engine::execute_campaign( $campaign_id );
			} elseif ( 'schedule' === $dispatch && ! empty( $_POST['scheduled_at'] ) && $campaign_id ) {
				$ts = strtotime( sanitize_text_field( wp_unslash( $_POST['scheduled_at'] ) ) );
				if ( $ts > time() ) {
					wp_schedule_single_event( $ts, 'sc_core_dispatch_campaign_event', array( $campaign_id ) );
				}
			}
		} elseif ( 'approve_cotm' === $op ) {
			SC_Loyalty_Appreciation::approve_customer_of_the_month(
				absint( $_POST['user_id'] ?? 0 ),
				absint( $_POST['bonus_points'] ?? 500 ),
				sanitize_text_field( wp_unslash( $_POST['note'] ?? '' ) )
			);
		} elseif ( 'reply_support' === $op ) {
			global $wpdb;
			$wpdb->update(
				$wpdb->prefix . 'sc_support_requests',
				array(
					'status'      => sanitize_key( wp_unslash( $_POST['status'] ?? 'resolved' ) ),
					'admin_reply' => sanitize_textarea_field( wp_unslash( $_POST['admin_reply'] ?? '' ) ),
					'updated_at'  => current_time( 'mysql', true ),
				),
				array( 'id' => absint( $_POST['ticket_id'] ?? 0 ) )
			);
		} elseif ( 'reset_click_stats' === $op ) {
			global $wpdb;
			$wpdb->query( "TRUNCATE TABLE {$wpdb->prefix}sc_product_clicks" );
			SC_Core_Installer::log_activity( 'clicks_reset', 'Owner reset customer product click analytics' );
		} elseif ( 'save_settings' === $op && current_user_can( 'manage_options' ) ) {
			if ( isset( $_POST['site_name'] ) ) {
				update_option( 'blogname', sanitize_text_field( wp_unslash( $_POST['site_name'] ) ) );
			}
			if ( isset( $_POST['site_tagline'] ) ) {
				update_option( 'blogdescription', sanitize_text_field( wp_unslash( $_POST['site_tagline'] ) ) );
			}
			if ( isset( $_POST['logo_mode'] ) ) {
				$mode = sanitize_key( wp_unslash( $_POST['logo_mode'] ) );
				if ( in_array( $mode, array( 'official', 'custom', 'wordmark' ), true ) ) {
					set_theme_mod( 'sc_logo_mode', $mode );
				}
			}
			if ( isset( $_POST['custom_logo_id'] ) ) {
				$logo_id = absint( $_POST['custom_logo_id'] );
				set_theme_mod( 'custom_logo', $logo_id );
				if ( $logo_id > 0 && isset( $_POST['logo_mode'] ) && 'official' === sanitize_key( wp_unslash( $_POST['logo_mode'] ) ) ) {
					// Keep mode as chosen; explicit custom mode enables custom logo display.
				}
			}
			foreach ( array( 'sc_owner_avatar', 'sc_hero_image', 'sc_story_image', 'sc_hero_bg_image' ) as $media_mod ) {
				if ( isset( $_POST[ $media_mod ] ) ) {
					set_theme_mod( $media_mod, absint( $_POST[ $media_mod ] ) );
				}
			}
			foreach ( array( 'sc_bg_canvas', 'sc_accent_primary', 'sc_accent_secondary' ) as $color_mod ) {
				if ( isset( $_POST[ $color_mod ] ) ) {
					$hex = sanitize_hex_color( wp_unslash( $_POST[ $color_mod ] ) );
					if ( $hex ) {
						set_theme_mod( $color_mod, $hex );
					}
				}
			}
			if ( isset( $_POST['announcement_text'] ) ) {
				set_theme_mod( 'sc_announcement_text', sanitize_text_field( wp_unslash( $_POST['announcement_text'] ) ) );
			}
			if ( isset( $_POST['hero_headline'] ) ) {
				set_theme_mod( 'sc_hero_headline', sanitize_text_field( wp_unslash( $_POST['hero_headline'] ) ) );
			}
			if ( isset( $_POST['hero_subcopy'] ) ) {
				set_theme_mod( 'sc_hero_subcopy', sanitize_textarea_field( wp_unslash( $_POST['hero_subcopy'] ) ) );
			}
			if ( isset( $_POST['footer_bio'] ) ) {
				set_theme_mod( 'sc_footer_about', sanitize_textarea_field( wp_unslash( $_POST['footer_bio'] ) ) );
			}
			if ( isset( $_POST['contact_email'] ) ) {
				set_theme_mod( 'sc_contact_email', sanitize_email( wp_unslash( $_POST['contact_email'] ) ) );
			}
			if ( isset( $_POST['contact_phone'] ) ) {
				set_theme_mod( 'sc_contact_phone', sanitize_text_field( wp_unslash( $_POST['contact_phone'] ) ) );
			}
			update_option( 'sc_push_vapid_public', sanitize_text_field( wp_unslash( $_POST['vapid_public'] ?? '' ) ) );
			if ( ! empty( $_POST['vapid_private'] ) ) {
				update_option( 'sc_push_vapid_private', sanitize_text_field( wp_unslash( $_POST['vapid_private'] ) ) );
			}
			if ( ! empty( $_POST['fcm_server_key'] ) ) {
				update_option( 'sc_push_fcm_server_key', sanitize_text_field( wp_unslash( $_POST['fcm_server_key'] ) ) );
			}
			update_option( 'sc_maintenance_mode', ! empty( $_POST['maintenance_mode'] ) ? 1 : 0 );
			update_option( 'sc_active_weekly_offer_copy', sanitize_text_field( wp_unslash( $_POST['weekly_offer_copy'] ?? '' ) ) );
			SC_Core_Installer::log_activity( 'settings_updated', 'Owner updated full website identity, gallery media, and platform settings' );
		}

		wp_safe_redirect( admin_url( 'admin.php?page=samias-closet-control&tab=' . $tab . '&updated=1' ) );
		exit;
	}

	/**
	 * Gather live WooCommerce business and profit intelligence (HPOS compatible).
	 *
	 * @return array
	 */
	private static function get_business_metrics() {
		$metrics = array(
			'total_revenue'   => 0.0,
			'net_sales'       => 0.0,
			'estimated_profit'=> 0.0,
			'order_count'     => 0,
			'pending_orders'  => 0,
			'aov'             => 0.0,
			'low_stock_count' => 0,
		);

		if ( ! function_exists( 'wc_get_orders' ) ) {
			return $metrics;
		}

		global $wpdb;
		$costs_rows = $wpdb->get_results( "SELECT * FROM {$wpdb->prefix}sc_product_costs", OBJECT_K );

		$orders = wc_get_orders(
			array(
				'status' => array( 'wc-completed', 'wc-processing' ),
				'limit'  => 250,
			)
		);

		$metrics['order_count'] = count( $orders );
		foreach ( $orders as $order ) {
			$total     = (float) $order->get_total();
			$refunded  = (float) $order->get_total_refunded();
			$net       = max( 0, $total - $refunded - (float) $order->get_total_tax() - (float) $order->get_shipping_total() );
			$metrics['total_revenue'] += $total;
			$metrics['net_sales']     += $net;

			$cogs = 0.0;
			foreach ( $order->get_items() as $item ) {
				$pid = $item->get_product_id();
				$qty = $item->get_quantity();
				if ( isset( $costs_rows[ $pid ] ) ) {
					$c     = $costs_rows[ $pid ];
					$cogs += ( (float) $c->cost_price + (float) $c->delivery_cost + (float) $c->other_cost ) * $qty;
				}
			}
			$metrics['estimated_profit'] += ( $net - $cogs );
		}

		if ( $metrics['order_count'] > 0 ) {
			$metrics['aov'] = $metrics['total_revenue'] / $metrics['order_count'];
		}

		$pending = wc_get_orders( array( 'status' => array( 'wc-pending', 'wc-on-hold' ), 'return' => 'ids', 'limit' => 100 ) );
		$metrics['pending_orders'] = count( $pending );

		return $metrics;
	}

	/**
	 * Render the 15-section Admin Portal UI.
	 */
	public static function render_portal() {
		$tab = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'overview'; // phpcs:ignore WordPress.Security.NonceVerification.Recommended

		$nav = array(
			'overview'         => __( 'Overview', 'samias-closet-core' ),
			'click-analytics'  => __( 'Customer Product Clicks', 'samias-closet-core' ),
			'products'         => __( 'Products (WC)', 'samias-closet-core' ),
			'orders'           => __( 'Orders (WC)', 'samias-closet-core' ),
			'customers'        => __( 'Customers', 'samias-closet-core' ),
			'inventory'        => __( 'Inventory', 'samias-closet-core' ),
			'birthday-club'    => __( 'Birthday Club', 'samias-closet-core' ),
			'loyalty'          => __( 'Loyalty & Rewards', 'samias-closet-core' ),
			'memberships'      => __( 'Memberships', 'samias-closet-core' ),
			'notifications'    => __( 'Notifications', 'samias-closet-core' ),
			'campaigns'        => __( 'Campaign Studio', 'samias-closet-core' ),
			'coupons'          => __( 'Coupons (WC)', 'samias-closet-core' ),
			'analytics'        => __( 'Analytics & Profit', 'samias-closet-core' ),
			'customer-care'    => __( 'Customer Care', 'samias-closet-core' ),
			'settings'         => __( 'Website & Logo Settings', 'samias-closet-core' ),
			'developer-center' => __( 'Developer Center', 'samias-closet-core' ),
		);
		$metrics = self::get_business_metrics();
		?>
		<div class="wrap sc-admin-wrap">
			<aside class="sc-admin-sidebar">
				<div class="sc-admin-brand">
					<span class="sc-admin-brand__kicker"><?php esc_html_e( 'Md. Humaun Husen Rahi · Owner Control Center', 'samias-closet-core' ); ?></span>
					<h1><?php echo esc_html( get_bloginfo( 'name' ) ?: "SAMIA'S CLOSET" ); ?></h1>
					<p style="font-size: 11px; color: #B3B4AE; margin: -12px 0 18px;">
						<?php esc_html_e( 'Rajnagar, Moulvibazar, Bangladesh', 'samias-closet-core' ); ?>
					</p>
				</div>
				<nav class="sc-admin-nav">
					<?php
					foreach ( $nav as $key => $label ) :
						if ( 'products' === $key ) {
							$href = admin_url( 'edit.php?post_type=product' );
						} elseif ( 'orders' === $key ) {
							$href = admin_url( 'admin.php?page=wc-orders' );
						} elseif ( 'coupons' === $key ) {
							$href = admin_url( 'edit.php?post_type=shop_coupon' );
						} else {
							$href = admin_url( 'admin.php?page=samias-closet-control&tab=' . $key );
						}
						$active = ( $tab === $key ) ? 'is-active' : '';
						?>
						<a href="<?php echo esc_url( $href ); ?>" class="sc-admin-nav__link <?php echo esc_attr( $active ); ?>"><?php echo esc_html( $label ); ?></a>
					<?php endforeach; ?>
				</nav>
			</aside>

			<main class="sc-admin-main">
				<?php if ( 'click-analytics' === $tab ) : ?>
					<h2><?php esc_html_e( 'Customer Product Click Analytics (Most Clicked Products)', 'samias-closet-core' ); ?></h2>
					<?php
					global $wpdb;
					$click_rows = $wpdb->get_results( "SELECT * FROM {$wpdb->prefix}sc_product_clicks ORDER BY total_clicks DESC, last_clicked_at DESC LIMIT 50" );
					?>
					<div class="sc-admin-card">
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-bottom: 16px;">
							<?php wp_nonce_field( 'sc_owner_admin_action', 'sc_owner_nonce' ); ?>
							<input type="hidden" name="action" value="sc_owner_action" />
							<input type="hidden" name="sc_op" value="reset_click_stats" />
							<input type="hidden" name="sc_tab" value="click-analytics" />
							<button type="submit" class="button"><?php esc_html_e( 'Reset Click Counters', 'samias-closet-core' ); ?></button>
						</form>
						<table class="widefat">
							<thead>
								<tr>
									<th><?php esc_html_e( 'Rank', 'samias-closet-core' ); ?></th>
									<th><?php esc_html_e( 'Product', 'samias-closet-core' ); ?></th>
									<th><?php esc_html_e( 'Total Clicks', 'samias-closet-core' ); ?></th>
									<th><?php esc_html_e( 'Views', 'samias-closet-core' ); ?></th>
									<th><?php esc_html_e( 'Quick Views', 'samias-closet-core' ); ?></th>
									<th><?php esc_html_e( 'Add to Cart', 'samias-closet-core' ); ?></th>
									<th><?php esc_html_e( 'Last Clicked (UTC)', 'samias-closet-core' ); ?></th>
								</tr>
							</thead>
							<tbody>
								<?php if ( empty( $click_rows ) ) : ?>
									<tr><td colspan="7"><?php esc_html_e( 'No customer clicks recorded yet. Click data populates automatically as visitors browse products.', 'samias-closet-core' ); ?></td></tr>
								<?php else : ?>
									<?php foreach ( $click_rows as $idx => $row ) : ?>
										<tr class="tabular-nums">
											<td>#<?php echo esc_html( $idx + 1 ); ?></td>
											<td><?php echo esc_html( $row->product_name ? $row->product_name : 'Product #' . $row->product_id ); ?></td>
											<td><strong><?php echo esc_html( $row->total_clicks ); ?></strong></td>
											<td><?php echo esc_html( $row->view_clicks ); ?></td>
											<td><?php echo esc_html( $row->quick_view_clicks ); ?></td>
											<td><?php echo esc_html( $row->add_to_cart_clicks ); ?></td>
											<td><?php echo esc_html( $row->last_clicked_at ); ?></td>
										</tr>
									<?php endforeach; ?>
								<?php endif; ?>
							</tbody>
						</table>
					</div>
				<?php elseif ( 'overview' === $tab || 'analytics' === $tab ) : ?>
					<h2><?php esc_html_e( 'Business & Profit Intelligence', 'samias-closet-core' ); ?></h2>
					<div class="sc-kpi-grid">
						<div class="sc-kpi-card"><span class="sc-kpi-label"><?php esc_html_e( 'Total Revenue', 'samias-closet-core' ); ?></span><strong class="tabular-nums"><?php echo wp_kses_post( wc_price( $metrics['total_revenue'] ) ); ?></strong></div>
						<div class="sc-kpi-card"><span class="sc-kpi-label"><?php esc_html_e( 'Net Sales', 'samias-closet-core' ); ?></span><strong class="tabular-nums"><?php echo wp_kses_post( wc_price( $metrics['net_sales'] ) ); ?></strong></div>
						<div class="sc-kpi-card"><span class="sc-kpi-label"><?php esc_html_e( 'Estimated Profit', 'samias-closet-core' ); ?></span><strong class="tabular-nums"><?php echo wp_kses_post( wc_price( $metrics['estimated_profit'] ) ); ?></strong></div>
						<div class="sc-kpi-card"><span class="sc-kpi-label"><?php esc_html_e( 'Orders / AOV', 'samias-closet-core' ); ?></span><strong class="tabular-nums"><?php echo esc_html( $metrics['order_count'] ); ?> · <?php echo wp_kses_post( wc_price( $metrics['aov'] ) ); ?></strong></div>
					</div>
					<div class="sc-admin-card">
						<h3><?php esc_html_e( 'Record Product Purchase & Delivery Cost', 'samias-closet-core' ); ?></h3>
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="sc-admin-form-row">
							<?php wp_nonce_field( 'sc_owner_admin_action', 'sc_owner_nonce' ); ?>
							<input type="hidden" name="action" value="sc_owner_action" />
							<input type="hidden" name="sc_op" value="save_product_cost" />
							<input type="hidden" name="sc_tab" value="analytics" />
							<input type="number" name="product_id" placeholder="WC Product ID" required />
							<input type="number" step="0.01" name="cost_price" placeholder="Unit Cost ($)" required />
							<input type="number" step="0.01" name="delivery_cost" placeholder="Delivery ($)" />
							<input type="number" step="0.01" name="other_cost" placeholder="Other Cost ($)" />
							<button type="submit" class="button button-primary"><?php esc_html_e( 'Save Cost Basis', 'samias-closet-core' ); ?></button>
						</form>
					</div>
				<?php elseif ( 'notifications' === $tab || 'campaigns' === $tab ) : ?>
					<h2><?php esc_html_e( 'Personal Touch Notification & Campaign Studio', 'samias-closet-core' ); ?></h2>
					<p><?php echo SC_Push_Engine::is_provider_configured() ? esc_html__( 'Push provider configured and ready on HTTPS.', 'samias-closet-core' ) : esc_html__( 'Provider configuration required: set VAPID or FCM keys in Website Settings before live dispatch.', 'samias-closet-core' ); ?></p>
					<div class="sc-admin-card">
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="sc-admin-stack">
							<?php wp_nonce_field( 'sc_owner_admin_action', 'sc_owner_nonce' ); ?>
							<input type="hidden" name="action" value="sc_owner_action" />
							<input type="hidden" name="sc_op" value="create_push_campaign" />
							<input type="hidden" name="sc_tab" value="campaigns" />
							<input type="text" name="title" placeholder="<?php esc_attr_e( "Title (e.g. Hi {customer_name}, new arrivals at SAMIA'S CLOSET)", 'samias-closet-core' ); ?>" required />
							<textarea name="body" rows="3" placeholder="<?php esc_attr_e( "Hi {customer_name}, Md. Humaun Husen Rahi has curated new pieces at SAMIA'S CLOSET…", 'samias-closet-core' ); ?>" required></textarea>
							<select name="target_segment">
								<option value="all"><?php esc_html_e( 'All Permitted Subscribers', 'samias-closet-core' ); ?></option>
								<option value="vip"><?php esc_html_e( 'Platinum & VIP Members', 'samias-closet-core' ); ?></option>
								<option value="category"><?php esc_html_e( 'Category Interest Match', 'samias-closet-core' ); ?></option>
							</select>
							<input type="text" name="target_category" placeholder="<?php esc_attr_e( 'Optional Category Slug (e.g. women, men)', 'samias-closet-core' ); ?>" />
							<select name="dispatch_mode">
								<option value="draft"><?php esc_html_e( 'Save as Draft (Requires Owner Approval)', 'samias-closet-core' ); ?></option>
								<option value="now"><?php esc_html_e( 'Approve & Send Now', 'samias-closet-core' ); ?></option>
								<option value="schedule"><?php esc_html_e( 'Schedule Delivery', 'samias-closet-core' ); ?></option>
							</select>
							<input type="datetime-local" name="scheduled_at" />
							<button type="submit" class="button button-primary"><?php esc_html_e( 'Save / Dispatch Campaign', 'samias-closet-core' ); ?></button>
						</form>
					</div>
				<?php elseif ( 'birthday-club' === $tab ) : ?>
					<h2><?php esc_html_e( 'Birthday Club Calendar (Next 30 Days)', 'samias-closet-core' ); ?></h2>
					<?php $upcoming = SC_Birthday_Engine::get_upcoming_birthdays( 30 ); ?>
					<table class="widefat"><thead><tr><th><?php esc_html_e( 'Client', 'samias-closet-core' ); ?></th><th><?php esc_html_e( 'DOB (MM/DD)', 'samias-closet-core' ); ?></th><th><?php esc_html_e( 'Days Until', 'samias-closet-core' ); ?></th><th><?php esc_html_e( 'Latest Voucher', 'samias-closet-core' ); ?></th></tr></thead><tbody>
						<?php foreach ( $upcoming as $b ) : ?>
							<tr class="tabular-nums"><td><?php echo esc_html( $b->full_name ); ?></td><td><?php echo esc_html( sprintf( '%02d/%02d', $b->dob_month, $b->dob_day ) ); ?></td><td><?php echo esc_html( $b->days_until ); ?></td><td><?php echo esc_html( $b->last_coupon_code ? $b->last_coupon_code : '—' ); ?></td></tr>
						<?php endforeach; ?>
					</tbody></table>
				<?php elseif ( 'loyalty' === $tab || 'memberships' === $tab ) : ?>
					<h2><?php esc_html_e( 'Loyalty & Surprise Customer of the Month', 'samias-closet-core' ); ?></h2>
					<div class="sc-admin-card">
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="sc-admin-form-row">
							<?php wp_nonce_field( 'sc_owner_admin_action', 'sc_owner_nonce' ); ?>
							<input type="hidden" name="action" value="sc_owner_action" />
							<input type="hidden" name="sc_op" value="approve_cotm" />
							<input type="hidden" name="sc_tab" value="loyalty" />
							<input type="number" name="user_id" placeholder="Customer User ID" required />
							<input type="number" name="bonus_points" value="500" required />
							<input type="text" name="note" placeholder="Personal owner appreciation note" />
							<button type="submit" class="button button-primary"><?php esc_html_e( 'Approve Customer of the Month', 'samias-closet-core' ); ?></button>
						</form>
					</div>
				<?php elseif ( 'customer-care' === $tab ) : ?>
					<h2><?php esc_html_e( 'Smart Customer Care Desk', 'samias-closet-core' ); ?></h2>
					<?php
					global $wpdb;
					$tickets = $wpdb->get_results( "SELECT * FROM {$wpdb->prefix}sc_support_requests ORDER BY created_at DESC LIMIT 30" );
					?>
					<table class="widefat"><thead><tr><th>ID</th><th>Subject</th><th>Type</th><th>Status</th><th>Action</th></tr></thead><tbody>
						<?php foreach ( $tickets as $t ) : ?>
							<tr>
								<td>#<?php echo esc_html( $t->id ); ?></td>
								<td><?php echo esc_html( $t->subject ); ?></td>
								<td><?php echo esc_html( $t->request_type ); ?></td>
								<td><?php echo esc_html( $t->status ); ?></td>
								<td>
									<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
										<?php wp_nonce_field( 'sc_owner_admin_action', 'sc_owner_nonce' ); ?>
										<input type="hidden" name="action" value="sc_owner_action" />
										<input type="hidden" name="sc_op" value="reply_support" />
										<input type="hidden" name="sc_tab" value="customer-care" />
										<input type="hidden" name="ticket_id" value="<?php echo esc_attr( $t->id ); ?>" />
										<input type="text" name="admin_reply" placeholder="Reply note" />
										<select name="status"><option value="in_progress">In Progress</option><option value="resolved">Resolved</option></select>
										<button type="submit" class="button">Update</button>
									</form>
								</td>
							</tr>
						<?php endforeach; ?>
					</tbody></table>
				<?php elseif ( 'settings' === $tab ) : ?>
					<h2><?php esc_html_e( 'Full Website, Gallery Media, Profile Picture & Theme Settings', 'samias-closet-core' ); ?></h2>
					<?php
					$media_fields = array(
						'custom_logo_id' => array(
							'label' => __( 'Custom Brand Logo (from Device Gallery / Media Library)', 'samias-closet-core' ),
							'val'   => absint( get_theme_mod( 'custom_logo', 0 ) ),
						),
						'sc_owner_avatar' => array(
							'label' => __( 'Owner Profile Picture (Md. Humaun Husen Rahi)', 'samias-closet-core' ),
							'val'   => absint( get_theme_mod( 'sc_owner_avatar', 0 ) ),
						),
						'sc_hero_image'   => array(
							'label' => __( 'Homepage Hero Banner Photo', 'samias-closet-core' ),
							'val'   => absint( get_theme_mod( 'sc_hero_image', 0 ) ),
						),
						'sc_story_image'  => array(
							'label' => __( 'Brand Story & About Photo', 'samias-closet-core' ),
							'val'   => absint( get_theme_mod( 'sc_story_image', 0 ) ),
						),
						'sc_hero_bg_image' => array(
							'label' => __( 'Optional Theme Backdrop Image', 'samias-closet-core' ),
							'val'   => absint( get_theme_mod( 'sc_hero_bg_image', 0 ) ),
						),
					);
					?>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="sc-admin-card sc-admin-stack">
						<?php wp_nonce_field( 'sc_owner_admin_action', 'sc_owner_nonce' ); ?>
						<input type="hidden" name="action" value="sc_owner_action" />
						<input type="hidden" name="sc_op" value="save_settings" />
						<input type="hidden" name="sc_tab" value="settings" />
						<label><?php esc_html_e( 'Website Name', 'samias-closet-core' ); ?><input type="text" name="site_name" value="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>" /></label>
						<label><?php esc_html_e( 'Website Tagline', 'samias-closet-core' ); ?><input type="text" name="site_tagline" value="<?php echo esc_attr( get_bloginfo( 'description' ) ); ?>" /></label>
						<label><?php esc_html_e( 'Brand Logo Mode', 'samias-closet-core' ); ?>
							<select name="logo_mode">
								<option value="official" <?php selected( get_theme_mod( 'sc_logo_mode', 'official' ), 'official' ); ?>><?php esc_html_e( 'Official Brand Emblem & Wordmark', 'samias-closet-core' ); ?></option>
								<option value="custom" <?php selected( get_theme_mod( 'sc_logo_mode', 'official' ), 'custom' ); ?>><?php esc_html_e( 'Custom Uploaded Logo (Gallery Upload Below)', 'samias-closet-core' ); ?></option>
								<option value="wordmark" <?php selected( get_theme_mod( 'sc_logo_mode', 'official' ), 'wordmark' ); ?>><?php esc_html_e( 'Crimson & Teal Wordmark Only', 'samias-closet-core' ); ?></option>
							</select>
						</label>

						<div style="border: 1px solid rgba(255,255,255,0.12); padding: 14px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px;">
							<?php foreach ( $media_fields as $field_name => $mf ) :
								$thumb = $mf['val'] ? wp_get_attachment_image_url( $mf['val'], 'medium' ) : '';
								?>
								<div class="sc-media-field" style="display: flex; flex-direction: column; gap: 8px;">
									<strong style="font-size: 12px;"><?php echo esc_html( $mf['label'] ); ?></strong>
									<input type="hidden" class="sc-media-id-input" name="<?php echo esc_attr( $field_name ); ?>" value="<?php echo esc_attr( $mf['val'] ); ?>" />
									<div class="sc-media-preview">
										<?php if ( $thumb ) : ?>
											<img src="<?php echo esc_url( $thumb ); ?>" alt="" style="width:72px;height:72px;object-fit:cover;border:1px solid rgba(255,255,255,0.2);" />
										<?php endif; ?>
									</div>
									<div style="display: flex; gap: 6px; flex-wrap: wrap;">
										<button type="button" class="button sc-media-upload-btn" data-title="<?php echo esc_attr( $mf['label'] ); ?>"><?php esc_html_e( 'Upload from Gallery', 'samias-closet-core' ); ?></button>
										<button type="button" class="button sc-media-remove-btn" <?php echo $thumb ? '' : 'style="display:none;"'; ?>><?php esc_html_e( 'Remove', 'samias-closet-core' ); ?></button>
									</div>
								</div>
							<?php endforeach; ?>
						</div>

						<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px;">
							<label><?php esc_html_e( 'Theme Canvas Background', 'samias-closet-core' ); ?><input type="color" name="sc_bg_canvas" value="<?php echo esc_attr( get_theme_mod( 'sc_bg_canvas', '#111111' ) ); ?>" /></label>
							<label><?php esc_html_e( 'Primary Accent (Crimson)', 'samias-closet-core' ); ?><input type="color" name="sc_accent_primary" value="<?php echo esc_attr( get_theme_mod( 'sc_accent_primary', '#C1155B' ) ); ?>" /></label>
							<label><?php esc_html_e( 'Secondary Accent (Teal)', 'samias-closet-core' ); ?><input type="color" name="sc_accent_secondary" value="<?php echo esc_attr( get_theme_mod( 'sc_accent_secondary', '#6BB0A1' ) ); ?>" /></label>
						</div>

						<label><?php esc_html_e( 'Announcement Bar Message', 'samias-closet-core' ); ?><input type="text" name="announcement_text" value="<?php echo esc_attr( get_theme_mod( 'sc_announcement_text', '' ) ); ?>" /></label>
						<label><?php esc_html_e( 'Hero Headline', 'samias-closet-core' ); ?><input type="text" name="hero_headline" value="<?php echo esc_attr( get_theme_mod( 'sc_hero_headline', '' ) ); ?>" /></label>
						<label><?php esc_html_e( 'Hero Subcopy', 'samias-closet-core' ); ?><textarea name="hero_subcopy" rows="2"><?php echo esc_textarea( get_theme_mod( 'sc_hero_subcopy', '' ) ); ?></textarea></label>
						<label><?php esc_html_e( 'Footer Brand Bio', 'samias-closet-core' ); ?><textarea name="footer_bio" rows="2"><?php echo esc_textarea( get_theme_mod( 'sc_footer_about', '' ) ); ?></textarea></label>
						<label><?php esc_html_e( 'Direct Contact Email (Optional)', 'samias-closet-core' ); ?><input type="email" name="contact_email" value="<?php echo esc_attr( get_theme_mod( 'sc_contact_email', '' ) ); ?>" /></label>
						<label><?php esc_html_e( 'Direct Contact Phone / WhatsApp (Optional)', 'samias-closet-core' ); ?><input type="text" name="contact_phone" value="<?php echo esc_attr( get_theme_mod( 'sc_contact_phone', '' ) ); ?>" /></label>
						<label><?php esc_html_e( 'VAPID Public Key', 'samias-closet-core' ); ?><input type="text" name="vapid_public" value="<?php echo esc_attr( get_option( 'sc_push_vapid_public', '' ) ); ?>" /></label>
						<label><?php esc_html_e( 'VAPID Private Key (leave blank to keep existing)', 'samias-closet-core' ); ?><input type="password" name="vapid_private" value="" autocomplete="new-password" /></label>
						<label><?php esc_html_e( 'FCM Server Key (optional)', 'samias-closet-core' ); ?><input type="password" name="fcm_server_key" value="" autocomplete="new-password" /></label>
						<label><?php esc_html_e( 'Weekly Editorial Offer Copy', 'samias-closet-core' ); ?><input type="text" name="weekly_offer_copy" value="<?php echo esc_attr( get_option( 'sc_active_weekly_offer_copy', '' ) ); ?>" /></label>
						<label><input type="checkbox" name="maintenance_mode" value="1" <?php checked( (bool) get_option( 'sc_maintenance_mode', false ) ); ?> /> <?php esc_html_e( 'Enable Maintenance Mode (503 for non-admin visitors)', 'samias-closet-core' ); ?></label>
						<button type="submit" class="button button-primary"><?php esc_html_e( 'Save All Website Settings', 'samias-closet-core' ); ?></button>
					</form>
				<?php elseif ( 'developer-center' === $tab ) : ?>
					<h2><?php esc_html_e( 'Developer Diagnostics & Activity Center', 'samias-closet-core' ); ?></h2>
					<?php
					global $wpdb;
					$logs = $wpdb->get_results( "SELECT * FROM {$wpdb->prefix}sc_activity_logs ORDER BY id DESC LIMIT 20" );
					?>
					<div class="sc-admin-card">
						<p><strong>WordPress:</strong> <?php echo esc_html( get_bloginfo( 'version' ) ); ?> · <strong>PHP:</strong> <?php echo esc_html( PHP_VERSION ); ?> · <strong>WooCommerce:</strong> <?php echo defined( 'WC_VERSION' ) ? esc_html( WC_VERSION ) : 'Inactive'; ?></p>
						<p><strong>HTTPS / SSL:</strong> <?php echo is_ssl() ? 'Active' : 'Inactive'; ?> · <strong>Push Provider:</strong> <?php echo SC_Push_Engine::is_provider_configured() ? 'Configured' : 'Requires Setup'; ?></p>
					</div>
					<table class="widefat"><thead><tr><th>Time (UTC)</th><th>Event</th><th>Summary</th></tr></thead><tbody>
						<?php foreach ( $logs as $l ) : ?>
							<tr><td><?php echo esc_html( $l->created_at ); ?></td><td><code><?php echo esc_html( $l->event_code ); ?></code></td><td><?php echo esc_html( $l->summary ); ?></td></tr>
						<?php endforeach; ?>
					</tbody></table>
				<?php else : ?>
					<h2><?php echo esc_html( $nav[ $tab ] ?? __( 'Section', 'samias-closet-core' ) ); ?></h2>
					<div class="sc-admin-card">
						<p><?php esc_html_e( 'Connected directly to native WooCommerce customer, inventory, and order tables without duplicating core store data.', 'samias-closet-core' ); ?></p>
					</div>
				<?php endif; ?>
			</main>
		</div>
		<?php
	}
}
