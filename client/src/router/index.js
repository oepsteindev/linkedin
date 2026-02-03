import { createRouter, createWebHistory } from 'vue-router';
import SubmitReport from '../views/SubmitReport.vue';
import AdminPanel from '../views/AdminPanel.vue';
import ViewReports from '../views/ViewReports.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: ViewReports,
    },
    {
      path: '/submit',
      name: 'submit',
      component: SubmitReport,
    },
    {
      path: '/admin',
      name: 'admin',
      component: AdminPanel,
    },
  ],
});

export default router;
