(() => {
  const durations = {tap:10, press:16, release:9, complete:26, mark:18, tune:8};
  window.NylosHaptics = (kind, source) => {
    const detail = {kind, source};
    document.dispatchEvent(new CustomEvent('niros:haptic', {detail}));
    const native = window.webkit?.messageHandlers?.nylosHaptic;
    if (native) native.postMessage(detail);
    else navigator.vibrate?.(durations[kind] ?? durations.tap);
  };

  document.addEventListener('click', event => {
    if (event.defaultPrevented || document.body?.hasAttribute('data-radio-haptics')) return;
    const control = event.target.closest?.('button, a[href], [role="button"], summary');
    if (!control || control.closest('[disabled],[aria-disabled="true"],.voice-trigger,#orbButton')) return;
    window.NylosHaptics('tap', 'control');
  }, {capture:true});
})();
