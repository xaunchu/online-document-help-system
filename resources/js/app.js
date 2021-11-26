require('./bootstrap');
import Vue from 'vue';
import layoutF from './components/layoutF.vue';
import main from './components/main.vue';

Vue.config.productionTip = false;

new Vue({
    render: h => h(main)
}).$mount('#app');