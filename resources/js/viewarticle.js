require('./bootstrap');
import Viewarticle from './viewarticle.vue';
import { createApp, h } from "vue";

createApp({ render: () => h(Viewarticle) })
  .mount('#viewarticle');
