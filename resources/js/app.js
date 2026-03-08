import './bootstrap';
import { createApp } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';
import { createPinia } from 'pinia';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

createInertiaApp({
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.vue`,
            import.meta.glob('./Pages/**/*.vue')
        ).then((module) => module.default),
    setup({ el, App, props, plugin }) {
        const app = createApp(App, props);
        app.use(plugin);
        app.use(createPinia());
        app.mount(el);
    },
});
