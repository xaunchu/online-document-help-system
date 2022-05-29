require('./bootstrap');
import Vue from 'vue';
import main from './components/article.vue';

Vue.config.productionTip = false;

new Vue({
    render: h => h(main)
}).$mount('#article');
