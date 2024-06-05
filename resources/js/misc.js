require('./bootstrap');
import AboutUs from "./misc.vue";
import { createApp, h } from "vue";

createApp({
  render: () => h(AboutUs)
}).mount('#misc');
