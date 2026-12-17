// Babel: turns modern JavaScript and JSX into code every browser can run.
export default {
  presets: [['@babel/preset-env', { targets: 'defaults' }], ['@babel/preset-react', { runtime: 'automatic' }]],
}
