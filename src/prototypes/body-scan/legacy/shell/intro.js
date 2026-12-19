
const portableReview = document.getElementById('portable-review');
document.getElementById('portable-review-open').onclick = () => portableReview.showModal();
portableReview.querySelectorAll('[data-portable-route]').forEach(button => button.onclick = () => {
 portableReview.close();
 const route = button.dataset.portableRoute;
 if (route === 'opening') startOpening();
 else if (['login','profile'].includes(route)) show(route);
 else if (route === 'home') finishOpening();
 else if (!openUtilityScreen(route)) routeApp(route);
});
