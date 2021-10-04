require('./bootstrap');
import Vue from 'vue';
import layoutF from './components/layoutF.vue';

Vue.config.productionTip = false;

new Vue({
    render: h => h(layoutF)
}).$mount('#app');