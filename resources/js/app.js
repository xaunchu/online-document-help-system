require('./bootstrap');
import main from './components/app.vue';
import { createApp, h } from "vue";

createApp({ render: () => h(main) })
.mount('#app');
