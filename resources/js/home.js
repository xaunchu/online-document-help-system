require('./bootstrap');
import Home from './home.vue';
import { createApp, h } from "vue";

createApp({
  render: () => h(Home)
}).mount('#home');