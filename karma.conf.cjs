module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', 'webpack'],
    plugins: [
      'karma-jasmine',
      'karma-webpack',
      'karma-chrome-launcher',
      'karma-jsdom-launcher',
      'karma-spec-reporter',
      'karma-coverage',
    ],
    files: ['tests/components.spec.js', 'tests/security.spec.js'],
    preprocessors: { 'tests/components.spec.js': ['webpack'], 'tests/security.spec.js':['webpack'] },
    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      resolve: { extensions: ['.js', '.jsx'] },
      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            resolve: { fullySpecified: false },
            use: {
              loader: 'babel-loader',
              options: {
                plugins: process.env.COVERAGE
                  ? [['istanbul', { include: ['src/**/*.{js,jsx}'], exclude: ['tests/**'], all: true }]]
                  : [],
                presets: [
                  ['@babel/preset-env', { targets: { chrome: '100' } }],
                  ['@babel/preset-react', { runtime: 'automatic' }],
                ],
              },
            },
          },
        ],
      },
    },
    reporters: process.env.COVERAGE ? ['spec', 'coverage'] : ['spec'],
    specReporter: { suppressSkipped: true, showSpecTiming: true },
    coverageReporter: { dir: 'coverage', reporters: [{ type: 'text' }, { type: 'html', subdir: 'html' },{type:'json-summary',subdir:'.',file:'coverage-summary.json'},{type:'json',subdir:'.',file:'coverage-final.json'}] },
    browsers: ['ChromeHeadlessCI'],
    customLaunchers: {
      ChromeHeadlessCI: { base: 'ChromeHeadless', flags: ['--no-sandbox'] },
    },
    client: { jasmine: { random: false } },
    singleRun: false,
  });
};
