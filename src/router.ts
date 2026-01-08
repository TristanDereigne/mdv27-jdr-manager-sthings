import { createRouter, createWebHistory } from "vue-router";

// Lazy load views for better performance
const HomeView = () => import("@/components/HomeView.vue");
const DashboardView = () => import("@/components/DashboardView.vue");
const LibraryView = () => import("@/views/LibraryView.vue");
const PlayerView = () => import("@/views/PlayerView.vue");

const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView,
  },
  {
    path: "/dashboard",
    name: "dashboard",
    component: DashboardView,
  },
  {
    path: "/library",
    name: "library",
    component: LibraryView,
    meta: { title: "Bibliothèque" },
  },
  {
    path: "/player",
    name: "player",
    component: PlayerView,
    meta: { title: "Interface Joueur" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Update document title based on route meta
router.afterEach((to) => {
  const title = to.meta?.title as string | undefined;
  document.title = title ? `${title} - JDR Manager` : "JDR Manager";
});

export default router;
