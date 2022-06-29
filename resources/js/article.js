require('./bootstrap');
import main from './components/article.vue';
import { createApp, h } from "vue";
import VueHighlightJS from 'vue3-highlightjs'


createApp({ render: () => h(main) })
.use(VueHighlightJS)
.mount('#article');
