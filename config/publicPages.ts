import { posts, copy } from './blog';
import { services } from './content/Service';
import { metadata } from './content/layout';
import { arrival } from './navigation';
import { absolute } from './search';

function page(route: string, title: string) {
  return { title, url: absolute(route) };
}

export const publicPages = [
  page('/', metadata.title),
  ...Object.entries(services).map(([route, service]) => page('/' + route + '/', service.title)),
  page('/calculator/', 'Калькулятор фулфилмента FBO и FBS'),
  page('/warehouse-costs/', 'Сравнение расходов на склад'),
  page('/partners/', 'Для партнёров'),
  page('/contacts/', arrival.pageTitle),
  page('/blog/', copy.title),
  ...posts.map((post) => page('/blog/' + post.slug + '/', post.title)),
];
