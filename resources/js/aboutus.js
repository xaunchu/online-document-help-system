require('./bootstrap');
import AboutUs from "./aboutus.vue";
import { createApp, h } from "vue";

createApp({
  render: () => h(AboutUs)
}).mount('#aboutus');
