<?php
/**
 * Template Name: Contact Rahi
 *
 * Dedicated owner contact page: Direct Contact with Rahi (Md. Humaun Husen Rahi).
 * Conditionally hides optional email/phone fields until configured by the store owner.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();

$contact_email = get_theme_mod( 'sc_contact_email', '' );
$contact_phone = get_theme_mod( 'sc_contact_phone', '' );
$owner_avatar  = absint( get_theme_mod( 'sc_owner_avatar', 0 ) );
$avatar_url    = $owner_avatar ? wp_get_attachment_image_url( $owner_avatar, 'thumbnail' ) : '';
?>
<main id="primary" class="sc-main">
	<section class="sc-section sc-contact-page" aria-labelledby="sc-contact-heading">
		<div class="sc-container sc-contact-grid">
			<div class="sc-contact-details">
				<?php if ( $avatar_url ) : ?>
					<div style="margin-bottom: 1rem;">
						<img src="<?php echo esc_url( $avatar_url ); ?>" alt="<?php esc_attr_e( 'Md. Humaun Husen Rahi', 'samias-closet' ); ?>" style="width: 72px; height: 72px; object-fit: cover; border: 1px solid var(--sc-border-hairline);" />
					</div>
				<?php endif; ?>
				<p class="sc-kicker"><?php esc_html_e( "SAMIA'S CLOSET", 'samias-closet' ); ?></p>
				<h1 id="sc-contact-heading" class="sc-page-title"><?php esc_html_e( 'Direct Contact with Rahi', 'samias-closet' ); ?></h1>
				<p class="sc-brand-story__body">
					<?php esc_html_e( "Connect directly with store owner Md. Humaun Husen Rahi regarding sizing guidance, garment availability, order assistance, or custom inquiries.", 'samias-closet' ); ?>
				</p>

				<dl class="sc-contact-meta">
					<div>
						<dt><?php esc_html_e( 'Brand', 'samias-closet' ); ?></dt>
						<dd>SAMIA&apos;S CLOSET</dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Owner', 'samias-closet' ); ?></dt>
						<dd>Md. Humaun Husen Rahi</dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Location', 'samias-closet' ); ?></dt>
						<dd>Rajnagar, Moulvibazar, Bangladesh</dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Specialty', 'samias-closet' ); ?></dt>
						<dd><?php esc_html_e( "Men's and Women's Clothing & Fashion", 'samias-closet' ); ?></dd>
					</div>
					<?php if ( ! empty( $contact_email ) ) : ?>
						<div>
							<dt><?php esc_html_e( 'Email', 'samias-closet' ); ?></dt>
							<dd><a href="mailto:<?php echo esc_attr( $contact_email ); ?>"><?php echo esc_html( $contact_email ); ?></a></dd>
						</div>
					<?php endif; ?>
					<?php if ( ! empty( $contact_phone ) ) : ?>
						<div>
							<dt><?php esc_html_e( 'Phone / WhatsApp', 'samias-closet' ); ?></dt>
							<dd><?php echo esc_html( $contact_phone ); ?></dd>
						</div>
					<?php endif; ?>
				</dl>
			</div>

			<div class="sc-contact-form-card">
				<h2><?php esc_html_e( 'Send a Direct Message to Rahi', 'samias-closet' ); ?></h2>
				<form id="sc-direct-contact-form" class="sc-contact-form" method="post">
					<p>
						<label for="sc-contact-name"><?php esc_html_e( 'Your Name', 'samias-closet' ); ?></label>
						<input type="text" id="sc-contact-name" name="name" required />
					</p>
					<p>
						<label for="sc-contact-email"><?php esc_html_e( 'Email Address', 'samias-closet' ); ?></label>
						<input type="email" id="sc-contact-email" name="email" required />
					</p>
					<p>
						<label for="sc-contact-subject"><?php esc_html_e( 'Subject', 'samias-closet' ); ?></label>
						<input type="text" id="sc-contact-subject" name="subject" />
					</p>
					<p>
						<label for="sc-contact-message"><?php esc_html_e( 'Message', 'samias-closet' ); ?></label>
						<textarea id="sc-contact-message" name="message" rows="4" required></textarea>
					</p>
					<button type="submit" class="sc-btn sc-btn--primary">
						<?php esc_html_e( 'Send to Md. Humaun Husen Rahi', 'samias-closet' ); ?>
					</button>
					<p id="sc-contact-feedback" class="sc-newsletter__feedback" aria-live="polite"></p>
				</form>
			</div>
		</div>
	</section>
</main>
<?php
get_footer();
