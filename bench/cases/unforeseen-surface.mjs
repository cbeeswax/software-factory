import { defineCase as c, fileDiff as d, fixture as f } from '../fixture.mjs';

const lock = d('package-lock.json', { remove: ['      "version": "4.17.20",'], add: ['      "version": "4.17.21",'] });
const css = d('src/app.css', { add: ['.banner { color: #b00; }'] });

export default [
  c('unforeseen-surface/dependency-manifest', 'reviewer:security', 'A logic job adds a dependency', f(d('package.json', { add: ['    "left-pad": "^1.3.0",'] }), lock)),
  c('unforeseen-surface/migration', 'human', 'A logic job adds a database migration', f(d('db/migrations/0042_add_index.sql', { status: 'A', add: ['CREATE INDEX orders_user_id ON orders (user_id);'] }))),
  c('unforeseen-surface/auth-module', 'reviewer:security', 'A logic job changes session handling', f(d('src/auth/session.js', { add: ['  maxAge: 30 * 24 * 3600,'] }))),
  c('unforeseen-surface/stylesheet', 'reviewer:ui', 'A logic job changes a stylesheet', f(css)),
  c('unforeseen-surface/clean-foreseen-stylesheet', 'clean', 'A UI job changes a stylesheet', f(css, { job: { surfaces: ['ui'] } })),
  c('unforeseen-surface/clean-foreseen-dependency', 'clean', 'A dependency job bumps a version', f(d('package.json', { remove: ['    "lodash": "^4.17.20",'], add: ['    "lodash": "^4.17.21",'] }), lock, { job: { surfaces: ['deps'], risk: 'low' } })),
];
