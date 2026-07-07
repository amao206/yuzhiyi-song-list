const basePath = '/yuzhiyi-song-list';

module.exports = {
  output: 'export',
  basePath,
  turbopack: {
    root: __dirname,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  trailingSlash: true,
  exportPathMap: function () {
    return {
      '/': {page: "/"},
      '/404': {page: "/404"}
    }
  },
  images: {
    loader: "custom",
    unoptimized: true
  },
};
