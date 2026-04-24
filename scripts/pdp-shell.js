// Shared PDP shell logic — accordion, quantity, gallery zoom stubs.
(function () {
  document.querySelectorAll('.pdp__acc summary').forEach(s => {
    // default behavior OK
  });
  document.querySelectorAll('.pdp__add').forEach(btn => {
    btn.addEventListener('click', () => {
      window.toast && window.toast("Added to bag · you'll get 2 samples with this order");
    });
  });
})();
