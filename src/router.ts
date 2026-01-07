import { createRouter, createWebHistory } from 'vue-router';
import DashboardView from "./components/DashboardView.vue";
import HomeView from "./components/HomeView.vue";

const routes = [
    { path: '/', component: HomeView },
    { path: '/dashboard', component: DashboardView },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;