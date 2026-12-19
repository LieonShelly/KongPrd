document.body.classList.add("nylos-workbench");
if (fullFeatureDemo) {
  document.body.classList.add("nylos-full-demo");
  const phoneViewport = matchMedia("(max-width:600px) and (hover:none) and (pointer:coarse)");
  function fitPhonePreview() {
    const desktopScale = Math.min(1,(innerWidth-36)/402,(innerHeight-36)/874);
    stage.style.setProperty("--desktop-preview-scale",String(Math.max(.1,desktopScale)));
    if (phoneViewport.matches && visualViewport && visualViewport.scale === 1) {
      stage.style.setProperty("--phone-viewport-height",visualViewport.height+"px");
    } else {
      stage.style.removeProperty("--phone-viewport-height");
    }
  }
  fitPhonePreview();
  window.addEventListener("resize",fitPhonePreview);
  window.visualViewport?.addEventListener("resize",fitPhonePreview);
} else {
  document.querySelectorAll(".account,.app-nav,.review-link,.replay").forEach(control => {
    control.inert = true;
  });
}