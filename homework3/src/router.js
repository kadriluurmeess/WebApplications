import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './HomeView.vue'
import LoginView from './LoginView.vue'
import SignupView from './SignupView.vue'
import AddPostView from './AddPostView.vue'
import PostView from './PostView.vue'
import ContactsView from './ContactsView.vue'


const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { requiresAuth: true } },,
    { path: '/login', component: LoginView },
    { path: '/signup', component: SignupView },
    { path: '/addpost', component: AddPostView, meta: { requiresAuth: true } },
    { path: '/posts/:id', component: PostView, meta: { requiresAuth: true } },
    { path: '/contacts', component: ContactsView },
  ]
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true

  try {
    const response = await fetch('/api/auth/me')
    return response.ok ? true : '/login'
  } catch {
    return '/login'
  }
})

export default router
