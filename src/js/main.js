import initCore from './core.js';
import initPricing from '../pages/index/pricing/pricing.js';
import initArticles from '../pages/index/articles/articles.js';
import initCookieBanner from '../layout/cookie-banner.js';
import initSignup from '../ui/signup/signup.js';

document.addEventListener('DOMContentLoaded', initCore);
document.addEventListener('DOMContentLoaded', initPricing);
document.addEventListener('DOMContentLoaded', initArticles);
document.addEventListener('DOMContentLoaded', initCookieBanner);
document.addEventListener('DOMContentLoaded', initSignup);
