require('./bootstrap');
import main from './components/app.vue';
import { createApp, h } from "vue";
// import 'highlight.js/styles/atom-one-dark.css'
// import 'highlight.js/lib/common'
// import hljs from 'highlight.js'


createApp({ render: () => h(main) })
.mount('#app');
