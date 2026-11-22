import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './HomeView.vue'
import SignupView from './SignupView.vue'
import store from './store.js'
import './style.css'

// Ülesanne 1: määrame rakenduse kaks lehte ja nende aadressid.
// Vue Router võimaldab liikuda avalehe ja registreerimislehe vahel.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/signup', component: SignupView },
  ],
})

// Ühendame rakendusega Vue Routeri ja Vuex store'i.
// See võimaldab kasutada lehtede vahel liikumist ja ühiseid andmeid.
createApp(App).use(router).use(store).mount('#app')