require('./bootstrap');
import Welcome from './welcome.vue';
import { createApp, h } from "vue";

createApp({
  render: () => h(Welcome)
}).mount('#welcome');