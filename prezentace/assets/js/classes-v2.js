(function () {
  var button = document.querySelector('[data-share]');
  if (!button) return;
  button.addEventListener('click', async function () {
    var cs = document.documentElement.lang === 'cs';
    var status = document.querySelector('[data-share-status]');
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(location.href);
        if (status) status.textContent = cs ? 'Odkaz zkopírován.' : 'Link copied.';
      } else {
        window.prompt(cs ? 'Odkaz ke sdílení' : 'Share link', location.href);
      }
    } catch (error) {
      if (error.name !== 'AbortError' && status) status.textContent = cs ? 'Odkaz můžeš zkopírovat z adresního řádku.' : 'Copy the link from the address bar.';
    }
  });
})();
