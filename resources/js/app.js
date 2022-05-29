require('./bootstrap');
import Vue from 'vue';
import main from './components/app.vue';

Vue.config.productionTip = false;

new Vue({
    render: h => h(main)
}).$mount('#app');
