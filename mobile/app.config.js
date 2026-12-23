// Solo la build per GitHub Pages ha un percorso base: l'app nativa non deve vederlo.
module.exports = ({ config }) =>
  process.env.WEB_BASE ? { ...config, experiments: { baseUrl: process.env.WEB_BASE } } : config;
