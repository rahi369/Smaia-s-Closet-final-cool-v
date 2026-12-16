<?php
/**
 * My Account Wrapper Template.
 *
 * @package SamiasCloset
 * @version 3.5.0
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="sc-account-shell">
	<?php do_action( 'woocommerce_account_navigation' ); ?>

	<div class="woocommerce-MyAccount-content sc-account-content">
		<?php do_action( 'woocommerce_account_content' ); ?>
	</div>
</div>
