import DefaultTheme from 'vitepress/theme';
import RestApiPlayground from './RestApiPlayground.vue';
import './armith-fonts.css';
import './armith-tokens.css';
import './armith-docs.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('RestApiPlayground', RestApiPlayground);
  }
};
