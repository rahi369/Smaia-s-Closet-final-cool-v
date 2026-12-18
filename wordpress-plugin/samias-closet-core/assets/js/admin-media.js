(function ($) {
  'use strict';

  $(function () {
    $(document).on('click', '.sc-media-upload-btn', function (e) {
      e.preventDefault();
      var $btn = $(this);
      var $wrapper = $btn.closest('.sc-media-field');
      var $input = $wrapper.find('.sc-media-id-input');
      var $preview = $wrapper.find('.sc-media-preview');
      var $removeBtn = $wrapper.find('.sc-media-remove-btn');

      if (typeof wp === 'undefined' || !wp.media) {
        return;
      }

      var frame = wp.media({
        title: $btn.data('title') || 'Select or Upload Image from Gallery',
        button: {
          text: $btn.data('button') || 'Use Selected Photo',
        },
        library: {
          type: 'image',
        },
        multiple: false,
      });

      frame.on('select', function () {
        var attachment = frame.state().get('selection').first().toJSON();
        var thumbUrl =
          attachment.sizes && attachment.sizes.medium
            ? attachment.sizes.medium.url
            : attachment.url;
        $input.val(attachment.id);
        $preview
          .html(
            '<img src="' +
              thumbUrl +
              '" alt="" style="width:72px;height:72px;object-fit:cover;border:1px solid rgba(255,255,255,0.2);" />'
          )
          .show();
        $removeBtn.show();
      });

      frame.open();
    });

    $(document).on('click', '.sc-media-remove-btn', function (e) {
      e.preventDefault();
      var $wrapper = $(this).closest('.sc-media-field');
      $wrapper.find('.sc-media-id-input').val('');
      $wrapper.find('.sc-media-preview').empty();
      $(this).hide();
    });
  });
})(jQuery);
