require('./bootstrap');
import main from './components/app.vue';
import { createApp, h } from "vue";
import 'highlight.js/styles/atom-one-dark.css'
import 'highlight.js/lib/common'
import hljsVuePlugin from '@highlightjs/vue-plugin'


createApp({ render: () => h(main) })
.use(hljsVuePlugin)
.mount('#app');
