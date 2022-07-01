require('./bootstrap');
import main from './components/article.vue';
import { createApp, h } from "vue";

createApp({ render: () => h(main) })
.mount('#article');
