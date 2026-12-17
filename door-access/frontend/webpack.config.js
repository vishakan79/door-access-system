/**
 * Webpack build for the React app. Everything here is plain JavaScript (Babel, Webpack),
 * so it runs on any PC, including Windows machines that block native build tools.
 *
 *   npm run dev    development server on http://localhost:5173, /api forwarded to the backend on :8080
 *   npm run build  production files in dist/
 */
import path from 'node:path'
import webpack from 'webpack'
import HtmlWebpackPlugin from 'html-webpack-plugin'
import MiniCssExtractPlugin from 'mini-css-extract-plugin'
import CssMinimizerPlugin from 'css-minimizer-webpack-plugin'
import TerserPlugin from 'terser-webpack-plugin'

const root = import.meta.dirname

export default (_env, argv) => {
  const prod = argv.mode === 'production'
  process.env.NODE_ENV = prod ? 'production' : 'development' // Babel reads this to pick the production React runtime
  return {
    entry: './src/index.js',
    output: {
      path: path.join(root, 'dist'),
      filename: prod ? 'assets/[name].[contenthash:8].js' : 'assets/[name].js',
      chunkFilename: prod ? 'assets/[name].[contenthash:8].js' : 'assets/[name].js',
      assetModuleFilename: 'assets/[name].[contenthash:8][ext]',
      publicPath: '/',
      clean: true,
    },
    resolve: {
      extensions: ['.js', '.jsx'],
      alias: { '@': path.join(root, 'src') }, // "@/..." means src/...
    },
    module: {
      rules: [
        // Allow imports without file extensions in this "type": "module" package
        { test: /\.m?jsx?$/, resolve: { fullySpecified: false } },
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          use: { loader: 'babel-loader', options: { cacheDirectory: true } }, // settings: babel.config.js
        },
        { test: /\.css$/, use: [prod ? MiniCssExtractPlugin.loader : 'style-loader', 'css-loader'] },
        { test: /\.(png|jpe?g|gif|svg|webp|woff2?)$/, type: 'asset/resource' },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({ template: './public/index.html' }),
      new webpack.DefinePlugin({ 'process.env.API_BASE_URL': JSON.stringify(process.env.API_BASE_URL || '/api') }),
      ...(prod ? [new MiniCssExtractPlugin({ filename: 'assets/[name].[contenthash:8].css' })] : []),
    ],
    optimization: {
      minimizer: [new TerserPlugin({ extractComments: false }), new CssMinimizerPlugin()], // no separate .LICENSE.txt files
      splitChunks: { chunks: 'all' },
    },
    devtool: prod ? false : 'eval-cheap-module-source-map',
    devServer: {
      port: 5173,
      historyApiFallback: true, // React Router: every URL loads index.html
      hot: true,
      open: false,
      proxy: [{ context: ['/api'], target: 'http://localhost:8080', changeOrigin: true }],
      client: { overlay: { warnings: false } },
    },
    performance: { hints: false },
    stats: 'minimal',
  }
}
