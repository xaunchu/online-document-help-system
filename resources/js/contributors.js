require('./bootstrap');
import main from './Contributors/LayoutContributors.vue';
import { createApp, h } from "vue";

createApp({ render: () => h(main) })
  .mount('#contributors');
