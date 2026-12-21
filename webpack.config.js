var path = require("path");

const webpack = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");

const COPYRIGHT_BANNER = [
  "// © 2020 Google LLC.  All rights reserved.",
  "//",
  "// This software is subject to the Google Cloud Terms of Service, as",
  '// modified by the "General Software Terms" of the Google Cloud Service Specific Terms, available at: https://cloud.google.com/terms/service-terms.',
  "",
].join("\n");

// Runs after Terser minification (PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE) and before
// source map generation (PROCESS_ASSETS_STAGE_DEV_TOOLING) so the license header
// survives minification while keeping source map line offsets accurate.
class CopyrightBannerPlugin {
  apply(compiler) {
    compiler.hooks.compilation.tap("CopyrightBannerPlugin", (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: "CopyrightBannerPlugin",
          stage: webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1,
        },
        () => {
          for (const chunk of compilation.chunks) {
            if (!chunk.canBeInitial()) {
              continue;
            }
            for (const file of chunk.files) {
              if (!file.endsWith(".js")) {
                continue;
              }
              compilation.updateAsset(
                file,
                (old) =>
                  new webpack.sources.ConcatSource(COPYRIGHT_BANNER, "\n", old)
              );
            }
          }
        }
      );
    });
  }
}

var webpackConfig = {
  mode: "production",
  entry: {
    forcedirected: "./src/force-directed.ts",
  },
  devServer: {
    static: {
      directory: "./dist",
    },
  },
  output: {
    hashFunction: 'sha256',
    filename: "bundle.js",
    path: path.join(path.resolve(__dirname), "/dist"),
    library: "[name]",
    libraryTarget: "umd",
  },
  resolve: {
    extensions: [".webpack.js", ".web.js", ".ts", ".js"],
  },
  plugins: [new TerserPlugin(), new CopyrightBannerPlugin()],
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: [
          {
            loader: "ts-loader",
          },
        ],
      },
      {
        test: /\.css$/,
        use: [
          {
            loader: "to-string-loader",
          },
          {
            loader: "css-loader",
          },
        ],
      },
    ],
  },
};

module.exports = webpackConfig;
