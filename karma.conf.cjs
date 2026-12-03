/*
 * Configuración de Karma: ejecuta las pruebas Jasmine (*.spec.js / *.spec.jsx)
 * en Chrome sin interfaz, empaquetadas con webpack + Babel, y genera el
 * reporte de cobertura con Istanbul en la carpeta coverage/.
 */
const path = require("path");
const webpack = require("webpack");

if (!process.env.CHROME_BIN) {
    try {
        process.env.CHROME_BIN = require("playwright").chromium.executablePath();
    } catch {
        // Si no está Playwright, karma-chrome-launcher busca Chrome instalado.
    }
}

module.exports = function (config) {
    config.set({
        frameworks: ["jasmine", "webpack"],
        files: [
            { pattern: "test/index.cjs", watched: false },
            { pattern: "public/**/*", watched: false, included: false, served: true },
        ],
        proxies: { "/img/": "/base/public/img/" },
        preprocessors: { "test/index.cjs": ["webpack"] },
        webpack: {
            mode: "development",
            devtool: "inline-source-map",
            resolve: { extensions: [".js", ".jsx"] },
            module: {
                rules: [{
                    test: /\.jsx?$/,
                    exclude: /node_modules/,
                    use: {
                        loader: "babel-loader",
                        options: {
                            presets: [["@babel/preset-env", { targets: { chrome: "100" } }], ["@babel/preset-react", { runtime: "automatic" }]],
                            plugins: [["istanbul", { include: ["src/**"], exclude: ["**/*.spec.*", "src/main.jsx", "src/test-utils.jsx"] }]],
                        },
                    },
                }],
            },
            plugins: [new webpack.DefinePlugin({ "import.meta.env": JSON.stringify({ VITE_API_URL: "http://localhost:8080/api/v1" }) })],
        },
        reporters: ["dots", "coverage"],
        coverageReporter: {
            dir: path.join(__dirname, "coverage"),
            reporters: [{ type: "html", subdir: "html" }, { type: "text-summary" }, { type: "text", subdir: ".", file: "resumen.txt" }, { type: "lcovonly", subdir: "." }],
        },
        browsers: ["ChromeHeadlessSinSandbox"],
        customLaunchers: {
            ChromeHeadlessSinSandbox: { base: "ChromeHeadless", flags: ["--no-sandbox"] },
        },
        client: { jasmine: { random: false } },
        singleRun: true,
    });
};
