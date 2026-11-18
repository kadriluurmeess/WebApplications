import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './HomeView.vue'
import SignupView from './SignupView.vue'
import store from './store.js'
import './style.css'


const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/signup', component: SignupView },
  ],
})

createApp(App).use(router).use(store).mount('#app')