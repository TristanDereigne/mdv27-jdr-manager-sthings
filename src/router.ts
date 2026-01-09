import { createRouter, createWebHistory } from "vue-router";

const HomeView = () => import("@/views/HomeView.vue");
const MjView = () => import("@/views/MjView.vue");
const LibraryView = () => import("@/views/LibraryView.vue");
const PlayerView = () => import("@/views/PlayerView.vue");

const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView,
    meta: { title: "Accueil" },
  },
  {
    path: "/dashboard",
    name: "mj-dashboard",
    component: MjView,
    meta: { title: "Éditeur MJ" },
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

router.afterEach((to) => {
  const title = to.meta?.title as string | undefined;
  document.title = title ? `${title} - JDR Manager` : "JDR Manager";
});

export default router;