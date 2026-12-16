(function () {
  if (typeof window === 'undefined' || !window.scTrackConfig) return;

  function sendTrack(productId, productName, actionType) {
    if (!productId) return;
    var payload = JSON.stringify({
      product_id: Number(productId),
      product_name: productName || '',
      action_type: actionType || 'view',
    });

    var endpoint = window.scTrackConfig.trackUrl;
    if (navigator.sendBeacon) {
      var blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(endpoint, blob);
    } else {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(function () {});
    }
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    var quickBtn = target.closest('.sc-quick-view-btn');
    if (quickBtn) {
      var qId = quickBtn.getAttribute('data-product-id');
      var qCard = quickBtn.closest('.sc-product-card');
      var qTitle = qCard && qCard.querySelector('.sc-product-card__title');
      sendTrack(qId, qTitle ? qTitle.textContent.trim() : '', 'quick_view');
      return;
    }

    var addBtn = target.closest('.add_to_cart_button, .single_add_to_cart_button');
    if (addBtn) {
      var pId = addBtn.getAttribute('data-product_id') || addBtn.value;
      var card = addBtn.closest('.sc-product-card');
      var titleEl = card ? card.querySelector('.sc-product-card__title') : document.querySelector('h1.product_title');
      sendTrack(pId, titleEl ? titleEl.textContent.trim() : '', 'add_to_cart');
      return;
    }

    var link = target.closest('.sc-product-card a, .woocommerce-LoopProduct-link');
    if (link) {
      var pCard = link.closest('.sc-product-card, li.product');
      var qTrigger = pCard && pCard.querySelector('[data-product-id], [data-product_id]');
      var idVal = qTrigger ? (qTrigger.getAttribute('data-product-id') || qTrigger.getAttribute('data-product_id')) : '';
      var tEl = pCard && pCard.querySelector('.sc-product-card__title, .woocommerce-loop-product__title');
      if (idVal) {
        sendTrack(idVal, tEl ? tEl.textContent.trim() : '', 'view');
      }
    }
  });
})();
