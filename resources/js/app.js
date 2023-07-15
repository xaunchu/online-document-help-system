require('./bootstrap');
import main from './app.vue';
import { createApp, h } from "vue";

createApp({ render: () => h(main) })
  .mount('#app');
